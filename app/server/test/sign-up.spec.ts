import { ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { describe, expect, it, vi } from 'vitest';
import { AuthController } from '../src/auth/auth.controller';
import { AuthService } from '../src/auth/auth.service';

const input = {
  email: 'newcomer@example.com',
  handle: 'newcomer',
  displayName: 'Newcomer',
  password: 'correct horse battery',
};

function setup(settings: Record<string, string>, verifiedAccounts = 1) {
  const prisma = {
    user: {
      count: vi.fn().mockResolvedValue(verifiedAccounts),
      create: vi.fn().mockResolvedValue({ id: 'user-id', ...input }),
    },
    verificationToken: { deleteMany: vi.fn(), create: vi.fn() },
    $transaction: vi.fn((work: (client: unknown) => unknown): unknown => work(prisma)),
  };
  const service = new AuthService(
    prisma as never,
    new JwtService(),
    new ConfigService(settings),
    { send: vi.fn(), link: (path: string) => `https://tracker.example${path}` } as never,
    {} as never,
  );
  const controller = new AuthController(service, new ConfigService());
  return { controller, prisma, service };
}

describe('Sign-up', () => {
  it('is open when nothing is set', async () => {
    const { controller, prisma, service } = setup({});

    await expect(service.register(input)).resolves.toBeDefined();
    await expect(controller.signUp()).resolves.toEqual({ mode: 'open' });
    expect(prisma.user.count).not.toHaveBeenCalled();
  });

  it('refuses every new account while closed', async () => {
    const { controller, prisma, service } = setup({ SIGNUP_MODE: 'closed', INVITED_EMAILS: input.email });

    await expect(service.register(input)).rejects.toBeInstanceOf(ForbiddenException);
    await expect(controller.signUp()).resolves.toEqual({ mode: 'closed' });
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('accepts only the invited addresses while invite-only', async () => {
    const invited = setup({ SIGNUP_MODE: 'Invite', INVITED_EMAILS: 'other@example.com, Newcomer@Example.com ' });
    await expect(invited.service.register(input)).resolves.toBeDefined();
    await expect(invited.controller.signUp()).resolves.toEqual({ mode: 'invite' });

    for (const others of ['', 'other@example.com']) {
      const { prisma, service } = setup({ SIGNUP_MODE: 'invite', INVITED_EMAILS: others });
      await expect(service.register(input)).rejects.toBeInstanceOf(ForbiddenException);
      expect(prisma.user.create).not.toHaveBeenCalled();
    }
  });

  it.each(['invite', 'closed'])('lets the first account in while %s', async (mode) => {
    const { controller, prisma, service } = setup({ SIGNUP_MODE: mode }, 0);

    await expect(controller.signUp()).resolves.toEqual({ mode: 'open' });
    await expect(service.register(input)).resolves.toBeDefined();
    expect(prisma.user.count).toHaveBeenCalledWith({ where: { verifiedAt: { not: null } } });
  });

  it('stops the server on an unknown mode', () => {
    expect(() => setup({ SIGNUP_MODE: 'invite-only' })).toThrow('SIGNUP_MODE must be open, invite or closed');
  });
});

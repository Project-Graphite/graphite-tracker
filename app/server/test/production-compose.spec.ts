import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (name: string) => readFileSync(join(__dirname, '..', '..', '..', name), 'utf8');
const compose = read('compose.prod.yaml');
const example = Object.fromEntries(
  [...read('.env.production.example').matchAll(/^([A-Z_]+)=(.*?)\r?$/gm)].map(([, name, value]) => [name, value]),
);
const references = [...compose.matchAll(/(?<!\$)\$\{([A-Z_]+)(:[?-])?/g)];

describe('Production compose file', () => {
  it('has an example line for every variable it reads', () => {
    expect(Object.keys(example).sort()).toEqual([...new Set(references.map(([, name]) => name))].sort());
  });

  it('requires each secret and ships no value for it', () => {
    for (const secret of ['POSTGRES_PASSWORD', 'AUTH_ACCESS_TOKEN_SECRET']) {
      const uses = references.filter(([, name]) => name === secret);
      expect(uses.length).toBeGreaterThan(0);
      expect(uses.map(([, , operator]) => operator)).toEqual(uses.map(() => ':?'));
      expect(example[secret]).toBe('');
    }
  });

  it('runs the production image with sign-up left open unless set', () => {
    expect(compose).toContain('target: server');
    expect(compose).toContain('SIGNUP_MODE: ${SIGNUP_MODE:-open}');
    expect(compose).not.toContain('mailpit');
  });
});

import Alert from '@mui/material/Alert';
import MuiLink from '@mui/material/Link';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Button, errorMessage, TextField } from '@project-graphite/ui';
import { useAuth } from '../../../shared/auth';
import { useSignUpMode } from '../../../shared/site';
import { ResendVerification } from '../components/ResendVerification';
import { atLeast, atMost, emailAddress, password, required, useFormErrors } from '../../../shared/validation';

export function RegisterPage() {
  const auth = useAuth();
  const signUp = useSignUpMode();
  const form = useFormErrors();
  const [error, setError] = useState('');
  const [createdEmail, setCreatedEmail] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (
      !form.check(event.currentTarget, {
        displayName: [required('Enter a display name.'), atMost(80, 'Use at most 80 characters.')],
        handle: [
          required('Choose a handle.'),
          atLeast(3, 'Use at least 3 characters.'),
          atMost(32, 'Use at most 32 characters.'),
          (value) =>
            /^[a-z0-9](?:[a-z0-9_-]*[a-z0-9])?$/.test(value.trim().toLowerCase())
              ? undefined
              : 'Use letters, numbers, hyphens and underscores. Start and end with a letter or number.',
        ],
        email: [required('Enter your email address.'), emailAddress],
        password,
      })
    ) {
      return;
    }
    setBusy(true);
    const values = new FormData(event.currentTarget);
    const email = String(values.get('email')).trim();
    try {
      await auth.register({
        email,
        handle: String(values.get('handle')).trim().toLowerCase(),
        displayName: String(values.get('displayName')),
        password: String(values.get('password')),
      });
      setCreatedEmail(email);
    } catch (reason) {
      setError(errorMessage(reason, 'Registration failed'));
    } finally {
      setBusy(false);
    }
  }

  if (createdEmail) {
    return (
      <section className="form-panel page-enter">
        <p className="eyebrow">Account created</p>
        <h1 className="page-title">Check your inbox</h1>
        <p className="mt-5 text-muted">
          We sent a verification link to {createdEmail}. Open it within 24 hours to finish setting
          up your account.
        </p>
        <ResendVerification email={createdEmail} />
      </section>
    );
  }

  if (signUp === 'closed') {
    return (
      <section className="form-panel page-enter">
        <p className="eyebrow">Start a library</p>
        <h1 className="page-title">Sign-up is closed</h1>
        <p className="mt-5 text-muted">New accounts are currently disabled.</p>
        <p className="mt-6 text-sm text-muted">
          Already registered? <MuiLink component={Link} to="/login" underline="always">Sign in</MuiLink>
        </p>
      </section>
    );
  }

  return (
    <section className="form-panel page-enter">
      <p className="eyebrow">Start a library</p>
      <h1 className="page-title">Create your account</h1>
      {signUp === 'invite' && (
        <p className="mt-5 text-muted">Sign-up is by invitation. Use the email address that was invited.</p>
      )}
      <form className="mt-8 grid gap-5" noValidate onSubmit={submit}>
        <TextField autoComplete="name" label="Display name" maxLength={80} {...form.field('displayName')} />
        <TextField
          autoCapitalize="none"
          hint="Part of your profile URL. You cannot change it later."
          label="Handle"
          maxLength={32}
          spellCheck={false}
          {...form.field('handle')}
        />
        <TextField autoComplete="email" inputMode="email" label="Email" type="email" {...form.field('email')} />
        <TextField
          autoComplete="new-password"
          hint="At least 12 characters."
          label="Password"
          type="password"
          {...form.field('password')}
        />
        {error && <Alert severity="error">{error}</Alert>}
        <Button disabled={busy} type="submit" variant="primary">
          {busy ? 'Creating…' : 'Create account'}
        </Button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Already registered? <MuiLink component={Link} to="/login" underline="always">Sign in</MuiLink>
      </p>
    </section>
  );
}

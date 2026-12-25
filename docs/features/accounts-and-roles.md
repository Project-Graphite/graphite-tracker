# Accounts and roles

Accounts identify readers by email and handle. Each account has one of three roles that decide which moderation and site operations it can use.

## Registration and sign-in

| Step | Behaviour |
| :--- | :--- |
| Register | `POST /auth/register` with `email`, `handle`, `displayName` and `password`. A verification email is sent. |
| Verify | `POST /auth/verify-email` with the 64-character token from the email. Links expire after 24 hours. `POST /auth/resend-verification` sends a new one. |
| Sign in | `POST /auth/login` with `email` and `password`. Unverified and deactivated accounts cannot sign in. |
| Reset password | `POST /auth/forgot-password` sends a link that expires after 1 hour. `POST /auth/reset-password` sets the new password. |
| Change password | `POST /auth/password` with `currentPassword` and `newPassword`. |
| Change email | `POST /me/email` with `email` and `password`. A link to the new address expires after 24 hours. |
| Sign out | `POST /auth/logout`. |

`SIGNUP_MODE` decides who may register: anyone (`open`), only the addresses in `INVITED_EMAILS` (`invite`) or nobody (`closed`). Until one account has been verified, sign-up is open in every mode. See [Configuration](../configuration.md).

Handles are 3 to 32 characters, use lowercase letters, numbers, `-` and `_`, and start and end with a letter or number. Display names are 1 to 80 characters. Passwords are 12 to 128 characters. Email addresses are trimmed and lower-cased.

## Sessions

Sign-in returns a short-lived access token in the response body and sets a refresh cookie.

| Item | Value |
| :--- | :--- |
| Access token | Bearer token in the `Authorization` header, valid for 15 minutes |
| Refresh cookie | `graphite_refresh`, `HttpOnly`, `SameSite=Strict`, path `/api/v1/auth`, valid for 30 days, `Secure` when `NODE_ENV` is `production` |
| Refresh | `POST /auth/refresh` rotates the refresh token and returns a new access token |

`refresh`, `logout` and password changes require an `Origin` header listed in `AUTH_TRUSTED_ORIGINS`.

## Roles

| Role | Can |
| :--- | :--- |
| `member` | Use every reader feature. |
| `admin` | Moderate reports and reviews, deactivate and reactivate members, see private profiles, reviews and hidden entries, and see failed release emails on `/admin`. |
| `system_manager` | Everything an administrator can, plus appoint and remove administrators, turn adult content off for the whole site, and choose the default source per category. |

There is at most one system manager. The role is granted only by a command in a shell inside the running `server` container. No page or API call grants it.

### Appoint the system manager

The account must be registered, verified and active.

```bash
docker compose exec server npm run system-manager:grant --workspace server -- you@example.com
```

| Option | Effect |
| :--- | :--- |
| `--transfer` | Hands the role over from the current system manager, who becomes a member. Without it, the command fails while a system manager exists. |

The command signs the account out of every session. The new system manager signs in again to see the Admin link.

## Moderation

The `/admin` page and the `/admin` API require the `admin` or `system_manager` role.

| Operation | Role | Endpoint |
| :--- | :--- | :--- |
| List and resolve review reports | Administrator | `GET /admin/reports`, `PATCH /admin/reports/:id` |
| List, hide and unhide reviews | Administrator | `GET /admin/reviews`, `PATCH /admin/reviews/:id` |
| List failed release emails | Administrator | `GET /admin/notifications` |
| List users, and deactivate or reactivate member accounts (deactivation ends their sessions) | Administrator | `GET /admin/users`, `PATCH /admin/users/:id` |
| Make or remove an administrator | System manager | `PATCH /admin/users/:id/role`, confirmed with the caller's password |
| Allow or disallow adult content for the site | System manager | `PATCH /admin/site`, confirmed with the caller's password |
| Set the default source for a category | System manager | `PUT /admin/site/sources/:category` |

When the system manager switches off adult content, it is hidden for every reader. Readers keep their own setting, which applies again if adult content is allowed later.

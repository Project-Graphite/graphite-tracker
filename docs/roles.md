# Roles and moderation

| Role | Can |
| :--- | :--- |
| Member | Everything a reader does |
| Administrator | Moderate reports and reviews, deactivate members, see private profiles, reviews and hidden entries, and see failed release emails on `/admin` |
| System manager | Everything an administrator can, plus appoint and remove administrators and turn adult content off for the whole site |

There is at most one system manager.

## Appoint the system manager

Only from a shell inside the running `server` container. The account must be registered, verified and active.

```sh
docker compose exec server npm run system-manager:grant --workspace server -- you@example.com
```

Add `--transfer` to hand the role over; the previous system manager becomes a member. The command signs the account out of every session, so sign in again to see the Admin link.

## Administrators

Signed in as the system manager, open `/admin`, then Users, and use Make administrator or Remove administrator, confirmed with your own password.

## Adult content for everyone

On `/admin`, Site, switch off Allow adult content and confirm with your password. Readers keep their own setting, which applies again if adult content is allowed later.

Back to the [docs home](README.md).

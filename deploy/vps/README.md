# Hosting on the Hostinger VPS

The website runs on the same VPS as InfyTrak (srv2249536), but as its own project:

| | |
|---|---|
| Folder | `/opt/infyskill-website` (code in `src/`, settings in `.env`) |
| Container | `infyskill-website` (Docker Compose project `infyskill-website`) |
| Front door | InfyTrak's Caddy (`infytrak-caddy`) forwards `infyskill.in` and `www.infyskill.in` to `infyskill-website:3000` over the `supabase_default` network. The rule is in InfyTrak's `deploy/vps/Caddyfile`. |
| HTTPS | Caddy gets and renews the certificates by itself. |

## Deploy a new version

Commit your change, then from this folder in Git Bash:

```bash
bash deploy/vps/deploy.sh
```

It uploads the committed code, builds the image on the server and restarts only this container.
The previous code stays in `/opt/infyskill-website/src.old` for a quick rollback.

## Settings

`/opt/infyskill-website/.env` on the server (not in Git). Optional keys: `SMTP_HOST`, `SMTP_PORT`,
`SMTP_USER`, `SMTP_PASS` (or `SMTP_PASS_B64`), `EMAIL_FROM`, `ENQUIRY_TO` (enquiry emails), `JUDGE0_URL`,
`JUDGE0_API_KEY` (code runner), `CERTIFICATE_SHEET_ID`, `CERTIFICATE_SHEET_GID`,
`CERTIFICATE_SHEET_FALLBACK=off` (stop checking the Google Sheet once all certificates are in /admin).
After changing it, run the deploy again.

### Connect or change the mailbox

Certificates and website enquiries are sent from a GoDaddy mailbox. This asks for its password, checks it,
sends a test email, saves the settings and restarts only the website:

```bash
python3 /opt/infyskill-website/src/deploy/vps/setup-email.py info@infyskill.in
```

### Connect Razorpay (paid exams)

Asks for the key ID and key secret, checks them with Razorpay, saves them and restarts only the website.
Start with test keys (`rzp_test_`): then only signed-in staff can try paying. Run it again with live keys to open
payments to students, or with `off` at the end to switch payments off.

```bash
python3 /opt/infyskill-website/src/deploy/vps/setup-payments.py
```

No webhook is needed: the website asks Razorpay about unfinished payments every minute and refunds every 10 minutes.

## Admin area (www.infyskill.in/admin)

Certificates are kept in a small database file on the server, outside the container, so
rebuilds and deploys never touch it:

| | |
|---|---|
| Database | `/opt/infyskill-website/data/infyskill.db` |
| Backups | `/opt/infyskill-website/data/backups/` (one per day, last 14 kept) |

One-time setup (the folder must belong to user 1000, the `node` user inside the container):

```bash
mkdir -p /opt/infyskill-website/data && chown 1000:1000 /opt/infyskill-website/data
cp /opt/infyskill-website/src/deploy/vps/backup.cron /etc/cron.d/infyskill-website-backup
```

Staff logins are managed only from the server. Each command asks for what it needs; passwords are
typed on the server and never shown:

```bash
docker exec -it infyskill-website node scripts/admin.mjs add          # new staff login
docker exec -it infyskill-website node scripts/admin.mjs password     # change a password
docker exec -it infyskill-website node scripts/admin.mjs reset-2fa    # lost phone: set up the app again
docker exec -it infyskill-website node scripts/admin.mjs disable      # remove access (enable to restore)
docker exec -it infyskill-website node scripts/admin.mjs list         # who has access
docker exec infyskill-website node scripts/admin.mjs backup           # backup now
```

To restore a backup: stop the container, copy the backup over `data/infyskill.db`
(and delete `infyskill.db-wal` / `infyskill.db-shm` if present), start the container.

## Useful commands on the server

```bash
docker logs --tail 100 infyskill-website          # recent logs
docker restart infyskill-website                  # restart the website only
cat /opt/infyskill-website/DEPLOYED_COMMIT        # which commit is live
```

### Authenticator code on/off

Sign-in asks for an authenticator code by default. To use password only, add this line to
`/opt/infyskill-website/.env` and redeploy (or `docker compose -p infyskill-website up -d`):

    ADMIN_2FA=off

Remove the line (or set `ADMIN_2FA=on`) to require the code again.

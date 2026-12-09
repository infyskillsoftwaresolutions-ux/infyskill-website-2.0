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
`SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`, `ENQUIRY_TO` (enquiry emails), `JUDGE0_URL`,
`JUDGE0_API_KEY` (code runner), `CERTIFICATE_SHEET_ID`, `CERTIFICATE_SHEET_GID`.
After changing it, run the deploy again.

## Useful commands on the server

```bash
docker logs --tail 100 infyskill-website          # recent logs
docker restart infyskill-website                  # restart the website only
cat /opt/infyskill-website/DEPLOYED_COMMIT        # which commit is live
```

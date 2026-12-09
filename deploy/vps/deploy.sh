#!/usr/bin/env bash
# Deploys the committed code (HEAD) to the Hostinger VPS. Run from the repo root in Git Bash:
#   bash deploy/vps/deploy.sh
# Only the website's own folder and container are touched; InfyTrak is left alone.
set -euo pipefail

HOST="${VPS_HOST:-root@200.97.181.62}"
KEY="${VPS_KEY:-$HOME/.ssh/infyskill_vps}"
DIR=/opt/infyskill-website
SSH=(ssh -i "$KEY" -o IdentitiesOnly=yes -o BatchMode=yes "$HOST")

commit="$(git rev-parse --short HEAD)"
[ -z "$(git status --porcelain -- app components lib content public package.json package-lock.json next.config.ts Dockerfile)" ] ||
  echo "Note: uncommitted changes are NOT deployed; only commit $commit is."

echo "Uploading $commit..."
"${SSH[@]}" "mkdir -p $DIR/src.new && rm -rf $DIR/src.new/*"
git archive --format=tar HEAD | "${SSH[@]}" "tar -x -C $DIR/src.new"

echo "Building and starting..."
"${SSH[@]}" bash -s <<EOF
set -euo pipefail
cd $DIR
[ -f .env ] && cp .env src.new/deploy/vps/.env
rm -rf src.old; [ -d src ] && mv src src.old; mv src.new src
echo $commit > DEPLOYED_COMMIT
cd src/deploy/vps
docker compose -p infyskill-website build --pull
docker compose -p infyskill-website up -d --wait
docker image prune -f >/dev/null
EOF
echo "Done: $commit is live on the VPS."

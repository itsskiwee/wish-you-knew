#!/bin/sh
# Deploy the latest code from GitHub: pull main into ../app and rebuild the website container.
# Run on the server: ~/wish-you-knew/deploy/update.sh
# Database changes (supabase/*.sql) are not applied automatically; run new ones in Supabase Studio.
set -e
cd "$(dirname "$0")/../app"
git pull --ff-only origin main
echo "Deploying $(git log --oneline -1)"
cd ../deploy
docker compose up -d --build app

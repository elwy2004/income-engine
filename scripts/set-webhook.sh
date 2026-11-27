#!/bin/sh
# Usage: sh scripts/set-webhook.sh "https://script.google.com/macros/s/XXXX/exec"
set -e
URL="$1"
case "$URL" in https://script.google.com/macros/s/*/exec) ;; *) echo "That doesn't look like an Apps Script web app URL (…/exec)"; exit 1;; esac
cd "$(dirname "$0")/.."
npx vercel@latest env rm LEAD_WEBHOOK_URL production --yes --scope elwy1 >/dev/null 2>&1 || true
printf '%s' "$URL" | npx vercel@latest env add LEAD_WEBHOOK_URL production --scope elwy1
npx vercel@latest deploy --prod --yes --scope elwy1

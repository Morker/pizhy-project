#!/bin/sh
# Makes .env with new random secrets. Never overwrites one that is there: losing DB_PASSWORD locks us out of the database.
set -eu
cd "$(dirname "$0")"; umask 077
[ -e .env ] && { echo ".env is already there"; exit 1; }
new() { openssl rand -hex 32; }
printf 'DB_PASSWORD=%s\nSERVER_SECRET=%s\nGOOGLE_CLIENT_ID=%s\n' "$(new)" "$(new)" "${1:-}" > .env
echo "made .env"

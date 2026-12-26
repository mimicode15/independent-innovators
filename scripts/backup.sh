#!/bin/sh
# Saves a copy of the database into ~/ii-backups (outside the repository).
# Usage: sh scripts/backup.sh                       (your local database)
#        sh scripts/backup.sh "postgresql://..."    (the live database)
set -eu
URL="${1:-postgresql://localhost/independent_innovators}"
DIR="$HOME/ii-backups"
mkdir -p "$DIR"
FILE="$DIR/ii-$(date +%Y%m%d-%H%M%S).dump"
pg_dump --format=custom --file="$FILE" "$URL"
echo "Saved $FILE"

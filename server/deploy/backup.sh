#!/bin/sh
# Runs inside the backup container. Photos never change once saved, so a backup links to them and takes almost no space.
# That guards against mistakes, not against losing the machine: fetch-backup.js keeps a copy on another computer.
set -eu
umask 077
all=/data/backups; mkdir -p "$all"

if [ "${1:-}" = restore ]; then
  from="$all/${2:?which day? $(ls "$all")}"; [ -f "$from/db.dump" ] || { echo "no backup of $2; there are: $(ls "$all")"; exit 1; }
  pg_restore -l "$from/db.dump" > /dev/null
  psql -qv ON_ERROR_STOP=1 -c 'drop schema if exists pizhy cascade' 2> /dev/null
  pg_restore --exit-on-error --no-owner -d "$PGDATABASE" "$from/db.dump"
  rm -rf /data/photos.new; cp -al "$from/photos" /data/photos.new
  # the folder itself stays, because the server is using it
  rm -rf /data/photos/* ; for d in /data/photos.new/*; do [ -e "$d" ] && mv "$d" /data/photos/; done; rm -rf /data/photos.new
  echo "restored $2"; exit 0
fi

day=$(date +%F); rm -rf "$all/.new"; mkdir "$all/.new"
pg_dump -Fc -f "$all/.new/db.dump"
pg_restore -l "$all/.new/db.dump" > /dev/null # can it be read back?
cp -al /data/photos "$all/.new/photos"
rm -rf "$all/$day"; mv "$all/.new" "$all/$day"
ls "$all" | sort -r | tail -n +8 | while read -r old; do rm -rf "${all:?}/$old"; done
echo "backup $day: $(du -h "$all/$day/db.dump" | cut -f1) database, $(find "$all/$day/photos" -type f | wc -l) photos"

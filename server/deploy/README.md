# Putting the server online with Docker

Two containers: Pizhy's server (at most 128 MB of memory) and its own PostgreSQL 16 (at most 160 MB). Each may also use a little swap. Tested on a PC on 2026-12-31: about 50 to 80 MB together when quiet, about 95 to 145 MB with 40 people uploading at once. `node test/docker.js` runs that test again with throwaway data.

Do these on the server, in a folder of its own holding this `server/` folder. Ask the user first; touch nothing of the other sites.

1. `sh deploy/new-env.sh THE_GOOGLE_CLIENT_ID` makes `deploy/.env` with random secrets. Keep a copy of that file somewhere safe: without it the database cannot be opened.
2. `docker compose -f deploy/compose.yml up -d --build`, then `curl http://127.0.0.1:5190/api/config` must show the client ID.
3. Put `deploy/nginx-api.conf` inside Pizhy's own https server block, then `sudo nginx -t` and `sudo systemctl reload nginx`. It must come before `location /` there. In use since 2026-12-31.
4. A daily backup at 4:15 in the morning, in that user's crontab (check the server's time zone):
   `15 4 * * * cd /THE/FOLDER && docker compose -f deploy/compose.yml run --rm backup >> backup.log 2>&1`
   It keeps 7 days inside the `pizhy_files` volume. That is on the same machine, so step 5 matters.
5. A copy on another computer: `deploy/fetch-backup.js` there (its first lines explain it). The user chose their own PC on 2026-12-31. On that PC:
   - turn on drive encryption first (BitLocker), because the copy holds people's photos and places;
   - make `PizhyBackup/settings.json` in the home folder, saying how to reach the server;
   - `node server/deploy/fetch-backup.js` once by hand, then `node server/deploy/fetch-backup.js schedule` for every day at 10. A message appears when there has been no fresh copy for 3 days. Neither ssh nor the schedule has been tried yet.
   - keep a copy of `deploy/.env` in that folder too.
6. Then put the new app online as before. Phones that open it will ask people to sign in.

## Later
- The server is lost: do steps 1 to 3 on a new one, then on the PC `node server/deploy/fetch-backup.js put 2027-01-31`, then restore that day as below. Tested with `node test/docker.js`.
- Update: `docker compose -f deploy/compose.yml up -d --build`. Tables are added by themselves.
- Restore: stop the app (`docker compose -f deploy/compose.yml stop app`), `docker compose -f deploy/compose.yml run --rm backup restore 2027-01-31`, start the app. This also brings back catches and accounts deleted since that day, so delete those again.
- Never use `down -v`: it deletes the database and all photos.
- Supabase instead: this setup is for our own PostgreSQL. For Supabase the app container needs `BACKEND=supabase` and the settings in `../.env.example`, and no `db`.

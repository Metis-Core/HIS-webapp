# Training capture

Produces the Learning centre's screenshots and screen recordings (`public/training/**`) and the list of files the app
shows (`content/training/media.json`). The capture steps live with the lessons in `content/training/guides/*.ts`.

**Only ever run this against the demo database.** The demo data is made up (see `content/training/DEMO_DATA.md`);
screenshots of a real database would expose patient information.

## One-time setup

1. `HIS-webapp/.env.training` (git-ignored) holds `DEMO_PASSWORD`, `TRAINING_DB_NAME=metishis_demo`,
   `TRAINING_API_PORT=8100` and `TRAINING_WEB_PORT=4100`.
2. Create the demo database and its demo accounts and catalogues (the API applies migrations on first connect):

   ```bash
   createdb metishis_demo
   cd HIS-api && set -a && . ../HIS-webapp/.env.training && set +a && export DB_NAME=metishis_demo
   npm run db:seed:demo-users   # refuses to run unless DB_NAME ends in _demo
   npm run db:seed:services && npm run db:seed:lab && npm run db:seed:procedures && npm run db:seed:medications
   npm run db:seed:icd          # ICD-10 codes for the diagnosis search in the consultation lessons
   ```

3. `cd HIS-webapp && npx playwright install chromium` (headless browser) and make sure `ffmpeg` is installed for videos.

## Each capture run

```bash
# 1. Demo API on 8100
# (every lesson signs in afresh, so lift the 5-sign-ins-a-minute limit for this local demo API only)
cd HIS-api && npm run build && DB_NAME=metishis_demo PORT=8100 CORS_ORIGINS=http://localhost:4100 THROTTLE_AUTH_LIMIT=1000 node dist/src/main

# 2. Demo patients at their stages (skips when already seeded)
cd HIS-webapp && npm run training:seed

# 3. Demo web app on 4100, talking to the demo API
ENVIRONMENT=demo API_UPSTREAM=http://localhost:8100 npx next build && npx next start -p 4100

# 4. Capture everything, or only some guides/lessons
npm run training:capture
TRAINING_ONLY=billing,patients/register-a-patient npm run training:capture
```

Lessons that stop early keep the screenshots taken so far; the failing screen is saved in `.training-failures/`.
Fix the lesson's `capture` steps and re-run it with `TRAINING_ONLY`. Lessons in a guide build on each other (the
consultation lessons continue the encounter the first one opens; the lab lessons enter, verify and amend the same
result), so run a guide's lessons in order. For a clean slate, drop and recreate the demo database and repeat the
setup.

# CaseX Digital Crime Scene Investigation Platform

CaseX is a fictional case-management workspace built with React, Vite, and Express. It includes case, suspect, witness, evidence, timeline, CCTV, forensic review, notes, detective-board, reports, and rule-based deduction views. Case records share the CaseContext state and browser persistence.

## Run locally

1. Install Node.js 18 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and add SMTP settings if you need email OTP sign-in or report delivery.
4. Configure `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` in `.env` for MySQL persistence. `DB_NAME` defaults to `casex_db` when omitted.
5. Run `npm run db:setup` to create the database if needed and apply the non-destructive `CREATE TABLE IF NOT EXISTS` schema.
6. Optionally run `npm run db:seed` to insert a small fictional sample set. It inserts only absent IDs and does not overwrite existing rows.
7. Run `npm run dev` and open `http://localhost:3000`.
8. Run `npm run build` for a production build. Set `NODE_ENV=production` before `npm start` to serve the built app.

Without SMTP settings, the app remains usable for local development, but email OTP and report delivery show a configuration error. The app does not return or display a development OTP.

## SMTP configuration

For Gmail, use a Google App Password:

- `GMAIL_USER`
- `GMAIL_APP_PASSWORD`
- `EMAIL_FROM` (optional)

Or set `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, and `SMTP_PASS`. Keep real credentials in `.env`; do not commit them.

## MySQL setup

Install and start MySQL 8, create a MySQL account with permission to create/use the configured database, then set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` in `.env`. Run `npm run db:setup`, then optionally `npm run db:seed`. The seed is labeled fictional and is safe to re-run. The setup script does not drop tables or rows. Back up the database before any future manual schema alteration or migration.

CaseX keeps browser local storage as its offline-first UI cache. After an authenticated session is established, supported case, suspect, witness, scene, evidence, custody, task, note, relationship, and activity records are synchronized to MySQL when the database is configured and available. If MySQL is missing or offline, the browser cache and Email OTP sign-in remain available; System Overview reports the real database state.

Database Design reads live MySQL metadata through authenticated system APIs when connected. When it cannot connect, it clearly shows the proposed schema fallback instead of claiming that database tables are live.

## Demo records and assistant

Seed records are fictional training content and are labelled as such. Each seeded case includes linked suspects, witnesses, evidence, and detective-board prompts. The floating CASEX Assistant answers from the selected case’s records using local rules; it does not call an external AI service or make investigative findings.

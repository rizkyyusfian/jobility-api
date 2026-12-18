# Jobility API

[Source and attribution](SOURCE.md) · Local adaptation of an Express and Prisma API for a job board.

The demo uses Passport sessions and a MySQL-compatible database. The signed-in account owns applications. The server ignores client-provided user IDs during creation and scopes reads and withdrawals to the current user.

## Local setup

1. Use Node 24 and an isolated local database named p5_jobility. Install dependencies with `npm ci`. bcrypt needs a compatible native binary or a local build toolchain.
2. Copy .env.example to .env. Set NODE_ENV to development, APP_PORT to 4891, ALLOWED_DOMAIN to http://127.0.0.1:4890 and DATABASE_URL to a local MySQL URL with host 127.0.0.1 and database p5_jobility. Generate unique random SESSION_SECRET and JWT_SECRET values. Keep .env private.
3. Run `npx prisma generate`. On a fresh demo database run `npx prisma migrate deploy` then `node scripts/seed-demo.js`. The seeder skips existing jobs.
4. Run `node src/server.js` and start the Jobility frontend in another terminal.

## Check the API

Search GET /job?query=frontend, register with POST /auth/register, and keep the session cookie. Send a numeric jobId to POST /application. GET /application returns the current user's applications with job titles. Test logout and rejection of anonymous requests. Use only fictional accounts.

Local demo only. Review role checks for job, company and category administration before deployment. Do not reuse local database credentials.

[Paired React UI](https://github.com/rizkyyusfian/jobility) · [Upstream project](https://github.com/welsonoktario/jobility-api)

## Credits

Adaptation by Muhammad Rizky Yusfian Yusuf ([@rizkyyusfian](https://github.com/rizkyyusfian)). The [MIT license](LICENSE-ADAPTATION.md) covers these contributions. Original [Jobility contributors](SOURCE.md) retain their rights. The source package declares ISC and credits Welson Oktario.

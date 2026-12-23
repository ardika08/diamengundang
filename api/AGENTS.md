# api/ guidance

Laravel 13 backend for Diamengundang. Read `README.md` (setup, stages, endpoints) and the repository `AGENTS.md` first.

- The JSON contract is owned by the frontends: `admin/src/lib/api/types.ts` + `admin/src/lib/api/http.ts` (camelCase responses) and `web/src/lib/lead.ts` (public lead payload). Change both sides together.
- Lead rules: persist before StarSender, one log row per channel per attempt, `gagal_kirim` only set by the system, never a fake success (no key = logged failure). Queue jobs use `tries = 1`.
- Secrets only in `.env` (StarSender, SMTP, Google). Never return them from an endpoint.
- Times are stored UTC; WIB (`config('diamengundang.timezone')`) for display, date filters and "today".
- Keep SQL portable between SQLite (local/tests) and MySQL (production): no `ESCAPE` clauses, no JSON column functions.
- Local server port is 8020 (8000 is used by another project on the owner's machine).
- After changes: `php artisan test`, `vendor/bin/pint`, and `node ../admin/scripts/verify-api.mjs` when the flow between apps changed.

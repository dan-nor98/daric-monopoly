# Release, deployment and operations

## Environments
Local: Docker Compose PostgreSQL, fake Telegram identity explicitly enabled only in local/test. Staging: separate Telegram bot, HTTPS host, database and secrets. Production: separate bot, database, network, restricted service accounts. No production data in staging. Establish DNS/TLS and BotFather Mini App URL/short name; bot /start and /help Persian copy; set webhook secret. Test direct links in Android/iOS/Desktop Telegram. Verify reachability with actual target users; do not assume unrestricted access.

Env contract: NODE_ENV, DATABASE_URL, PORT, PUBLIC_BASE_URL, TELEGRAM_BOT_TOKEN, TELEGRAM_BOT_USERNAME, TELEGRAM_APP_SHORT_NAME, TELEGRAM_WEBHOOK_SECRET, AUTH_DEV_MODE=false, LOG_LEVEL, NEW_MATCHES_ENABLED (runtime flag preferred), BUILD_SHA. Validate at boot; prod fails closed if missing or dev auth true. No `.env` committed except examples with placeholders.

CI checks: frozen install, lint, typecheck, unit, PostgreSQL integration, build, OpenAPI validation/contract drift, locale coverage, Playwright smoke, dependency/secret scan. PR required reviews and protected main. Staging auto-deploy after main only when CI green; production manual approval, immutable image by SHA, migration job before rollout. Expand/contract DB migrations, backward compatible with previous version; keep prior ruleset files. Rollback image only if schema compatible; otherwise forward fix. Test upgrade with active match before deploy.

## Operational targets
99.5% pilot availability monthly (exclude no periods unless explicitly agreed); read/write latency and worker lag targets in architecture. RPO <=24h, RTO <=4h pilot targets, not verified. Automated daily backups + managed PITR if available; restore to isolated DB monthly, verify row counts and engine invariants. Logs structured, PII-redacted; retention 30d. Metrics: HTTP rate/errors/duration, DB pool saturation, lock wait, due deadlines backlog/lag, invariant failures, active matches, deploy version. Alert if 5xx >2% for 5min or oldest due deadline >15s for 2min, DB pool >80% for 5min, any invariant failure. Human operator and escalation channel designated before pilot.

## Runbook
1. Incident: inspect request IDs, deployment SHA, worker health, DB connection/locks, due index. Never edit balances directly. Disable new match creation/start via flag if integrity or outage risk; active games continue where safe.
2. Worker stuck: restart/scale worker; same command transaction protects repeats. Verify oldest deadline decreases. If DB unavailable, stop writes, restore DB connectivity; resume overdue phases using fresh deadlines.
3. Integrity mismatch: quarantine affected match (cancel with audited reason, no winner; transactional terminal state), preserve evidence, fix engine, run reconciliation. If systemic, disable new matches, rollback compatible image or forward patch.
4. Token compromise: rotate bot token/webhook secret, revoke sessions if needed, rotate API/DB secrets, update staging/prod separately, verify webhook, record incident. Never expose token to issue/PR.
5. Restore: isolate target, restore backup, reapply deletion tombstones, validate ruleset versions and ledger, confirm operator approval, switch traffic. Lost post-backup actions cannot be reconstructed without logs; communicate affected matches, cancel irrecoverable matches.

## Release checklist
- Product owner signs rules/content and UX; brand/legal/privacy review complete.
- CI green and no critical/high security defects, all P0 issues closed with evidence.
- Staging real-device 2/3/4-player tests, disconnect/reload/timeout, concurrent retry and restore drill pass.
- Performance load targets measured; monitoring, support and kill switch verified.
- Canary private pilot, inspect 100 matches or documented smaller sample, balance review; only then wider rollout.

Additional required secret: `INVITE_ENCRYPTION_KEY` (32 random bytes, versioned for rotation; old keys retained until all open lobbies expire). Encrypt invitation codes with authenticated encryption and unique nonces. Never expose this key in frontend or logs.

Additional secrets/config: `PHONE_ENCRYPTION_KEY`, `OTP_MAC_KEY`, `PHONE_FINGERPRINT_KEY` (independent versioned 32-byte keys), `SMS_PROVIDER`, `SMS_PROVIDER_TIMEOUT_MS`, `SMS_DAILY_BUDGET`; vendor credentials/template supplied later. Fake provider restricted to local/test; staging real-device acceptance and production require real adapter. Fail production startup if provider absent or fake. No logs of numbers/codes; monitor send accepted/failure/latency and rate limits. Test secret rotation, pending cleanup, account erasure and restore tombstones. Vendor outage blocks new verification only; already verified players continue. Before production, verify real SMS arrival, expiry, retry and cost limits.

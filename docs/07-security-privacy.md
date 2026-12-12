# Security, privacy and abuse

| Threat | Control | Verification |
|---|---|---|
| Forged Telegram identity | HMAC verification, auth_date window, constant-time hash, no unsafe identity | Tampered init data test |
| Replay/double spend | Scoped receipt + request hash + version + root lock | Concurrent command and retry tests |
| Client cheating | Server RNG, validated commands, private deck, no client time or balances | Manipulated payload and out-of-turn tests |
| Room enumeration | High entropy invite (16 random bytes base64url), hash at rest; membership authorization; join rate limit | Random codes and unauthorized read |
| XSS/name abuse | Render as text, normalize/trim, remove control characters/bidi overrides, limit 40 Unicode code points, CSP, no untrusted HTML | Unicode and markup fuzz tests |
| Session theft | HTTPS, memory-only tokens, hashed sessions, no log, CSP; short auth exchange window | Header/log audit |
| Request flood | Per-IP and per-session/player quotas, body <=16KB, bounded DB pools, query deadlines | Load and burst tests |
| Insider/production crossover | Separate infrastructure, credentials and database; no real Daric API | Deployment review |
| Corrupt data | Atomic commits, invariant validation, reconciliation and backups | Fault injection and restore drill |
| Supply chain | lockfile, dependency audit, secret scan, least-privilege CI | PR checks |

Initial limits: auth 10/min/IP; join 10/min/player; create 5/min/player; mutation 60/min/player; reads 120/min/player with burst allowance; adjust after pilot. Reverse proxy IP limit must accommodate shared NAT; trust forwarded headers only from configured proxy. Distributed limit if multiple replicas; use proxy or shared store when scaling. Strict allowlist of expected origins where needed, CORS off for same-origin, no wildcard with credentials. CSP allow only necessary Telegram script origin and self assets; test Telegram WebView embedding before setting frame-ancestors. Security headers, HSTS on prod, request IDs, no raw initData/Authorization/invite in access logs. Secret rotation procedure in ops.

No payments, no prizes of real value, no paid random outcomes, no paid boosts. Persistent game progression (if later introduced) must not create real-world rights. Persian notice: «تمام دارایی‌های این بازی مجازی‌اند و ارزش مالی، قابلیت برداشت یا تبدیل به پول و طلا ندارند.» Show at onboarding, rules and results. Legal/brand review required before public launch; assess applicable data laws, platform terms, age suitability, game trademark/art clearance. Not a legal opinion.

Collect Telegram identity, display name, technical logs, match state, minimal product events, and required OTP-verified mobile number for game onboarding (doc 12). No contact lists, location, KYC, wallet or real financial data. No third-party analytics SDK at MVP. Provide Persian privacy notice and support contact before launch; publish retention and deletion process. Admin access limited to named maintainers using infrastructure identity/MFA, no manual balance editing, operational cancellation audited. Export/delete requests verified via authenticated Telegram identity; do not expose other users' data. No public chat in MVP; invite links shared by users at their discretion.

OTP abuse controls: cryptographic random code, keyed MAC, constant-time check, single use, short expiry, actor and number throttles across resend, IP and global budget, authenticated session, TLS and provider isolation. No secrets in telemetry; erase pending data and verified number on account deletion; no fake adapter in production. SMS verifies possession only; Telegram remains authentication. No secondary use without separate lawful basis and notice.

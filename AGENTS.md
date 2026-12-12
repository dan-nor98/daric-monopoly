# Repository instructions for coding agents

For the local playable artifact, use START-FA.md and docs/14-handoff.md. Run python3 scripts/build.py and node qa/local.test.cjs. The constraints and bootstrap commands below describe the online target.

## Objective
Build the approved Persian Telegram board game MVP incrementally. Favor readable, small changes over abstraction. Treat this repo as the source of truth; do not infer missing game rules or silently expand scope.

## Read before implementation
- `README.md`, `docs/02-game-rules.md`, `docs/04-architecture.md`, `docs/07-security-privacy.md`.
- Relevant issue acceptance criteria, `contracts/openapi.yaml`, `content/ruleset.v1.json`, `qa/`.
- If a conflict exists, stop that part, document it in the issue/PR, propose the smallest resolution. Rules prose defines behavior, JSON defines values, OpenAPI defines wire format. Keep all synchronized.

## Constraints
- TypeScript strict; Node active LTS, React/Vite, Fastify, PostgreSQL, pnpm workspace. Pin exact versions and lockfile during bootstrap. No paid services required for local development.
- Pure deterministic engine: no DB, HTTP, clock, locale, or RNG inside reducer; injected server-generated draws and UTC time. Client never decides results.
- Integer virtual currency and metal units; no floats in economy, no real money or production Daric calls. Transactional state + ledger + events + idempotency; lock match row before mutation.
- Persian `fa-IR`, RTL, localized display numbers, logical CSS, no hardcoded UI strings. Never mirror the actual logical board order when mirroring UI layout.
- HTTP polling first; no Redis, WebSocket, microservices, event-sourcing framework or Kubernetes until metrics justify.
- No new dependencies without rationale. No secrets in code/logs. No external calls with personal data in tests. No production deployment by agent without human approval.
- Do not use proprietary board artwork, game names, logos, or commercial assets without clearance.

## Workflow
One issue -> one branch -> one PR. Read dependencies, make a short implementation plan, write tests for rules and failure paths, implement, run targeted and full checks, update contracts/docs if authorized. PR body links issue, lists checks actually run, screenshots for UI, migrations/rollback risk, and unresolved limitations. Never claim tests passed if not run. No direct pushes to main. Do not mark unrelated issues done.

## Command contract (establish in bootstrap)
`pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:integration`, `pnpm build`, `pnpm test:e2e`. `docker compose up -d db` starts local PostgreSQL. Integration/e2e use isolated databases. CI must use the same commands.

## Definition of done
Acceptance criteria covered by automated tests; relevant failure/retry path covered; Persian UI responsive/accessibility checked when applicable; no rule drift; all CI green; human review; no credentials; migrations compatible with rollback strategy. Update issue and include evidence.

Read docs/12-phone-verification.md and docs/13-svg-art-direction.md. Require verified phone before play; no skip or campaign/contact sharing flows. Use pluggable SMS OTP adapter; fake only local/test, production fails closed. Never expose phone or OTP in game, telemetry, logs or GitHub. Use local WebP paintings and SVG ornaments and Persian DOM text, validate art safety and budgets in docs/13-svg-art-direction.md. Keep the palace scene and portraits decorative and use docs/03-ux-design.md for responsive tile and action layout.

# SRD / architecture

## Stack and deployment unit
TypeScript strict monorepo (pnpm); React + Vite frontend (CSS modules/design tokens, no heavy game engine); Fastify REST API; PostgreSQL; Vitest, Playwright; Docker Compose for local database. Use supported Node LTS and PostgreSQL stable major at implementation, pin versions. Deploy static web assets and API/worker on one container host or managed platform behind HTTPS, managed PostgreSQL with backups. API and worker may share code/process initially; worker can become separate process without changing domain. Same-origin /api proxy preferred. No Redis, sockets, Kubernetes, separate microservices or event broker in MVP. PostgreSQL is the source of truth.

```
Telegram Mini App -> HTTPS reverse proxy -> static web + API
Telegram Bot API  -> verified webhook -> API (start/help)
API -> application commands -> pure game engine -> PostgreSQL
Worker -> expired matches -> same command handler -> PostgreSQL
```

```mermaid
flowchart LR
  Web[React Mini App] --> API[Fastify API]
  TG[Telegram bot webhook] --> API
  API --> Auth[Identity and rooms]
  API --> OTP[Phone verification]
  OTP --> SMS[SMS provider adapter]
  OTP --> DB
  API --> Cmd[Match command handler]
  Worker[Timeout worker] --> Cmd
  Cmd --> Engine[Pure game engine]
  Cmd --> DB[(PostgreSQL)]
  Auth --> DB
  API --> Read[Read projections]
  Read --> DB
```

## Repository structure to implement
```
apps/web/src/{app,features,components,lib,i18n}
apps/api/src/{auth,onboarding,rooms,matches,bot,worker,infra,observability}
packages/engine/src/{rules,commands,reducer,economy,scoring}
packages/contracts/src/{schemas,types}
packages/ui/src/{tokens,primitives}
infra/{compose,migrations}
```
Engine has no dependency on API, ORM, client, Telegram, clock or RNG. API passes validated command, `now`, and server-supplied random outcomes into engine. Engine returns state + ordered domain events + ledger deltas or typed rejection. Engine never exposes private deck through public projection. Use runtime schemas at boundaries; OpenAPI is contract and generated types can be checked in CI. Keep match state small; snapshot JSONB is acceptable; avoid splitting per-player mutable state across services.

## Mutation protocol
For each room/match write: authenticate and authorize; validate request; open DB transaction; lock root room/match row FOR UPDATE. Resolve existing idempotency record first (same actor/scope/key+hash -> stored response, different hash -> conflict). For a new key, verify expectedVersion for active commands, phase, actor, deadlines, membership and limits. For a late manual action return deadline error without advancing; worker handles it. Generate uniform random draw only after validation; apply reducer; increment version exactly once per accepted command; write snapshot, ledger, events, response record atomically; commit before responding. No partial state or external side effect inside transaction. Server uses DB/UTC time sampled after lock. Retry deadlock/serialization errors bounded with jitter, same idempotency key; do not retry rule failures. A retried uncommitted random draw may differ, but no uncommitted result ever leaves server.

Timeout worker scans indexed due deadlines every second, claims root rows with FOR UPDATE SKIP LOCKED inside bounded transactions, rechecks phase/version/deadline, uses key `timeout:<matchId>:<version>` and shared reducer. Max 20 claims per batch, one transition per transaction, no separate worker ownership lock required. Multiple workers safe; on restart process overdue phases with fresh deadlines, never chain missed phases based on old wall clock. Lobby cleanup worker uses same lock. Manual action racing timeout cannot both apply. Lock order: room/match root -> affected player limit rows sorted by ID (room operations only) -> related rows; no path locks player then root. Creation has new root then player lock. No network calls under locks.

## Reads / networking
GET snapshot poll every 2s while visible active, 5s lobby, stop hidden; on foreground immediate GET. Use ETag based on scope+version and If-None-Match; 304 includes server-time header. Abort outstanding polls on navigation; backoff 2/4/8/16/30s with jitter on transient errors. Mutation response includes latest committed view at that command version; ignore any response older than displayed version. Lobby polling also uses monotonic version. Snapshot includes last 20 public events, not private draws. History pagination optional endpoint. No public leaderboard or matchmaking in P0.

## Scale and performance
Initial target 500 concurrent visible clients (~250 GET/s), 100 active matches, p95 read <300ms/write <500ms server-side at representative target, error <1%, timeout p95 lag <3s under healthy load. These are engineering targets, not verified benchmarks. Limit response size to 40KB gzip target; static initial JS <=200KB gzip excluding font, font <=100KB gzip target. Keep DB connection pools bounded (start 10 per API process); index due deadline, memberships and history. Horizontal stateless API after load testing, multiple worker replicas share DB locks, CDN static assets; add read cache only after profiling, never use stale cache for commands. SSE/WebSocket later if poll cost or UX justifies. Separate domains only when team/load demands it. No dependence on Daric core production services.

Onboarding/OTP is a module in the same API and PostgreSQL. Inject SmsProvider for transactional OTP only; fake in local/test, real adapter supplied later. Serialize player and rate bucket writes; call provider outside database transactions. No additional services or queue required. SVGs are static assets; asset budget and CI checks in doc 13.

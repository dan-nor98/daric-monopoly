# Implementation plan · Telegram MVP

**First actionable issue — DM-001.** Establish CI and a reproducible workspace while retaining the offline reference. Begin decision review and vendor procurement in parallel. No feature work was started by this audit.

The [CSV](planning/backlog.csv) is the dependency graph and issue-level acceptance checklist. Read [development status](DEVELOPMENT_STATUS.md) for the baseline and [architecture decisions A–K](ARCHITECTURE_REVIEW.md#decisions-and-inconsistencies) before selecting a slice. Follow [AGENTS.md](AGENTS.md) and [the planning workflow](planning/github-workflow.md). Short IDs below use the DM- prefix.

## How to schedule

- The CSV is already in a valid merge order. Work may proceed in parallel when all listed predecessors are merged, acceptance is clear and the relevant decisions are approved. Milestones describe demonstrable outcomes. A higher number alone is not a dependency.
- Keep one issue per branch and reviewed PR. Attach actual checks, failure paths, sanitized screenshots where applicable, migration and rollback evidence, and unresolved limits. Require CI, human review and synchronized contracts before completion. Do not mark an issue complete because a related local feature exists.
- Keep game rules unchanged without an approved ADR, version, tests and replay path. Use docs 02 for behavior, JSON for values and OpenAPI for the wire contract. Record unresolved questions against the affected issue and continue independent work.
- No calendar dates are assumed. Provider lead time, team capacity, hosting and legal approvals are unknown.

### External work to start immediately

| Owner | Deliverable | Blocks |
|---|---|---|
| Product and design | Decide board geometry and art budgets, lobby edge cases, name and disclosures, cohort definitions and pilot criteria | Affected DM-002 fixtures, 012–014, 021, 032 |
| Security and privacy | Approve identity scope, receipt privacy, retention, erasure, key management, Persian notice and support contact | DM-007, 020, 031, live participant data |
| Operations | Select hosting and region, test reachability, arrange DNS/TLS, separate bots and databases, secret storage, backups, on-call owner and spend limits | DM-023, 024, 026 |
| Vendor owner | Supply transactional SMS documentation, safe credential delivery, sender/template approval, timeout and billing semantics, quota and consenting test access | DM-034 and live phone verification. Local/test work can use the injected fake |
| Product owner | Recruit Persian speakers, arrange representative Android/iOS and Desktop Telegram and target-region connectivity checks | DM-024, 026 |

## Dependency order and milestone exits

### M0 · Reproducible rules and contracts

| Order | Work | Evidence to exit |
|---|---|---|
| 001 → 002 | Pin Node active LTS, pnpm, TypeScript strict, PostgreSQL and migration tooling. Set up React/Vite, Fastify, Vitest and Playwright boundaries. Review decisions A–I and record affected approvals | Clean frozen install, Compose DB and protected CI checks. Offline rebuild unchanged. OpenAPI, generated types, locale, design tokens, immutable rules hash, deck and invalid configuration tests pass |
| 002 → 003 → (004 and 005) → 006 | Pure turn reducer first. Build properties and metal/event logic independently. Combine obligations, scoring and finish | All nine vectors plus explicit Q07–Q20, Q41, Q43–Q44 engine cases. Manual and automatic transitions share logic. Deterministic replay, non-mutating rejection, per-step invariants and at least 90% branch coverage with every critical transition tested |

**Exit demonstration.** Replay a complete match with identical injected inputs twice. Compare state, ordered events and ledger effects. Exercise a rejected command and verify nothing changed. No browser, DB, IO, system clock or random generator in the reducer.

### M1 · Two verified players complete a shared match in local/test

| Order | Work | Evidence to exit |
|---|---|---|
| 002 → 007 → 008 → 031 → 009 | SQL and repositories, signed Telegram sessions, OTP and lobby operations. Run in parallel with engine work after contract review | Real PostgreSQL tests for migrations, quotas, OTP races and wrong-attempt persistence. Unverified users get 403 on game routes. Room capacity, handover, expiry, retry and membership tested |
| 006 + 009 → 010 → 011 | Atomic start and commands, authorized snapshots, history and home data | Race two starts and two writes at a version. Verify one allocation and one committed effect, three-match cap, rollback after ledger fault and safe retry. Reconcile against ledger. Validate nonmember 404, privacy, ETags and server time |
| 002 → 012 → 032, then 031 + 032 → 033 | Persian UI and bridge, safe art integration, phone-first flow | RTL, AA contrast, safe areas, input normalization, no skip, no raw persisted phone or OTP, preserved invite and local fallback on failed artwork. Confirm agreed budgets and asset policy |
| 011 + 033 → 013 → 014 | Home, tutorial, invite and lobby, board, roll and purchase controls | Two independent test sessions verify, join, ready, start, roll, buy/pass and end turns on the same match. Both see committed versions, legal actions and an identical terminal outcome |

**Exit demonstration.** Use isolated local/test identities and SMS capture only. Play promptly with basic refresh, no disconnected seats and no optional management required. Deadline validation already applies. Automatic recovery, richer management and full results follow in M2. This slice is unsuitable for a pilot.

### M2 · Complete match lifecycle and recovery

| Order | Work | Evidence to exit |
|---|---|---|
| 011 → 015 | Due worker and lifecycle cleanup | Force exact deadline races, two workers, restart and lobby expiry. One system transition per version, fresh deadlines and no duplicate ledger effects |
| 014 → 016 and 017 | Management, event log, immutable results, share and rematch API plus UI | Trade and upgrade in either order without extending time. Reconcile result components, cancellation and survivor cases. Two concurrent rematches create one fresh lobby with explicit join |
| 013 → 018 | Bot commands and startapp routes | Reject forged updates, deduplicate valid repeats and preserve invitation through verification in synthetic tests. Real Telegram link acceptance belongs in 024 after staging |
| 014 + 015 + 016 + 017 → 019 | Integrate polling, retry and connectivity across screens | Pause hidden reads, resume immediately, recover two missed turns, replay lost responses with the same key, discard stale versions and avoid duplicate movement or debit |

**Exit demonstration.** Complete games at all three seat counts. Include a disconnect, timeout, lost response, history read and concurrent rematch. Replay the saved private inputs and reconcile the terminal balances. Keep fake identities and SMS confined to local/test.

### M3 · Staging, verification and pilot

| Order | Work | Evidence to exit |
|---|---|---|
| 018 + 019 → 020 and 021 | Cross-cutting security review, privacy operations, analytics and dashboards. Controls are built with their features from M0 onward | Erasure, session revocation, redaction and tombstone tests pass. Confirm authorized support and retention. Deduplicated metric fixtures match approved denominators |
| 006 + 010 → 022 | Start balance analysis independently once engine and transactional effects are available | Report three seeded policies across 2/3/4 seats, at least 10,000 games per configuration. Investigate flags below and obtain product review before any rule change |
| 015 + 018 + 020 + 021 → 023 | Prepare isolated staging infrastructure, release automation and operational controls | Demonstrate migration, old rules, rollback, restore, alerting and kill switch on isolated data. Provision bot and HTTPS. Keep live onboarding unavailable until 034. If provider config is required at boot, verify controls in isolated test and reserve full staging startup proof for 034/024 |
| 023 + 031 + 033 → 034 | Integrate vendor once supplied | Prove real SMS arrival and Persian template, expiry, cooldown, costs, timeout and rejection in staging. No blind resend, no fake outside local/test. Verified accounts still work during outage |
| 019 + 023 → 025 | Run capacity checks independently of SMS delivery | Use synthetic verified fixtures with no outbound SMS. Measure targets below on representative infrastructure. Recheck after material changes |
| 020–023 + 034 + 025 and completed client flows → 024 | Consolidate automation, staging and device evidence on the integrated candidate | Link each FR to automation and every Q01–Q68 to a result, evidence and build SHA. Include real Q64, deployment controls, retry and device checks. Repeat affected tests after fixes |
| 024 + all prior P0 evidence → 026 | Separate pilot authorization from wider release decision | Record human approval to begin, observations from consented pilot, KPI report, residual risks, named operator and explicit go, hold or rollback decision. No autonomous production deployment |

## Release evidence

Use [analytics](docs/08-analytics-balance.md), [operations](docs/09-release-operations.md) and [QA](docs/10-test-strategy.md) as the acceptance sources. The audit measured the local artifact. Online service performance and pilot outcomes remain unverified.

| Gate | Required evidence |
|---|---|
| CI and integrity | Frozen install, lint, typecheck, unit, PostgreSQL integration, build, browser E2E, contract drift, locale, SVG, dependency and secret checks. Keep the two local commands from README. Demonstrate Q21–28, Q34–35, Q39, Q42, Q45 and Q54 after migration |
| Capacity | 500 visible clients and 100 matches including writes and timeout bursts. Server p95 read <300 ms and write <500 ms, errors <1%, timeout p95 lag <3 s. Report saturation, memory, bandwidth, 40 KB gzip response target, initial JS ≤200 KB gzip excluding font, font ≤100 KB gzip target and approved art limits |
| Operations | Instrument monthly 99.5% pilot availability. Daily backups and monthly isolated restore with RPO ≤24h and RTO ≤4h. Reapply deletion tombstones and verify old matches. Test alerts for 5xx >2% for 5 min, oldest due >15 s for 2 min, pool >80% for 5 min and any invariant failure |
| Security and QA | No critical/high security defects or P0/P1 game blockers. Exercise Telegram Android, iOS and Desktop, low-end devices, real invite and SMS, reconnect, 2/3/4 players. Check 320/360/390/430 and 960+ CSS px, target sizes, contrast, keyboard, screen reader, reduced motion, safe areas and themes. Redact evidence |
| Balance review | Investigate first seat >expected +10 percentage points, >30% of games with elimination before round 6, any policy >70% wins or median <3 properties purchased in four-player matches. Record explanations and owner decision. No automatic rebalance |
| Pilot entry | Earlier P0 gates complete, approved Persian privacy and support, name and art clearance, separate production access, product/operations sign-off, target-region connectivity and a rollback owner. Show how to block new starts while active games continue safely |
| Wider release | Observe ≥5 Persian speakers on uncoached tasks and target ≥100 started matches. Report creator activation ≥70%, completion ≥75%, median duration ≤25 min, D7 ≥20% and rematch within 24h ≥30% as hypotheses. Wait for full cohort windows. Document deviations, small samples and uncertainty. Require a human decision |

If a blocking gate fails, hold expansion, reopen the responsible issue, record sanitized reproduction and repeat the affected gates. During an incident use the [operations runbook](docs/09-release-operations.md). Disable new starts when necessary, reconcile affected games and roll back only with a compatible schema.

### M4 · Optional design work after pilot

After DM-026, DM-027 covers matchmaking and rankings, DM-028 auctions and player trades, DM-029 opt-in reminders and DM-030 transport evaluation using DM-025 measurements. Each requires a separate proposal and approval. None blocks P0.

## Backlog maintenance

All 34 IDs, titles, priorities and milestones are preserved. Thirty P0 rows now include clearer tests or prerequisites. The four P1 rows are unchanged. The seven-column format, UTF-8 BOM, semicolon-separated dependencies and checklist syntax remain compatible with [the issue helper](planning/create-issues.py).

Key changes include linking home to /me, including rematch backend work, assigning Q42, testing recovery across management and results, requiring privacy and telemetry before staging, and putting DM-034 and DM-025 ahead of final QA and release. Live link proof moved to integrated device QA to avoid requiring staging before the bot is built.

Preview using `python3 planning/create-issues.py --repo dan-nor98/daric-monopoly`. The helper skips existing title prefixes. Reconcile existing issue bodies and dependency links separately during authorized issue maintenance. Preview does not import, update or close issues.

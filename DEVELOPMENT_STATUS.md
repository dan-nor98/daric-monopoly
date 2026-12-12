# Development status · Daric Palace

**Decision — suitable for same-device playtesting. Hold the Telegram pilot.** A group can finish a local game. Two Telegram users cannot join a shared match. Identity, mandatory phone verification, shared state and automatic turns all require services that are absent from this revision.

Audited [main at a228108](https://github.com/dan-nor98/daric-monopoly/tree/a228108dfe194546db3e48408fede0a2e9e131e5). Scope covers all 136 tracked files, including 14 specification and handoff documents, Persian start guide, agent and GitHub instructions, content, assets, OpenAPI, source, generated HTML, QA and planning. Distribution 3.0, rules 1.0.0 and API 1.2.0 have independent versions. This review changes only planning and documentation.

Use [the architecture review](ARCHITECTURE_REVIEW.md) for risks and decisions and [the implementation plan](IMPLEMENTATION_PLAN.md) for release gates. [The backlog](planning/backlog.csv) describes target work. No online issue is credited as complete from demo evidence alone.

## What a player can do

Open the portable HTML, set two to four names, pass a single device between shuffled seats, inspect deeds and holdings, roll, make purchases, trade, upgrade and view local history. A new game replaces the previous save. There is no account, real-money connection, network opponent or compulsory clock. This is the intended boundary in [the handoff](docs/14-handoff.md).

### Requirements trace

“Local” means the interaction exists offline with outstanding online acceptance. “Absent” means the required service or user journey is missing. Q numbers refer to [target scenarios](qa/scenarios.md). All issue numbers use the DM- prefix.

| [PRD](docs/01-product.md) | State and evidence | Remaining acceptance | Backlog and example checks |
|---|---|---|---|
| FR-01 Telegram sign-in | Absent. Settings names are local only | Signed launch, sessions, bot entry, returning player and home | DM-008, 013, 018, 019 · Q01–02, Q29, Q40 |
| FR-02 Private rooms | Absent. A shared screen supports the right headcount | Verified membership, invites, ready, transfer, expiry, transactional caps and one start | DM-009, 010, 013, 015 · Q03–06, Q42 |
| FR-03 Board | Local. 20 spaces, shuffled seats, one d6, 12 rounds and early finish | Server rolls, phase deadlines, skip/timeout races and authoritative controls | DM-003, 010, 014, 015 · Q07, Q19–20, Q24–26 |
| FR-04 Economy | Local. Purchase/pass, rent, tax, upgrades, group bonus, mine income and insolvency | Atomic, audited effects, typed denials and verified edge cases | DM-004, 006, 010, 016 · Q08–13, Q16, Q18, Q39, Q43 |
| FR-05 Exchange | Local. Quote, buy/sell whole gold or silver units, one trade per turn | Validate server command, preview holdings and keep original management deadline | DM-005, 010, 016 · Q14–15, Q41 |
| FR-06 Events | Local. Eight cards, refill, grants, tax, floor and clamp | Private secure order, replayable outcomes and public-only history | DM-005, 010, 011, 016 · Q17, Q30, Q44 |
| FR-07 Resume | Local. One browser save, purchase dialog restored | Session renewal, monotonic snapshots, offline progression and safe retries | DM-011, 015, 019 · Q21–29, Q38 |
| FR-08 Results | Local. Ordered totals, elimination labels and restart | Immutable component scores, cancellation, safe sharing and one rematch room | DM-006, 017 · Q19–20, Q31 |
| FR-09 Persian UX | Local. Persian numerals, RTL, help, dialogs, keyboard tile events and reduced motion | Tutorial, disclosure, support, accessible controls, safe areas and device sign-off | DM-012–014, 016, 024 · Q32–33, Q65–68 |
| FR-10 Operations | Absent. Written runbooks and templates only | CI, staging, monitoring, privacy operations, analytics, backup, kill switch and release review | DM-001, 020–026 · Q34–37, Q45, Q54 |
| FR-11 Phone | Absent. Persian strings, illustration and API models exist | Require SMS possession before all game access, handle abuse, erasure and supplier failures | DM-031, 033, 034, 020 · Q46–56, Q58–64 |
| FR-12 Art | Local. Painted plate, miniatures, deed paintings, embedded fonts and SVG trim | Online onboarding/results, vector fallback, accessible seat mapping, budgets and rights | DM-032, 014, 017, 024 · Q57, Q65–68 |

The online target has **18 documented operations and zero server handlers in the tree**. No workspace manifests, package lock, TypeScript apps, migrations, Compose database, deployment definition or CI workflows were found. GitHub templates and the issue preview script do not provide CI. External environments and branch protections were not certified.

## Rule fidelity

Compared [rules prose](docs/02-game-rules.md), [values](content/ruleset.v1.json), [vectors](qa/vectors.json) and [local logic](src/rules.js).

- Setup and movement agree on 5,000 D, initial prices 250/50, increasing modulo 20 and a single 300 D crossing award. The two dice in the design reference are illustrative. No extra roll or market-tile discount is implemented.
- Twelve properties form four groups of three. Fees scale by level plus a floored 20% full-group bonus. Upgrades cost half the base price per level, capped at two. Only mines 1, 3 and 19 pay round income. The local code pays on wrap before final scoring and skips eliminated seats.
- Management allows one trade of 1–100 units and one upgrade in either order. Forced recovery sells silver, then gold, then ascending properties. Partial recovery credits only what was paid. Full payment at zero cash survives. Ranking uses current metal prices and full investment value. Ties on live worth and cash rely on stable sort preserving shuffled seat order.
- These calculations depend on mutable globals and duplicated literals. The save has no rules hash. Visible phases omit a clock and the terminal result is calculated on demand. Several invalid actions silently return. None supplies the online guarantees in docs 02, 04 and 05.

## Verification performed

| Check | Result and boundary |
|---|---|
| Python 3.12.14 · `python3 scripts/build.py` | Reproduced the tracked HTML byte for byte. It embeds the runtime script, images, fonts, license, rules and locale |
| Node 24.22.3 · `node qa/local.test.cjs` | Passed nine calculation fixtures, 600 seeded matches (200 per count), board markup, local callbacks and a saved turn. Uses VM stubs and immediate timers |
| OpenAPI 3.1 · openapi-spec-validator 0.9.0 | Structural validation passed for 18 paths and 24 schemas. All 27 error codes, 20 tile keys, eight event keys and four preset keys resolve in the 142-entry locale. No running API was available |
| Headless Chromium 156 over loopback HTTP, reduced motion | A controlled roll of one opened tile 1. Reload preserved PURCHASE. Buying, trading two gold using Persian input and upgrading left 3,300 D, two gold and level 1. End and reload preserved seat progression |
| Browser completion | At 390×844, fixed rolls of one and passing purchases reached round 12 and the result dialog with two, three and four seats. Controlled rolls tested navigation only |
| Planning helper | `python3 planning/create-issues.py --repo dan-nor98/daric-monopoly` previewed 34 rows. No issue import |

Browser, schema and asset checks were one-off audit probes outside the project. The committed automated suite remains the local Node harness. Direct file-URL launch was blocked by the audit browser policy. The playable checks used HTTP. No Telegram device, SMS, database, load, restore, production or human usability evidence was generated.

### Observed UX and recovery defects

Measured the bounding box of each painted SVG tile face with a fresh four-player game. A narrow box cannot contain a 44×44 target. Larger boxes alone do not prove adequate hit areas for polygons.

| CSS viewport | Faces below 44 px on either axis | Smallest dimension |
|---|---:|---:|
| 320×640 | 17 / 20 | 22.8 px |
| 360×800 | 15 / 20 | 25.7 px |
| 390×844 | 10 / 20 | 27.8 px |
| 430×932 | 6 / 20 | 30.6 px |
| 960×960 | 0 / 20 | 68.4 px |
| 1280×720 | 0 / 20 | 51.3 px |

- **Mobile accessibility, DM-014/024.** No document-width overflow in these views. The alternate action buttons were 46 px high but used 13 px text against the 14 px primary minimum. A 10-unit tile caption at 320 px on the 800-unit board scales to 4 CSS px. The alternate tile list helps inspection but does not satisfy Q65. Four starting pawns obscure nearby art. Tile accessible names omit owner and occupants, and the level badge relies on color to identify the owner.
- **Keyboard, DM-014.** At 360 px focus tile 1, press Enter, then Escape. Focus did not return to tile 1. Opening a deed redraws the entire SVG and removes the triggering node. Recheck both dismissal paths and visible focus after updates.
- **Local save, separate maintenance decision.** A syntactically valid but incomplete save (`{}`) under `daric-local-1` caused a rendering error and zero tiles after reload in an isolated profile. Missing storage and parse errors have fallbacks, invalid shapes do not. If maintaining the demo, validate saves and offer explicit recovery before replacing progress. Keep online state independent.
- **Product clarity, DM-013/016/017.** Local help omits the full virtual-value notice already in the locale. The deed lacks group context, history is plain text, and results omit score components. A local restart overwrites the single save.

## Asset and delivery inventory

All 86 distinct file references in [the manifest](assets/manifest.json) resolve. All 56 WebP/PNG files decoded, both fonts parsed and all 35 SVGs including the historical sheet parsed. Visual inspection covered miniatures, paintings, vector equivalents, original sheets and references. No required mapped illustration file was missing.

| Set | Audit measurement | Consequence |
|---|---:|---|
| 20 scenes + four portraits + garden in `assets/paint` | 1,579,976 bytes | Fits the historical 2 MiB painted target |
| Active unique WebP set, plate + 24 minis + 24 paintings | 2,282,204 bytes | 185,052 bytes above 2 MiB **if** applied to the full palace set. Coin reuses painting 07. Clarify budget scope |
| 34 files under `assets/svg` | 237,693 bytes raw | Within 240 KiB excluding preview. Checked applicable per-file sizes, viewBoxes, local references and IDs. CI allowlist and cycle rejection still needed |
| Noto Sans Arabic Bold + Naskh Bold | 110,740 + 87,407 bytes individually gzip-compressed | Sans alone exceeds a 100 KiB interpretation of the font target. Preserve OFL notices and test glyphs and shaping if subsetting |
| Portable HTML | 3,725,090 bytes raw, 2,625,953 gzip | Inline script including data is 1,761,941 gzip. Source JS alone is 7,530 gzip concatenated. Measure production JS separately against 200 KB |

Gzip figures use Python gzip level 9. Transfer time remains unmeasured. The build uses the plate, tilework, coin, minis and paintings. It includes portrait paintings 20–23 even though the seat UI uses minis. The garden, phone, trophy and earlier fallback artwork exist but lack the required online screen integration. Missing release evidence includes approved commercial name and art provenance clearance, final Persian support/privacy content, real-device screenshots and measured production bundles. The font license does not establish rights for the AI-adapted imagery.

## Missing tests and product evidence

| Layer | What must be proved beyond the current suite | Owner issues |
|---|---|---|
| Engine | Explicit pass/denial paths, lower and upper clamps for both metals, deck exhaustion, exact deadlines, final and skipped-seat income, elimination timing, tied ranks, invalid command immutability and replay under old rules. Check invariants per transition and measure branch coverage | DM-002–006, 022 |
| Persistence and API | Real PostgreSQL lock races, simultaneous caps/start/rematch, lost responses, rollback after ledger write, worker restart, public schemas, authorized history, ETags, account erasure and reconciliation | DM-007–011, 015, 017, 020 |
| Identity and abuse | Telegram signature and time boundaries, sanitized names, webhook deduplication, verification gate on every route, OTP races and quotas, vendor crash/timeout, expiry, rotation and redaction | DM-008, 018, 020, 031, 033, 034 |
| Client and art | Browser and real Telegram flows, slow/lost replies, keyboard restoration, non-color ownership, safe areas, font and fallback failures, AA contrast, reduced motion and semantic RTL checks | DM-012–014, 016–019, 024, 032–033 |
| Release | CI, synthetic KPI fixtures, three-policy simulation, capacity, recovery drills, device matrix and human pilot evidence. The 68 scenario descriptions do not execute themselves | DM-001, 020–026, 034 |

**Product risk.** The one-minute start hypothesis includes onboarding friction. Measure verified returners and new OTP users separately, including invite-to-join abandonment. Four players completing all 48 turns have an average budget of 31.25 seconds per turn to finish in 25 minutes. Waiting out ROLL and MANAGE alone for all 48 takes 40 minutes, before purchase windows or worker lag. Segment by player count, disconnects and automatic turns before proposing changes. There is no pilot evidence for activation, retention, balance or session length yet.

Public matchmaking, rankings, auctions, negotiated trades, optional reminders, brand links and extra themes are post-pilot considerations. Payments, redeemable assets, real prices, KYC, AI opponents, promotional messaging and contact collection are outside P0. Their absence is consistent with the brief.

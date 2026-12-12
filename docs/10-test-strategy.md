# QA strategy

Test pyramid: engine pure unit/property tests (highest coverage); API contract + real PostgreSQL integration tests (locks, transaction, auth); browser component and E2E; manual Telegram devices. Do not mock DB concurrency with in-memory DB. Seeded RNG for tests only; freeze injected time. Use deterministic vectors in qa/vectors.json and scenarios in qa/scenarios.md. Every FR maps to at least one automated scenario; branch protection enforces CI. Target engine branch coverage >=90%, all critical transitions covered regardless of number. Fuzz random legal command sequences with invariant checks after each transition and terminal result. Replay committed events/draw inputs against initial rules and compare state; no hidden deck leakage.

| Layer | Critical coverage |
|---|---|
| Unit | crossing, buy/pass, fee, synergy, upgrades, market rounding/clamp, mandatory liquidation, elimination, round income, scoring, timeout |
| Integration | Telegram signature/auth_date, scoped membership, idempotency mismatch, duplicate/race, rollback fault injection, worker concurrency, lobby limits, version conflicts, retention |
| Contract | valid response schemas, error mapping, no private fields, ETag/304, locale keys |
| E2E | create/join/ready/start, all phases, trade/upgrade, reconnect, finish/rematch, RTL mobile, accessible controls |
| Performance | 500 polling clients, 100 matches, timeout bursts, bounded DB pool, memory and bandwidth |
| Security | input fuzz, malicious name, invite guessing, cross-room ID, invalid token, webhook spoof, secrets scan |

Release severity: P0 critical integrity/auth/security/blocked game; P1 major gameplay/UI flow or accessibility failure; P2 cosmetic/minor. No P0/P1 game blockers, no high/critical security bugs. A defect report includes ruleset, version, actor/seat, command ID, sanitized event seq, expected/actual, reproduction and environment. Production logs never attached unredacted. For QA, mock Telegram bridge only outside production and test actual webview before release.

Additional P0 coverage Q46–Q57 and Q58–Q64: mandatory phone entry, normalization, OTP correct/wrong/expired, replay and races, throttling, provider failures, test-only adapter guard, private data/erasure and SVG safety. Use synthetic numbers and captured fake SMS in local/test only; real provider acceptance in staging before launch.

Visual QA for Q65–Q68 compares the mobile 320/360/390/430 CSS px and wide desktop layouts. Verify tile labels and deed content, 44 px hit targets, contrast and focus, portrait/pawn pairing, stacked pawns, safe-area clearance and reduced motion. Run both portrait orientation device checks and wide layout review before visual approval.

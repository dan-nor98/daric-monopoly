# Decision log / ADRs

| ID | Decision | Rationale / revisit |
|---|---|---|
| ADR-01 | Persian-first Telegram Mini App, public name بازار داریک pending clearance | Distinct original identity; no copy of commercial trade dress |
| ADR-02 | 2–4 private players, 20 tiles, one die, 12 rounds | Lean bounded sessions; tune after pilot |
| ADR-03 | No auctions/player trades/public matchmaking P0 | Avoid collusion and complex multi-party states; separate P1 design |
| ADR-04 | Pure TS engine and modular monolith | One codebase/team; portable deterministic engine |
| ADR-05 | PostgreSQL snapshot + append audit/ledger; row lock | Strong consistency, no event-sourcing framework |
| ADR-06 | Polling before real-time infrastructure | Simple Telegram connectivity; revisit after load results |
| ADR-07 | Isolated virtual economy, no real prices/payments | Brand education without financial exposure |
| ADR-08 | Fixed timeouts, automated play, no bots | Reliable completion and reconnect without AI complexity |
| ADR-09 | Original Persian palace miniature visual language | Teal enamel, parchment, gold ornament and an illustrated courtyard. Preserve legible RTL text and the indexed ring |
| ADR-10 | English technical docs; Persian user-facing content | Agent compatibility; mandatory localization |

Open release gates: final commercial name and rights; exact hosting provider/region and target connectivity; support contact/privacy/legal terms; actual team capacity and cost; rules balance and session duration; exact dependency versions and migration tool chosen at bootstrap. No assumptions about existing Daric design assets or API access. All changes to rules require new version, migration/replay test, PR rationale and owner approval.

| ADR-11 | Mandatory verified mobile before first game; Telegram remains identity | Manual number + SMS OTP; adapter injected; vendor pending; no promotional workflows |
| ADR-12 | Painted WebP scenes and portraits with local SVG ornament and fallback graphics | Small static vector footprint; RTL text remains DOM; rights and mobile review |

# Acceptance scenarios (Given / When / Then)

All gameplay scenarios use OTP-verified player fixtures unless explicitly testing onboarding.

| ID | Given | When | Then |
|---|---|---|---|
| Q01 | Valid signed Telegram data, recent auth_date | Authenticate twice | Same player, new valid sessions; no duplicate identity |
| Q02 | Tampered hash, duplicate key, expired data or future date | Authenticate | 401, no player/session creation |
| Q03 | 4 players, capacity 4, valid invite | Concurrent fifth join | Rejected ROOM_FULL; membership count unchanged |
| Q04 | Lobby not all ready; requester not owner | Start | NOT_READY or FORBIDDEN; no match |
| Q05 | All ready and owner | Two start calls race | One match and one allocation per player; retry returns receipt or stale conflict |
| Q06 | Owner leaves lobby | Leave | Earliest joined member owns room; last departure cancels |
| Q07 | Position 18, roll 2 | Roll | Position 0 and exactly +300 cash |
| Q08 | Affordable unowned tile 1 | Roll lands, buy | 800 debit, property owner, level 0, MANAGE |
| Q09 | Unaffordable unowned property | Land | Auto-pass, no debit, MANAGE |
| Q10 | Opponent level 2 tile 1, owns mining category | Land | 360 due; owner credited recovered amount only |
| Q11 | Cash 100, silver 6 at 50, debt 300 | Resolve fee | Sell 5 silver at 40, pay 300, remain live |
| Q12 | Cash 100, tile 1 lvl 0, debt 550 | Resolve tax/fee fixture | Sell property for 480; pay 550; cash 30; unowned lvl 0 |
| Q13 | Cash 100, silver 1, no other assets, debt 300 | Resolve obligation | Pay 140, eliminate, remaining due discarded |
| Q14 | MANAGE, cash 1000, price 250 | Buy 3 gold then try buy again | Cash 250, gold +3, second ACTION_USED |
| Q15 | Trade 0 units / float / insufficient cash | Submit | Rejection, no state or used action change |
| Q16 | Own level 0 tile 1, cash 1000 | Upgrade | Cash 600, level 1; second upgrade rejected |
| Q17 | Gold 250 | Draw gold +15% | Price 287; clamp min/max and no float |
| Q18 | Last live scheduled seat finishes round | Advance | Mine income once per owned mine, round increments |
| Q19 | Last seat in round 12 | Finish | Final round income included; immutable scoring; winner by ties |
| Q20 | 2 live players, first eliminated before round complete | Advance | One survivor wins; no premature round income |
| Q21 | Identical idempotency key and payload, lost response | Retry | Exact stored response; no second event/ledger |
| Q22 | Identical key with changed payload | Retry | 409 IDEMPOTENCY_CONFLICT |
| Q23 | Two different keys with same version | Concurrent commands | One commits; other stale or phase failure; no double debit |
| Q24 | Deadline reached exactly | Roll races worker | Manual rejected or predeadline commits; only one transition |
| Q25 | PURCHASE expired | Worker ticks | Auto-pass, new MANAGE deadline; no auto-buy |
| Q26 | Two workers select due match | Both process | One advances; version increments once |
| Q27 | DB fault after ledger write before commit | Buy | All state/events/ledger/receipt rolled back; retry succeeds once |
| Q28 | Nonmember with known match UUID | Read or command | 404; no private state |
| Q29 | Client disconnects for two turns | Reopen app | Latest authoritative snapshot, no stale animation |
| Q30 | Active match with deck | Read any public response | No future deck, Telegram ID, token or private RNG |
| Q31 | Finished match | Two concurrent rematch requests | One fresh lobby, no carried assets; others join explicitly |
| Q32 | Persian name containing markup/bidi controls | Join | Sanitized text, no execution; RTL intact |
| Q33 | At 360px and reduced motion | Play board | No horizontal overflow; logical movement unchanged; usable controls |
| Q34 | Ruleset v2 deployed during v1 match | Resume/finish v1 | Original rules hash/values used; unchanged results |
| Q35 | Active games, new matches disabled | Start new / play existing | New start blocked; existing actions allowed |
| Q36 | 500 concurrent simulated clients | Poll and mutate | Measure latency, error rate and worker lag against targets |
| Q37 | Account deletion verified | Revoke/erase | Session invalid, direct identity erased, audit retained anonymized |
| Q38 | Authenticated lobby GET with matching ETag | Poll | 304 and server-time header; no body |
| Q39 | Reconciliation over complete match | Sum ledger | Per-asset event totals zero, player balances match snapshot |
| Q40 | Forged webhook secret / repeated update ID | POST | Forged rejected; valid duplicate no second processing |
| Q41 | Market buy then upgrade within MANAGE | Complete both | Each allowed exactly once; deadline unchanged |
| Q42 | User belongs to 3 active matches | Start another lobby | LIMIT_REACHED; no partial match/allocation |
| Q43 | Active player loses last asset to fee, fully pays | Resolve | Remains active at zero cash; not eliminated |
| Q44 | All event cards consumed | Next draw | New full shuffled deck; cursor reset; private order hidden |
| Q45 | Approved backup restored | Verify and resume | Integrity reconciled, old rules available, deletion reapplied |
| Q46 | New signed-in player opens invite | Attempt room API before OTP | 403; preserve invite; enter after verification |
| Q47 | Returning verified player | Reopen app | COMPLETE; no new OTP |
| Q48 | Iranian phone in Persian digits / international format | Request | Normalize to same E.164; send one six-digit code |
| Q49 | Landline, invalid or foreign number | Request | 422 INVALID_PHONE; no SMS |
| Q50 | Duplicate requestId / concurrent request | Repeat | No duplicate delivery; conflicting payload 409 |
| Q51 | Incorrect OTP | Verify | 422; failed attempt committed |
| Q52 | Correct current OTP | Verify concurrently | One verified row and one consumption; retry COMPLETE |
| Q53 | Expired, superseded or failed code | Verify | Reject; no verified row |
| Q54 | Delete verified account; restore old backup | Erasure/restore | Remove phone, challenges and sessions; reapply tombstone |
| Q55 | Reload during OTP entry | GET onboarding | Restore current challenge and timer; preserve invite |
| Q56 | Inspect API, telemetry, receipts and logs | Synthetic phone/OTP | No raw secrets; only masked status; public game state unchanged |
| Q57 | SVG manifest and mobile UI | Validate/render | All assets resolve; painted scenes and safe local vector fallbacks; RTL layout works |
| Q58 | Resend within cooldown | Request | 429 with Retry-After; no send |
| Q59 | Repeated failures across resends and accounts | Verify/request | Actor/number quotas enforced atomically; resend cannot reset |
| Q60 | Provider rejects, times out or crashes after reservation | Request/cleanup | 503 or pending then failure; no automatic resend; no verification |
| Q61 | Other actor tries challenge ID | Verify | Reject; no state change or enumeration |
| Q62 | Production fake/missing provider | Start | Fail closed; test fake only in local/test |
| Q63 | Correct OTP then database fault | Verify/retry | No partial verification/consumption; valid retry succeeds if unexpired |
| Q64 | Real staging SMS adapter | Send and verify on device | Actual SMS arrival, Persian copy, expiry, cost and error controls verified |
## Palace visual checks

| ID | Context | Action | Expected |
|---|---|---|---|
| Q65 | Persian RTL board at 320, 360, 390, 430 and 960+ CSS px | Inspect the ring and follow its tile buttons in order | 20 indexed tiles in clockwise order, at least 44 px targets, readable full tile names in detail, no horizontal overflow or safe-area overlap |
| Q66 | PURCHASE following a server roll | Tap an unrelated tile, return to the landed tile | Only the landed eligible deed shows Buy/Pass. Show canonical price and base fee. Mobile sheet restores tile focus on dismissal |
| Q67 | Four visible player seats with stacked pawns | Check ownership and current turn using grayscale and assistive technology | Seats, pawns and ownership are distinguishable by marks and accessible names. Current turn and tile focus are visible |
| Q68 | Reduced motion, reconnect and Telegram light and dark palettes | Resume from phone verification and reopen the board | Resume invite intent, show localized state and final die face with no stale motion. Theme contrast holds in Telegram light and dark palettes |

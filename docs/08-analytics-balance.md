# Analytics and balancing

Use first-party structured server events; separate game audit from aggregate product analytics. Minimal properties: event name, timestamp, anonymous internal player ID, match/room ID where relevant, ruleset version, client platform bucket if available, request ID; no names, raw Telegram data, or invite tokens. Dedupe on event ID. Client-only UI events optional, never trusted for financial/game state.

| Event | Trigger |
|---|---|
| player_activated | First verified session |
| room_created / room_joined / room_started | Committed room operations |
| invite_shared | User tapped share (not delivery proof) |
| match_started / match_finished / match_cancelled | Committed status transition |
| turn_completed | End or elimination; auto/manual flag, duration |
| asset_purchased / asset_upgraded / metal_traded | Accepted command |
| player_eliminated | Engine event |
| rematch_created | Committed rematch lobby |
| error_observed | API status/code; no body |

Metrics: activation = distinct room creators with at least one started owned room / distinct room creators in cohort within 24h; completion = finished / started (cohort observed at least 24h; cancelled remain denominator, separately reported); duration = finishedAt-startedAt; D7 = first-session cohort returning on day 7 UTC / cohort size (exclude cohorts without full window); rematch = finished matches with rematch created within 24h / finished matches with full window. Share-to-join conversion measured only by successful joins to shared rooms, not individual delivery. Track auto-turn %, disconnect recoveries, player count, balance concentration, crashes. Weekly pilot report grouped by ruleset, player count, no small-group personal identification.

## Balance methodology
Implement headless simulation with seeded test-only RNG and 3 policies (always buy, reserve cash, diversified) across 2/3/4 players, >=10k games per configuration. Randomize policy seat; report winner share by seat/policy, median turns/duration proxy, elimination %, purchases, unused cash, property synergy and gold/silver returns. Initial investigation flags: first-seat win rate > expected +10 percentage points, >30% games eliminated before round 6, one policy wins >70%, median <3 properties purchased per 4-player match. These are hypotheses; inspect causes, not automatic changes. Pilot humans separately. Ruleset changes versioned; never rebalance active matches. Test-only RNG must never be selectable in production.

Phone verification funnel: onboarding_viewed, otp_requested, otp_send_accepted, otp_send_failed, phone_verified; use internal actor ID and reason code only. Report verification completion / first verified Telegram sessions, delivery acceptance, abandonment, and throttling. `player_activated` remains first verified Telegram session. No phone, fingerprint or OTP in telemetry.

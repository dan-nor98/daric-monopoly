# Data model and ERD

All UUIDs server generated, UTC timestamptz, Telegram user ID stored bigint and serialized as string if ever needed internally (never included in public view). Enum/check constraints for phases and nonnegative balances inside engine; JSON snapshot validated before commit. Migration tool chosen at bootstrap (SQL-first). Schema names illustrative but constraints mandatory.

```mermaid
erDiagram
  PLAYER ||--o{ SESSION : authenticates
  PLAYER ||--o| PLAYER_PHONE : verifies
  PLAYER ||--o{ OTP_CHALLENGE : requests
  PLAYER ||--o{ ROOM_MEMBER : joins
  ROOM ||--o{ ROOM_MEMBER : contains
  ROOM ||--o| MATCH : starts
  MATCH ||--o{ MATCH_MEMBER : has
  PLAYER ||--o{ MATCH_MEMBER : plays
  MATCH ||--o{ GAME_EVENT : emits
  MATCH ||--o{ LEDGER_ENTRY : records
  MATCH ||--o| RESULT : finishes
  PLAYER ||--o{ COMMAND_RECEIPT : requests
```

| Table | Columns (minimum) | Constraints/indexes |
|---|---|---|
| player | id, telegram_id, display_name, created_at, last_seen_at, deleted_at | unique telegram_id (nullable after erasure); name length 1–40 |
| session | id, player_id, token_hash, expires_at, revoked_at, created_at | unique token_hash; index player_id, expires_at |
| room | id, owner_id, status LOBBY/STARTED/CANCELLED, capacity, invite_hash, version, created_at, expires_at, match_id nullable | unique invite_hash, version>=0, capacity 2–4; due expiry index |
| room_member | room_id, player_id, ready, joined_at | PK room_id/player_id, index player_id |
| match | id, room_id, ruleset_version, ruleset_hash, status ACTIVE/FINISHED/CANCELLED, version, phase, deadline_at, state_json, created_at, updated_at, finished_at | unique room_id; partial index deadline_at where ACTIVE; version>=0; terminal deadline null |
| match_member | match_id, player_id, seat, display_name_at_start | PK match_id/player_id, unique match_id/seat, index player_id |
| game_event | match_id, seq, command_version, type, actor_id nullable, payload_json, visibility PUBLIC/PRIVATE, created_at | PK match_id/seq; append-only |
| ledger_entry | match_id, event_seq, line_no, account (player UUID or BANK), asset D/GOLD/SILVER, delta bigint | PK match_id/event_seq/line_no; FK event; append-only; sum delta=0 per event+asset |
| command_receipt | actor_key (player UUID or SYSTEM), scope_key (room/match/player), idempotency_key, request_hash, http_status, response_json, created_at, expires_at | unique actor_key/scope_key/idempotency_key; expiry index |
| result | match_id, winner_id nullable, reason, standings_json, finished_at | PK match_id; immutable |
| webhook_update | update_id bigint, received_at | PK update_id; TTL cleanup |
| app_config | key, value_json, updated_at | PK key; audited config change |

## Snapshot shape
```
{round, currentSeat, phase, deadline, goldPrice, silverPrice,
 players:[{playerId, seat, position, cash, gold, silver, eliminatedAtSeq}],
 properties:[{tileIndex, ownerId|null, level}],
 turn:{traded, upgraded, offeredTile|null, lastRoll|null},
 deck:{orderedCardIds, cursor}, nextEventSeq, status, reason|null}
```
Canonical rules JSON lives in immutable packaged content by version/hash; deploy old rulesets alongside active matches. Public view strips deck, token hashes and private event payloads. Player display names frozen at match start; rename has no effect on existing match. Match members retained for authorization even if eliminated.

## Integrity
- One active turn, valid seat and phase/deadline, unique tile ownership, levels 0–2, owner must be live, all player money/metals >=0, positions 0–19. No inactive seat can act. Terminal result only once.
- Ledger balances every event by asset using BANK counterparty, including starting allocations, trade exchanges (two assets), income, fees and forced sale. Bank is unconstrained source/sink; never exposed as player. Ownership transitions stored in events/state, not ledger. Recompute player inventory from ledger starting at zero; compare to snapshot in reconciliation job/tests. One version may emit multiple sequential events.
- Accepted commands + events + snapshot + ledger + receipt + terminal result commit together. For room start write match and starting ledger in same transaction as status change. DB locks serialize room start and match mutation; active-match limit query under sorted player locks.
- Keep receipts at least 7 days and until match terminal+7d for active commands, so uncertain retries remain safe. Room creation receipts 24h minimum, exact retry guarantee 24h; lobby/match commands 7d minimum. Expired receipts no longer guarantee same response; stale version rejects old active actions.

## Retention proposal
Sessions 7d absolute, revoke on deletion. Raw signed initData never stored. Match/ledger/events/results 90d after completion; lobby records 30d after close; receipt cleanup above; webhook IDs 7d; analytics aggregated 12 months. Deletion anonymizes player identifiers/names in user-facing history and retained audit snapshots, revokes sessions, cancels owned empty lobby or removes membership/transfers ownership, finishes active match by existing timeout mechanism under anonymized display name; remove direct Telegram identity. Preserve internal UUID for integrity until retention expiry. Retention and deletion process require legal approval and operational testing. Backups expire within 30d; document delayed erasure and reapply tombstones on restore.

Invite storage refinement: room includes `invite_ciphertext` (authenticated encryption with deployment-managed key) and `invite_hash` (SHA-256 lookup). Authorized room members may retrieve decrypted code while lobby; after start/cancel return null, except rematch response returns code of the new lobby to original match members. Never expose code to unrelated users. Room also has nullable `original_match_id` unique for rematch. For simplicity a single rematch room per original match; subsequent rematches originate from the next completed match. Player row acts as limit lock. Cancelled lobby leave response is returned to the departing actor as the committed receipt, but subsequent reads require membership.

## Phone and OTP additions
| Table | Columns (minimum) | Constraints/indexes |
|---|---|---|
| player_phone | player_id, phone_ciphertext, nonce, key_version, verified_at | PK/FK player_id; encrypted verified E.164 only; no uniqueness on phone |
| otp_challenge | id, player_id, request_id, request_mac, phone_ciphertext nullable, nonce nullable, key_version nullable, phone_fingerprint nullable, code_mac nullable, mac_key_version nullable, state, created_at, expires_at, resend_at, failed_attempts | unique player_id/request_id; partial unique player_id for PENDING_SEND/SENT; states PENDING_SEND/SENT/FAILED/EXPIRED/SUPERSEDED/CONSUMED; expires index |
| otp_rate_event | id, subject_type, subject_key, kind, occurred_at | index subject_type/subject_key/kind/occurred_at; TTL 24h; actor UUID or keyed number/IP fingerprint; no plaintext phone |
| otp_rate_lock | subject_type, subject_key, touched_at | composite PK; serialize counter check and reservation; expire after relevant rate windows |

Phone row existence is source of truth for COMPLETE. Persist verification and challenge consumption in same transaction under player lock. Lock all applicable rate subjects in stable sorted order; count failed attempts even across resends. Remove pending secrets at terminal state; keep only minimal idempotency metadata for 24h. Delete private data on account erasure and reapply tombstones on restore. See doc 12 for encryption and lifecycle. No room/match locks or real financial ledger involvement.

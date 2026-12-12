# BSD / PRD — بازار داریک

## Problem and hypothesis
Daric needs a social, low-friction way to introduce resource management and asset allocation without requiring a Daric trading account or exposing real funds. A private game shared in Telegram groups may drive organic discovery and brand familiarity better than a trading tutorial alone. This is a hypothesis, not measured evidence.

## Product promise
«با دوستانت بازار بساز، دارایی بخر و ثروتمندترین بازرگان بازی شو.» Players navigate a Persian-inspired board, acquire businesses, collect fees, upgrade production, and choose between cash and virtual metals. Highest net worth after a fixed game wins.

## Users and jobs
- Casual Telegram users: start a match with friends in under a minute, understand turns without financial expertise.
- Strategy players: optimize cash, businesses, synergies and market events.
- Daric product team: measure repeat social play and voluntary brand discovery without compromising trading infrastructure.

## MVP (P0)
| ID | Requirement | Acceptance |
|---|---|---|
| FR-01 | Telegram sign-in | Verified identity; phone-first onboarding per FR-11; returning player resumes |
| FR-02 | Private room, 2–4 people | Create, share invite, join, ready, leave; owner starts when all ready |
| FR-03 | Board game | 20 tiles, one d6, 12 rounds, turn timer, original businesses |
| FR-04 | Economy | Buy or pass; fee collection; mine income; upgrades; forced sale; insolvency |
| FR-05 | Metal exchange | One market action per turn; gold/silver whole units; fixed in-game prices affected by cards |
| FR-06 | Event deck | Server-generated draws; deterministic replay; global market changes and cash events |
| FR-07 | Resume | Reload or reconnect returns authoritative state; expired turns resolve automatically |
| FR-08 | Results | Net worth, ranks, breakdown, shareable summary and rematch |
| FR-09 | Persian experience | RTL, compact tutorial, readable interface, Persian palace miniature theme with light reading surfaces |
| FR-10 | Ops | Staging/prod, feature kill switch for new matches, metrics, privacy support |
| FR-11 | Phone-first onboarding | Required Iranian mobile entry and successful SMS OTP before play; encrypted verified number; provider supplied later |
| FR-12 | Persian illustrations | Local paintings and vector assets for all tiles, court portraits, tokens, palace garden, onboarding and results; asset manifest and mobile QA |

## P1 after pilot
Optional bot turn notifications (consent), public matchmaking, auctions, negotiated player-to-player trades, seasonal rankings, optional Daric brand link, additional themes. Separate rule versions and product approval. Auctions and direct player trading are explicitly excluded from P0 to reduce synchronization and collusion complexity.

## Non-goals
Real Toman, real metals, buy-ins, cash prizes, redeemable coins, account linking, live pricing, gambling, monetization, ads, NFTs, chat, KYC, real payment/OMS integration, 3D rendering, AI opponents, public profiles. All actions free; match money resets each match. No external monetary value or transferable entitlement.

## Success measures (pilot hypotheses)
Activation: >=70% of users who create a room start a match. Match completion >=75% of started matches; median completion <=25 min; D7 returning players >=20% of activated cohort; >=30% of completed matches lead to a rematch within 24h. Validate after >=100 started matches, label low sample size, segment disconnects. See analytics document for denominators.

## Launch criteria
P0 acceptance tests pass, legal/brand review complete, Iranian Telegram connectivity tested with consenting pilot users, no open critical/high security bugs, restore drill, mobile RTL/device checks, operational owner named. Product owner approves rule balance and content. No unlicensed names or artwork.

Measure phone verification completion and onboarding abandonment without phone/OTP in analytics. See docs/12-phone-verification.md and docs/13-svg-art-direction.md.

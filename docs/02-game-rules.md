# Game design document (GDD) — rules v1

Authoritative P0 behavior. All numbers are proposed balance values; machine-readable values are in `../content/ruleset.v1.json`. Every match pins a ruleset version and immutable ruleset hash.

## Setup
- 2–4 human players, private room, 12 rounds maximum. Round = one scheduled turn per seat, including eliminated seats (skipped immediately). One active seat at a time; order is server shuffled uniformly at start and fixed. Each starts at tile 0 with 5,000 virtual Darics (D), no metals/assets. Gold price 250 D/unit, silver 50 D/unit. Units are fictitious, not grams or Toman.
- 20-tile ring indexed 0–19; movement increases index modulo 20. One fair six-sided die per turn, no extra rolls. No choice of destination. On crossing index 0 (including landing there), receive 300 D once; tile 0 has no additional effect.
- Room owner starts when all players are ready; initial owner ready=false, joiners ready=false. Owner cannot kick once active; lobby kick is not in MVP. Lobby expiry: 24h from creation. Owner leaving lobby transfers to earliest remaining joiner; empty room closes. Join allowed only with valid invite and lobby capacity. Multiple active matches allowed, max 3 active per account and 5 open rooms owned; start/create/join limits checked transactionally per player as applicable. A room cannot start twice.

## Turn state machine
At turn start set ROLL deadline now+30s. Roll accepted only by current live player before deadline. Server generates d6; move, grant crossing bonus, resolve landing. If unowned property and cash >= price -> PURCHASE (20s). Else landing resolution completes and moves to MANAGE (20s) unless eliminated. PURCHASE: buy at listed cost or pass; insufficient cash auto-pass. No auction in v1. After purchase/pass -> MANAGE. MANAGE: at most one optional trade and one optional upgrade (in either order, both within original 20s deadline), then end turn. End turn never requires both. Deadline is not extended by actions. Timeout ROLL auto-rolls and resolves landing, PURCHASE auto-passes, MANAGE auto-ends. A player cannot roll manually twice or act in another seat's turn.

```mermaid
stateDiagram-v2
  [*] --> LOBBY
  LOBBY --> ROLL: start
  LOBBY --> CANCELLED: empty/expiry
  ROLL --> PURCHASE: affordable unowned asset
  ROLL --> MANAGE: resolved landing
  ROLL --> ADVANCE: eliminated
  PURCHASE --> MANAGE: buy/pass/timeout
  MANAGE --> MANAGE: trade or upgrade
  MANAGE --> ADVANCE: end/timeout
  ADVANCE --> ROLL: next live seat
  ADVANCE --> FINISHED: last survivor or round 12 complete
```

ADVANCE is internal, not persisted as a client-visible phase. ROLL/PURCHASE/MANAGE are the only active phases. Every transition plus all monetary effects is atomic; a deadline equal to server now is expired. Timeout transitions share the same engine as manual actions.

## Tile effects
- START/REST: no effect other than crossing bonus above.
- PROPERTY: if unowned, purchase offer as above; own property, no fee; opponent-owned, immediately pay current level fee to owner. If unable, forced sale procedure below.
- TAX: pay fixed listed amount to bank via same obligation procedure.
- MARKET: no special effect in v1; optional market action available in every MANAGE, no tile discount.
- EVENT: draw next server-shuffled card from the deck; apply instantly. No targeting choices. If deck empty reshuffle full deck with server RNG, persist new ordered deck. Never expose future deck order. The cards are public after resolution.

## Properties and upgrade
Prices, base fees, categories and income defined per tile. Level 0 is base, level 1/2 upgrade cost = floor(base price * 50/100) each. Fee = base fee * (level+1), plus floor(that fee * 20/100) if the owner holds all properties of that category (four categories of three each). Combo bonus affects fees only, not mine production. A property owned by bank/unowned cannot be upgraded. One upgrade per turn; requires cash, cannot exceed level 2. Mine production only (gold/silver mine tiles) is base income * (level+1) virtual D paid by bank at end of every completed round to current live owners, including the final round. No other periodic property income. No mortgages, loans or voluntary property sales in P0.

## Exchange and rounding
One TRADE_METAL per turn in MANAGE. Side BUY or SELL, metal GOLD/SILVER, positive integer units 1–100. Buy cost = units*price; sell proceeds = units*price. No fee in P0. Reject insufficient cash/metal, do not consume action. Prices persist across turns within match; all players share them. No direct transfers. All money and inventory use exact integers, percent changes use floor, gold price clamped 100–600 D, silver 20–150 D. Market cards affect one metal, no real data.

## Mandatory obligation and insolvency
1. Determine amount due. Use available cash; if cash insufficient, sell enough whole silver units at floor(price*80/100) each, then gold at same discount (ceil(shortfall/unit proceeds), capped by inventory).
2. If still insufficient, liquidate properties in ascending tile index at floor((base price + level * upgrade cost)*60/100); property becomes unowned, level resets to 0; recompute synergies. Continue until enough or no assets.
3. Transfer min(cash, due) to creditor (bank or live property owner). If unpaid remainder exists, mark player eliminated, cash/metal/property zero after liquidation, no debt carried; creditor gets only recovered amount. If cash suffices, remain live even at zero cash. All cash/metal/ownership deltas audited.
4. If eliminated, advance immediately. If only one live seat remains, finish immediately; no end-of-round income unless the round was completed by that action (last scheduled live/skip seat reached). If zero live (not reachable under serialized rules with >=2 at start), finish with no winner and integrity alert.

## Market events
Deck of eight cards (one copy each): gold +/-15%, silver +/-15%, bank grants 250 D, bank tax 200 D, bank grants 150 D, no effect. Cards with price effects calculate floor(old * (100+delta)/100) then clamp. Tax can eliminate. Deck order is privately persisted and auditable, not client generated.

## Scoring and finish
At completion of last scheduled seat each round pay mine income to live owners in ascending tile order. If 12th round complete finish. Otherwise round +=1 and advance to first live seat. If only one live remains finish immediately as described. Net worth = cash + gold units*current gold price + silver units*current silver price + sum(base price + level*upgrade cost of owned properties). Rank live players by net worth desc, then cash desc, then seat asc. Eliminated players rank below all live players; later elimination first, tie by seat. Fixed seat tie break is transparent. Result stores immutable breakdown and winning player ID (or null on integrity failure). No user-declared result. Rematch creates a fresh lobby with fresh invite; no balances carried over.

## Disconnects and fairness
No pause, no forfeiture from disconnect, no active-match leave in P0. Users may close app; worker auto-plays roll/pass/end. Rejoin returns snapshot. Server authoritative clock, dice, event draws; CSPRNG uniform sampling. No client-generated seeds. Server stores draw outcomes, initial order and shuffled decks privately for replay. Future outcomes never included in public view. Match expires only via normal game progression; operational cancellation for irrecoverable outage records reason and no winner, excluded from completed stats. New games may be disabled without stopping active games.

## Examples
Gold mine price 800, fee 100. At level 2 fee 300, combo 60 -> 360. Upgrade cost 400 each; score value 1,600. Forced sale value 960. Gold price 250 with +15% becomes 287, not 288. Debt 300 with 100 cash and silver price 50, inventory >=5: sell 5 at 40, pay 300, remain live with cash 0.

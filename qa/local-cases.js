// This file runs in the local game's VM context through local.test.cjs.
assert.equal(fixtures.rulesetVersion, R.version);
assert.equal(($('#board').innerHTML.match(/data-id=/g) || []).length, 20);
for (const {id, input, expected} of fixtures.vectors) {
  start(names);
  const player = current();
  const creditor = game.players[1];
  const initial = creditor.cash;
  const tile = slots[input.tileIndex];
  const own = property => {
    game.land[property.tileIndex] = {id:player.id, level:property.level};
  };
  if (input.cash !== undefined) player.cash = input.cash;
  player.SILVER = input.silver ?? 0;
  player.GOLD = input.gold ?? 0;
  game.prices.GOLD = input.goldPrice ?? game.prices.GOLD;
  game.prices.SILVER = input.silverPrice ?? game.prices.SILVER;
  if (input.property) own(input.property);
  for (const property of input.properties ?? []) own(property);
  let result;
  switch (id) {
    case 'cross':
      player.pos = input.position;
      land(input.roll);
      result = {position:player.pos, cash:player.cash};
      break;
    case 'upgrade_combo': {
      own(input);
      const scoreValue = worth(player) - player.cash;
      player.cash = 0;
      pay(player, scoreValue, creditor);
      const forcedSaleValue = creditor.cash - initial;
      start(names);
      for (const other of slots.filter(t => t.category === tile.category)) {
        game.land[other.index] = {id:current().id, level:input.level};
      }
      result = {fee:fee(tile), upgradeCost:cost(tile), scoreValue, forcedSaleValue};
      break;
    }
    case 'price_floor':
    case 'price_clamp':
      game.prices[input.metal] = input.price;
      game.deck = [R.eventDeck.find(card => card.metal === input.metal && card.deltaPercent === input.deltaPercent)];
      draw(player);
      result = {price:game.prices[input.metal]};
      break;
    case 'silver_liquidation':
    case 'liquidate_property':
    case 'insolvency':
      pay(player, input.due, creditor);
      result = {cash:player.cash, paid:creditor.cash-initial, eliminated:Boolean(player.out)};
      if (input.property) result.propertyOwner = game.land[input.property.tileIndex];
      else result.silver = player.SILVER;
      break;
    case 'mine_income': {
      own(input);
      const cash = player.cash;
      game.turn = game.players.length-1;
      advance();
      result = {cashDelta:player.cash-cash};
      break;
    }
    case 'score':
      result = {netWorth:worth(player)};
      break;
    default: throw Error('Unhandled fixture ' + id);
  }
  assert.deepEqual(result, JSON.parse(JSON.stringify(expected)), id);
}
start(names);
land(1);
purchase(true);
upgrade(1);
assert.equal(current().cash, 3800);
assert.equal(fee(slots[1]), 200);
assert(trade('GOLD', 2));
assert(!trade('GOLD', 1));
advance();
land(1);
assert.equal(current().cash, 4800);
for (let test = 0; test < 600; test++) {
  start(names.slice(0, 2 + test % 3));
  let turns = 0;
  while (game.phase !== 'FINISHED') {
    assert(++turns <= 12 * game.players.length);
    assert(!current().out);
    land(1 + Math.floor(Math.random() * 6));
    if (game.phase === 'PURCHASE') purchase(Math.random() < 0.85);
    if (game.phase === 'MANAGE') {
      if (Math.random() < 0.5) trade('GOLD', Math.random() < 0.6 ? 1 : -1);
      const item = owned(current()).find(t => level(t.index) < 2);
      if (item && Math.random() < 0.5) upgrade(item.index);
      advance();
    }
    for (const participant of game.players) {
      assert(Number.isInteger(worth(participant)));
      assert(participant.cash >= 0 && participant.GOLD >= 0 && participant.SILVER >= 0);
      if (participant.out) assert.equal(worth(participant), 0);
    }
  }
  assert(game.round === 12 || game.players.filter(p => !p.out).length === 1);
  assert(!ranking()[0].out);
}
start(names);
render();
next();
if (game.phase === 'PURCHASE') decide(true);
next();
assert.equal(game.turn, 1);
assert.equal(JSON.parse(localStorage.getItem(storage)).turn, 1);
console.log(fixtures.vectors.length + ' numerical fixtures, 600 matches, local callbacks and save passed.');

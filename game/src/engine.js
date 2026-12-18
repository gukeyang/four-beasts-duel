// Duel engine: resonance chains, combo meter, counterable intent AI, boss
// phases with draft boons, status builds (burn/weaken/vulnerable/thorns/empower).
import { buildDeck, RESONANCE_NEXT, CARD_POOL, INTENT_COUNTER } from './cards.js';

export const DIFFICULTIES = {
  easy:   { label: 'Easy',   enemyHp: 62, enemyDmg: 1.0 },
  normal: { label: 'Normal', enemyHp: 82, enemyDmg: 1.3 },
  hard:   { label: 'Hard',   enemyHp: 104, enemyDmg: 1.55 },
};
export const BOONS = [
  { id:'vitality', name:'Vitality Boon', text:'+8 max HP, heal 8', glyph:'✚' },
  { id:'thorns',   name:'Thorn Mantle',  text:'Thorns +2 for the duel', glyph:'🌵' },
  { id:'energy',   name:'Qi Well',       text:'+1 max energy', glyph:'◆' },
  { id:'rare',     name:'Beast Gift',    text:'Add a rare card to hand + deck', glyph:'★' },
  { id:'empower',  name:'War Drum',      text:'Empower +6 now, draw 2', glyph:'⚔' },
  { id:'ward',     name:'Aegis Boon',    text:'Gain 12 shield, heal 4', glyph:'🛡' },
];

export function newGame(rng, difficulty = 'normal', pact = 'dragon') {
  const d = DIFFICULTIES[difficulty];
  const s = {
    rng, difficulty, pact, turn: 1, phase: 'title', log: [],
    player: { hp: 36, maxHp: 36, shield: pact === 'tortoise' ? 4 : 0, energy: 3, maxEnergy: 3,
      hand: [], deck: buildDeck(rng), discard: [], burn: 0, thorns: 0, empower: 0, attackedThisTurn: false },
    enemy:  { hp: d.enemyHp, maxHp: d.enemyHp, shield: 0, burn: 0, weaken: 0, vulnerable: 0, intent: null, enraged: false, phase: 1 },
    lastElement: null, combo: 0, bestCombo: 0, cardsPlayed: 0, resonance: 0, chain: 0,
    counters: 0, boonsTaken: [], pendingDraft: false, draftDone: { 2: false, 3: false },
  };
  drawCards(s, 5);
  rollIntent(s);
  return s;
}
export function drawCards(s, n) {
  for (let i = 0; i < n; i++) {
    if (!s.player.deck.length) { s.player.deck = s.player.discard; s.player.discard = [];
      for (let k = s.player.deck.length - 1; k > 0; k--) { const j = Math.floor(s.rng() * (k + 1)); [s.player.deck[k], s.player.deck[j]] = [s.player.deck[j], s.player.deck[k]]; } }
    if (s.player.deck.length && s.player.hand.length < 8) s.player.hand.push(s.player.deck.pop());
  }
}
function hurt(target, amount, pierce = false) {
  let left = amount;
  if (!pierce && target.shield > 0) { const absorbed = Math.min(target.shield, left); target.shield -= absorbed; left -= absorbed; }
  target.hp = Math.max(0, target.hp - left);
  return left;
}
// Boss phases: 1 Calm -> 2 Awakened (<=66%) -> 3 Desperate (<=33%).
// Crossing a phase offers a draft: choose 1 of 3 boons (deck-building decision).
function checkPhase(s, events) {
  const frac = s.enemy.hp / s.enemy.maxHp;
  const phase = frac <= 0.33 ? 3 : frac <= 0.66 ? 2 : 1;
  if (phase > s.enemy.phase && s.enemy.hp > 0) {
    s.enemy.phase = phase;
    events.push({ type: 'phaseChange', phase });
    if (!s.draftDone[phase]) { s.pendingDraft = true; }
  }
}
export function draftChoices(s) {
  const pool = [...BOONS], picks = [];
  while (picks.length < 3) picks.push(pool.splice(Math.floor(s.rng() * pool.length), 1)[0]);
  return picks;
}
export function applyBoon(s, boon) {
  const p = s.player;
  if (boon.id === 'vitality') { p.maxHp += 8; p.hp = Math.min(p.maxHp, p.hp + 8); }
  if (boon.id === 'thorns') p.thorns += 2;
  if (boon.id === 'energy') { p.maxEnergy = Math.min(6, p.maxEnergy + 1); p.energy += 1; }
  if (boon.id === 'ward') { p.shield += 12; p.hp = Math.min(p.maxHp, p.hp + 4); }
  if (boon.id === 'empower') { p.empower += 6; drawCards(s, 2); }
  if (boon.id === 'rare') {
    const rares = CARD_POOL.filter(c => c.rare);
    const gift = { ...rares[Math.floor(s.rng() * rares.length)] };
    if (p.hand.length < 8) p.hand.push(gift);
    p.deck.push({ ...gift });
  }
  s.boonsTaken.push(boon.name);
  s.draftDone[s.enemy.phase] = true;
  s.pendingDraft = false;
  return [{ type: 'boon', boon }];
}
// Counter-play: answering the telegraphed intent with its counter element
// (or a Counter Seal) halves attacks and cancels ward/mend outright.
function tryCounter(s, card, events) {
  const it = s.enemy.intent;
  if (!it || it.countered) return;
  if (card.counter || INTENT_COUNTER[it.kind] === card.el) {
    it.countered = true; s.counters++;
    if (it.kind === 'shield' || it.kind === 'heal') it.amount = 0;
    else it.amount = Math.max(1, Math.ceil(it.amount / 2));
    events.push({ type: 'countered', card });
  }
}
// Returns an events list the renderer turns into particles, floaters and sound.
export function playCard(s, index) {
  const card = s.player.hand[index];
  if (!card || card.cost > s.player.energy || s.phase !== 'battle' || s.pendingDraft) return null;
  s.player.hand.splice(index, 1);
  if (!card.exhaust) s.player.discard.push(card);
  s.player.energy -= card.cost; s.cardsPlayed++;
  const events = [{ type: 'play', card }];
  tryCounter(s, card, events);
  // Resonance chain: consecutive cycle steps escalate +3/+5/+7; a full
  // four-element cycle unleashes Harmony (bonus strike + heal).
  const resonant = s.lastElement && RESONANCE_NEXT[s.lastElement] === card.el;
  let chainBonus = 0;
  if (resonant) {
    s.chain++; s.resonance++;
    chainBonus = 2 + (s.chain - 1) * 2 + (s.pact === 'dragon' ? 1 : 0);
    events.push({ type: 'resonance', card, chain: s.chain, bonus: chainBonus });
    if (s.chain >= 4) {
      const dealt = hurt(s.enemy, 8, true);
      s.player.hp = Math.min(s.player.maxHp, s.player.hp + 4);
      events.push({ type: 'harmony', amount: dealt });
      s.chain = 0;
    }
  } else if (card.el !== 'spirit') s.chain = 0;
  s.lastElement = card.el === 'spirit' ? s.lastElement : card.el;
  s.combo++; s.bestCombo = Math.max(s.bestCombo, s.combo);
  let dmg = (card.dmg || 0) + (resonant && card.dmg ? chainBonus : 0);
  if (dmg && s.player.empower) { dmg += s.player.empower; events.push({ type: 'empowered', amount: s.player.empower }); s.player.empower = 0; }
  if (dmg && s.pact === 'tiger' && !s.player.attackedThisTurn) dmg += 3;
  if (dmg && card.bonusVsVuln && s.enemy.vulnerable > 0) dmg += card.bonusVsVuln;
  if (dmg && s.enemy.vulnerable > 0) dmg += 2;
  if (dmg) { s.player.attackedThisTurn = true; const dealt = hurt(s.enemy, dmg, card.pierce); events.push({ type: 'enemyHit', amount: dealt, big: dmg >= 9 }); }
  if (card.shield) { s.player.shield += card.shield + (resonant ? 2 : 0); events.push({ type: 'shield', amount: card.shield }); }
  if (card.heal) { s.player.hp = Math.min(s.player.maxHp, s.player.hp + card.heal); events.push({ type: 'heal', amount: card.heal }); }
  if (card.burn) { const b = card.burn + (s.pact === 'phoenix' ? 1 : 0); s.enemy.burn += b; events.push({ type: 'burn', amount: b }); }
  if (card.weaken) { s.enemy.weaken += card.weaken; events.push({ type: 'weaken', amount: card.weaken }); }
  if (card.vulnerable) { s.enemy.vulnerable += card.vulnerable; events.push({ type: 'vulnerable', amount: card.vulnerable }); }
  if (card.thorns) { s.player.thorns += card.thorns; events.push({ type: 'thorns', amount: card.thorns }); }
  if (card.empower) { s.player.empower += card.empower; events.push({ type: 'empower', amount: card.empower }); }
  if (card.selfBurn) s.player.burn += card.selfBurn;
  if (card.energy) s.player.energy += card.energy;
  if (card.draw) { drawCards(s, card.draw); events.push({ type: 'draw', amount: card.draw }); }
  if (s.combo % 3 === 0) { const dealt = hurt(s.enemy, 3, true); events.push({ type: 'comboStrike', amount: dealt }); }
  if (s.enemy.hp <= 0) s.phase = 'win'; else checkPhase(s, events);
  return events;
}
export function rollIntent(s) {
  const e = s.enemy, r = s.rng(), scale = DIFFICULTIES[s.difficulty].enemyDmg;
  const phase = e.phase;
  const enrage = phase === 3;
  if (phase >= 2 && r < 0.22) e.intent = { kind: 'double', amount: Math.round(7 * scale), label: 'Twin strikes — 2 hits' };
  else if (e.hp <= e.maxHp * 0.35 && r < 0.42) e.intent = { kind: 'heal', amount: 7, label: 'Mending itself +7' };
  else if (s.player.shield >= 8 && r < 0.6) e.intent = { kind: 'heavy', amount: Math.round(15 * scale), label: 'Heavy blow — pierces shield' };
  else if (r < 0.16) e.intent = { kind: 'shield', amount: 8, label: 'Raising a ward +8' };
  else if (r < (phase === 3 ? 0.38 : 0.28)) e.intent = { kind: 'curse', amount: Math.round(4 * scale), label: 'Curse: damage + burn' };
  else e.intent = { kind: 'attack', amount: Math.round((9 + Math.floor(s.rng() * 5) + (enrage ? 3 : 0)) * scale), label: enrage ? 'Enraged attack' : 'Attack' };
  e.enraged = enrage;
}
export function endTurn(s) {
  if (s.phase !== 'battle' || s.pendingDraft) return [];
  const events = [], e = s.enemy, p = s.player;
  if (e.burn > 0) { const dealt = hurt(e, e.burn, true); events.push({ type: 'burnTick', amount: dealt }); e.burn = Math.max(0, e.burn - 1); }
  if (e.hp <= 0) { s.phase = 'win'; return events; }
  checkPhase(s, events);
  const it = e.intent, weak = e.weaken; e.weaken = 0;
  const hits = it.kind === 'double' ? 2 : 1;
  if (['attack', 'heavy', 'curse', 'double'].includes(it.kind)) {
    for (let h = 0; h < hits; h++) {
      const amount = Math.max(1, it.amount - weak);
      const dealt = hurt(p, amount, it.kind === 'heavy');
      events.push({ type: 'playerHit', amount: dealt, big: it.kind === 'heavy' });
      if (p.thorns > 0 && e.hp > 0) { const ref = hurt(e, p.thorns, true); events.push({ type: 'thornsHit', amount: ref }); }
    }
    if (it.kind === 'curse' && !it.countered) p.burn += 2;
  } else if (it.kind === 'shield') { e.shield += it.amount; events.push({ type: 'enemyShield', amount: it.amount }); }
  else if (it.kind === 'heal') { e.hp = Math.min(e.maxHp, e.hp + it.amount); events.push({ type: 'enemyHeal', amount: it.amount }); }
  if (e.vulnerable > 0) e.vulnerable--;
  if (p.burn > 0) { const dealt = hurt(p, p.burn, true); events.push({ type: 'playerBurn', amount: dealt }); p.burn = Math.max(0, p.burn - 1); }
  if (e.hp <= 0) { s.phase = 'win'; return events; }
  if (p.hp <= 0) { s.phase = 'lose'; return events; }
  s.turn++; s.combo = 0; p.attackedThisTurn = false;
  p.maxEnergy = Math.min(6, Math.max(p.maxEnergy, 3 + Math.floor((s.turn - 1) / 3)));
  p.energy = p.maxEnergy; p.shield = Math.floor(p.shield / 2) + (s.pact === 'tortoise' ? 4 : 0);
  drawCards(s, 1); rollIntent(s);
  events.push({ type: 'newTurn', turn: s.turn });
  return events;
}
export function score(s) {
  return Math.max(0, s.player.hp * 25 + s.bestCombo * 40 + s.resonance * 60 +
    s.counters * 80 + s.boonsTaken.length * 50 + (s.phase === 'win' ? 1000 : 0) - s.turn * 15);
}

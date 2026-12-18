// Rendering: builds card DOM, bars, meters and overlays from engine state.
import { ELEMENTS, PACTS, INTENT_COUNTER } from './cards.js';
import { score } from './engine.js';
const $ = id => document.getElementById(id);

export function cardElement(card, keyHint) {
  const el = ELEMENTS[card.el];
  const node = document.createElement('article');
  node.className = 'card' + (card.rare ? ' rare' : '');
  node.style.setProperty('--color', el.color);
  node.style.setProperty('--deep', el.deep);
  const big = card.dmg ? '⚔' + card.dmg : card.shield ? '🛡' + card.shield : card.heal ? '✚' + card.heal : '★';
  node.innerHTML = `<div class="cost">${card.cost}</div>${keyHint ? `<div class="key">${keyHint}</div>` : ''}
    <div class="art"><img src="assets/${card.el}.jpg" alt="${el.beast}"><span>${el.glyph}</span></div>
    <div class="cname">${card.name}</div>
    <div class="celem">${el.shape} ${el.name.toUpperCase()}</div>
    <div class="ctext">${card.text}</div><div class="bigstat">${big}</div>`;
  node.title = `${card.name} — cost ${card.cost}. ${card.text}`;
  return node;
}
function statusPips(f) {
  const p = [];
  if (f.shield) p.push(`🛡${f.shield}`);
  if (f.burn) p.push(`🔥${f.burn}`);
  if (f.weaken) p.push(`💫−${f.weaken}`);
  if (f.vulnerable) p.push(`🎯Vuln ${f.vulnerable}`);
  if (f.thorns) p.push(`🌵Thorns ${f.thorns}`);
  if (f.empower) p.push(`⚔Empower +${f.empower}`);
  return p.join(' ');
}
export function phaseLabel(s) {
  return ['','Phase I · Calm','Phase II · Awakened','Phase III · Desperate'][s.enemy.phase];
}
export function render(s, onPlay) {
  const e = s.enemy, p = s.player;
  $('enemy-hp-fill').style.width = (e.hp / e.maxHp * 100) + '%';
  $('enemy-hp-text').textContent = `❤ ${e.hp} / ${e.maxHp}` + (e.shield ? `   🛡 ${e.shield}` : '');
  $('player-hp-fill').style.width = (p.hp / p.maxHp * 100) + '%';
  $('player-hp-text').textContent = `❤ ${p.hp} / ${p.maxHp}` + (p.shield ? `   🛡 ${p.shield}` : '');
  $('enemy-status').textContent = statusPips(e);
  $('player-status').textContent = statusPips(p);
  const icons = { attack: '⚔', heavy: '💥', shield: '🛡', heal: '✚', curse: '☠', double: '⚔⚔' };
  const counterEl = ELEMENTS[INTENT_COUNTER[e.intent.kind]];
  $('intent').innerHTML = `<small>${phaseLabel(s).toUpperCase()} · INTENT</small>${icons[e.intent.kind]} ${e.intent.label} <b>${e.intent.amount}</b>` +
    (e.intent.countered ? '<small class="countered">✓ COUNTERED</small>'
      : `<small class="counter-hint">Counter: play ${counterEl.shape} ${counterEl.name}</small>`);
  $('enemy-hand').innerHTML = Array.from({ length: 5 }, (_, i) =>
    `<div class="card-back" style="--tilt:${(i - 2) * 5}deg">獸</div>`).join('');
  $('energy-row').innerHTML = 'ENERGY ' + Array.from({ length: p.maxEnergy }, (_, i) =>
    `<span class="gem${i < p.energy ? '' : ' spent'}"></span>`).join('') + ` ${p.energy}/${p.maxEnergy}`;
  $('combo-meter').textContent = `⚡ COMBO ${s.combo} / 3 → bonus strike · ⛓ Chain ${s.chain}/4`;
  $('resonance-meter').textContent = s.lastElement
    ? `◈ RESONANCE: play ${ELEMENTS[{ wood:'fire',fire:'metal',metal:'water',water:'wood' }[s.lastElement]].name} next for +${2 + s.chain * 2 + (s.pact === 'dragon' ? 1 : 0)}`
    : '◈ RESONANCE: chain Wood→Fire→Metal→Water';
  $('deck-counts').textContent = `🂠 Deck ${p.deck.length} · Discard ${p.discard.length} · Turn ${s.turn} · ${PACTS[s.pact].name}`;
  const hand = $('hand'); hand.innerHTML = '';
  p.hand.forEach((card, i) => {
    const node = cardElement(card, i + 1);
    node.style.setProperty('--tilt', ((i - (p.hand.length - 1) / 2) * 3.2) + 'deg');
    node.style.animationDelay = (i * 0.05) + 's';
    if (card.cost > p.energy) node.classList.add('unplayable');
    node.addEventListener('click', () => onPlay(i));
    hand.appendChild(node);
  });
}
export function showBanner(text) {
  const b = $('banner'); b.textContent = text;
  b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
}
export function logLine(text) { $('log').textContent = text; }
export function showPlayed(card) {
  const slot = $('played-slot'); slot.innerHTML = '';
  const node = cardElement(card); node.classList.add('played-card');
  slot.appendChild(node);
}
export function showEnd(s) {
  const win = s.phase === 'win';
  $('end-screen').classList.remove('hidden');
  $('end-screen').classList.toggle('lose', !win);
  $('end-glyph').textContent = win ? '勝' : '敗';
  $('end-title').innerHTML = win ? 'VICTORY' : 'DEFEAT';
  $('end-sub').textContent = win
    ? 'The Qilin bows. The four beasts sing in harmony.'
    : 'The Qilin stands unbroken… this time. Chain the elements and strike again.';
  const best = Math.max(score(s), +(localStorage.getItem('fbd-best') || 0));
  try { localStorage.setItem('fbd-best', best); } catch {}
  $('end-stats').innerHTML = [
    [score(s), 'SCORE'], [s.turn, 'TURNS'], [s.bestCombo, 'BEST COMBO'],
    [s.resonance, 'RESONANCES'], [s.counters, 'COUNTERS'], [best, 'BEST SCORE'],
  ].map(([v, l]) => `<div class="stat-box"><b>${v}</b><span>${l}</span></div>`).join('');
}

export function showDraft(choices, onPick) {
  const box = $('draft-screen'); box.classList.remove('hidden');
  $('draft-choices').innerHTML = '';
  choices.forEach((boon, i) => {
    const b = document.createElement('button');
    b.className = 'boon-card';
    b.innerHTML = `<span class="boon-glyph">${boon.glyph}</span><b>${boon.name}</b><span>${boon.text}</span><small>Key ${i + 1}</small>`;
    b.addEventListener('click', () => { box.classList.add('hidden'); onPick(boon); });
    $('draft-choices').appendChild(b);
  });
}

// Boot + input: wires engine events to rendering, particles and sound.
// Screenshot states: ?shot=title|battle|win|lose&seed=N renders a fixed real game state.
import { ELEMENTS, mulberry32 } from './cards.js';
import { newGame, playCard, endTurn, draftChoices, applyBoon } from './engine.js';
import { render, showBanner, showPlayed, showEnd, logLine, showDraft } from './render.js';
import { burst, floater, centerOf } from './fx.js';
import { sfx, toggleMute } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = +(params.get('seed') || (Date.now() % 100000));
let difficulty = 'normal';
let pact = 'dragon';
let draftPicks = null;
let s = newGame(mulberry32(seed), difficulty, pact);
const $ = id => document.getElementById(id);

function applyEvents(events) {
  for (const ev of events || []) {
    const [ex, ey] = centerOf(document.querySelector('.enemy-portrait'));
    const [px, py] = centerOf(document.querySelector('.player-portrait'));
    if (ev.type === 'play') { showPlayed(ev.card); sfx.play(); logLine(`You play ${ev.card.name}.`); }
    if (ev.type === 'resonance') { showBanner(`◈ RESONANCE CHAIN ${ev.chain} · +${ev.bonus} ◈`); burst(innerWidth / 2, innerHeight / 2, ELEMENTS[ev.card.el].color, 60, 9); sfx.combo(); }
    if (ev.type === 'enemyHit') { floater('−' + ev.amount, ex - 30, ey - 70, '#ff8a70'); burst(ex, ey, '#ff5a3c', ev.big ? 70 : 40, ev.big ? 10 : 7); sfx.hit(ev.big);
      if (ev.big) { $('stage').classList.remove('shake'); void $('stage').offsetWidth; $('stage').classList.add('shake'); } }
    if (ev.type === 'comboStrike') { floater('COMBO −' + ev.amount, ex - 80, ey - 130, '#ffd34d'); burst(ex, ey, '#ffd34d', 55, 9); sfx.combo(); }
    if (ev.type === 'shield') { floater('🛡+' + ev.amount, px - 40, py - 80, '#3cc8ff'); sfx.shield(); }
    if (ev.type === 'heal') { floater('✚+' + ev.amount, px - 40, py - 80, '#2ee6a8'); burst(px, py, '#2ee6a8', 34, 5); sfx.heal(); }
    if (ev.type === 'burn') floater('🔥 burn ' + ev.amount, ex - 60, ey - 120, '#ffb03c');
    if (ev.type === 'weaken') floater('💫 weakened', ex - 70, ey - 120, '#c99aff');
    if (ev.type === 'draw') sfx.draw();
    if (ev.type === 'burnTick') { floater('🔥−' + ev.amount, ex - 30, ey - 70, '#ffb03c'); sfx.hit(false); }
    if (ev.type === 'playerHit') { floater('−' + ev.amount, px - 30, py - 90, '#ff5a3c'); burst(px, py, '#ff5a3c', 46, 8); sfx.hurt();
      $('stage').classList.remove('shake'); void $('stage').offsetWidth; $('stage').classList.add('shake'); }
    if (ev.type === 'playerBurn') floater('🔥−' + ev.amount, px - 30, py - 90, '#ffb03c');
    if (ev.type === 'enemyShield') floater('🛡+' + ev.amount, ex - 40, ey - 80, '#3cc8ff');
    if (ev.type === 'enemyHeal') floater('✚+' + ev.amount, ex - 40, ey - 80, '#2ee6a8');
    if (ev.type === 'countered') { showBanner('✓ INTENT COUNTERED'); floater('COUNTERED', ex - 90, ey - 150, '#2ee6a8'); sfx.combo(); logLine('You answer its intent — its move is blunted.'); }
    if (ev.type === 'harmony') { showBanner('◈ FOURFOLD HARMONY −8 ◈'); burst(ex, ey, '#ffd34d', 90, 11); sfx.combo(); }
    if (ev.type === 'phaseChange') { showBanner(ev.phase === 2 ? '⚠ PHASE II · AWAKENED' : '⚠ PHASE III · DESPERATE'); sfx.hurt(); logLine('The Qilin shifts phase — choose a boon.'); }
    if (ev.type === 'boon') { showBanner('★ ' + ev.boon.name.toUpperCase()); sfx.heal(); logLine('Boon taken: ' + ev.boon.name + '.'); }
    if (ev.type === 'vulnerable') floater('🎯 Vulnerable', ex - 80, ey - 120, '#ffd34d');
    if (ev.type === 'thorns') floater('🌵 Thorns +' + ev.amount, px - 60, py - 110, '#2ee6a8');
    if (ev.type === 'thornsHit') floater('🌵−' + ev.amount, ex - 30, ey - 100, '#2ee6a8');
    if (ev.type === 'empower') floater('⚔ Empower +' + ev.amount, px - 70, py - 110, '#ffb03c');
    if (ev.type === 'newTurn') { showBanner('TURN ' + ev.turn); logLine('Your move — chain the elements.'); }
  }
  render(s, onPlay);
  if (s.pendingDraft && s.phase === 'battle') {
    draftPicks = draftChoices(s);
    setTimeout(() => showDraft(draftPicks, boon => applyEvents(applyBoon(s, boon))), 700);
  }
  if (s.phase === 'win' || s.phase === 'lose') {
    setTimeout(() => { showEnd(s); s.phase === 'win' ? sfx.win() : sfx.lose();
      if (s.phase === 'win') for (let i = 0; i < 5; i++) setTimeout(() => burst(innerWidth * (0.2 + i * 0.15), innerHeight * 0.35, ['#ffd34d', '#2ee6a8', '#ff5a3c', '#3cc8ff', '#c99aff'][i], 70, 10), i * 160);
    }, 650);
  }
}
function onPlay(i) { const events = playCard(s, i); if (events) applyEvents(events); }
function start() {
  s = newGame(mulberry32(seed + Math.floor(Math.random() * 9999)), difficulty, pact);
  s.phase = 'battle';
  $('title-screen').classList.add('hidden');
  $('end-screen').classList.add('hidden');
  $('played-slot').innerHTML = '';
  showBanner('⚔ DUEL START ⚔'); logLine('The Qilin watches. Its intent is shown above — plan around it.');
  render(s, onPlay); sfx.click();
}
document.querySelectorAll('.difficulty-row button').forEach(btn => btn.addEventListener('click', () => {
  difficulty = btn.dataset.diff;
  document.querySelectorAll('.difficulty-row button').forEach(b => b.classList.toggle('chosen', b === btn));
  sfx.click();
}));
document.querySelectorAll('.pact-row button').forEach(btn => btn.addEventListener('click', () => {
  pact = btn.dataset.pact;
  document.querySelectorAll('.pact-row button').forEach(b => b.classList.toggle('chosen', b === btn));
  sfx.click();
}));
$('start-btn').addEventListener('click', start);
$('again-btn').addEventListener('click', start);
$('end-turn').addEventListener('click', () => { if (s.phase === 'battle') applyEvents(endTurn(s)); });
$('mute-btn').addEventListener('click', () => { $('mute-btn').textContent = toggleMute() ? '🔇' : '🔊'; });
addEventListener('keydown', e => {
  if (e.key === 'm' || e.key === 'M') $('mute-btn').click();
  if (s.phase === 'title' && (e.key === 'Enter' || e.key === ' ')) start();
  else if ((s.phase === 'win' || s.phase === 'lose') && e.key === 'Enter') start();
  else if (s.pendingDraft && draftPicks) {
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 3) document.querySelectorAll('.boon-card')[n - 1]?.click();
  }
  else if (s.phase === 'battle') {
    if (e.key === ' ') { e.preventDefault(); applyEvents(endTurn(s)); }
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 8) onPlay(n - 1);
  }
});

// Fixed screenshot states: real engine states, staged for the camera.
const shot = params.get('shot');
if (shot) document.body.classList.add('shot');
if (shot === 'battle' || shot === 'win' || shot === 'lose') {
  s = newGame(mulberry32(seed), 'normal'); s.phase = 'battle';
  $('title-screen').classList.add('hidden');
  if (shot === 'battle') {
    s.turn = 5; s.player.hp = 24; s.player.shield = 6; s.player.energy = 3; s.player.maxEnergy = 4;
    s.player.thorns = 3; s.player.empower = 5;
    s.enemy.hp = 44; s.enemy.burn = 2; s.enemy.vulnerable = 2; s.enemy.phase = 2;
    s.combo = 2; s.bestCombo = 5; s.resonance = 3; s.chain = 2; s.counters = 1; s.lastElement = 'wood';
    s.enemy.intent = { kind: 'double', amount: 6, label: 'Twin strikes — 2 hits' };
    const pick = ['mirror-shell', 'tiger-pounce', 'counter-seal', 'azure-tempest', 'phoenix-flare'];
    s.player.hand = pick.map(id => s.player.deck.find(c => c.id === id) || s.player.hand[0]);
    render(s, onPlay);
    showPlayed(s.player.deck.find(c => c.id === 'phoenix-flare')); showBanner('◈ RESONANCE CHAIN 2 · +5 ◈');
    logLine('Chain 2! Counter Twin Strikes with Water ■ — or strike the Vulnerable Qilin.');
    setTimeout(() => { const [x, y] = centerOf(document.querySelector('.enemy-portrait'));
      burst(x, y, '#ff5a3c', 80, 10); floater('−11', x - 30, y - 80, '#ff8a70'); }, 120);
  } else {
    s.turn = shot === 'win' ? 7 : 9; s.bestCombo = 6; s.resonance = 4; s.cardsPlayed = 19; s.counters = 3; s.boonsTaken = ['Thorn Mantle', 'Qi Well'];
    if (shot === 'win') { s.enemy.hp = 0; s.player.hp = 23; s.phase = 'win'; }
    else { s.player.hp = 0; s.enemy.hp = 18; s.phase = 'lose'; }
    render(s, onPlay); showEnd(s);
  }
} else {
  render(s, onPlay);
}

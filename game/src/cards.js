// Card catalogue: four elemental beasts plus spirit cards. Every card is told apart
// by colour AND shape (glyph, frame motif, element pip) so it reads at thumbnail size.
export const ELEMENTS = {
  wood:  { name: 'Wood',  glyph: '龍', beast: 'Azure Dragon',   color: '#2ee6a8', deep: '#0b5c46', shape: '◆' },
  fire:  { name: 'Fire',  glyph: '鳳', beast: 'Vermilion Bird', color: '#ff5a3c', deep: '#7c1d0d', shape: '▲' },
  metal: { name: 'Metal', glyph: '虎', beast: 'White Tiger',    color: '#ffd34d', deep: '#7a5510', shape: '●' },
  water: { name: 'Water', glyph: '龜', beast: 'Black Tortoise', color: '#3cc8ff', deep: '#0d4a73', shape: '■' },
  spirit:{ name: 'Spirit',glyph: '靈', beast: 'Spirit',         color: '#c99aff', deep: '#4a2478', shape: '★' },
};
// Resonance cycle: Wood feeds Fire feeds Metal feeds Water feeds Wood.
export const RESONANCE_NEXT = { wood: 'fire', fire: 'metal', metal: 'water', water: 'wood' };

export const CARD_POOL = [
  { id:'dragon-claw',   name:'Dragon Claw',    el:'wood',  cost:1, dmg:5,  text:'Strike for 5.' },
  { id:'vine-snare',    name:'Vine Snare',     el:'wood',  cost:1, dmg:3,  weaken:2, text:'3 damage. Enemy weakened −2.' },
  { id:'grove-heart',   name:'Grove Heart',    el:'wood',  cost:2, heal:7, text:'Heal 7.' },
  { id:'azure-tempest', name:'Azure Tempest',  el:'wood',  cost:3, dmg:11, draw:1, rare:true, text:'11 damage. Draw 1.' },
  { id:'ember-dart',    name:'Ember Dart',     el:'fire',  cost:0, dmg:3,  text:'Strike for 3.' },
  { id:'phoenix-flare', name:'Phoenix Flare',  el:'fire',  cost:2, dmg:8,  burn:3, text:'8 damage. Burn 3.' },
  { id:'wildfire',      name:'Wildfire',       el:'fire',  cost:2, dmg:6,  burn:2, draw:1, text:'6 damage, Burn 2, draw 1.' },
  { id:'solar-rebirth', name:'Solar Rebirth',  el:'fire',  cost:3, dmg:9,  heal:6, rare:true, text:'9 damage. Heal 6.' },
  { id:'tiger-fang',    name:'Tiger Fang',     el:'metal', cost:1, dmg:6,  text:'Strike for 6.' },
  { id:'iron-roar',     name:'Iron Roar',      el:'metal', cost:1, shield:7, text:'Gain 7 shield.' },
  { id:'rend-armor',    name:'Rend Armor',     el:'metal', cost:2, dmg:7,  pierce:true, text:'7 damage, ignores shield.' },
  { id:'white-maelstrom',name:'White Maelstrom',el:'metal',cost:3, dmg:13, rare:true, text:'13 damage.' },
  { id:'tide-shield',   name:'Tide Shield',    el:'water', cost:1, shield:8, text:'Gain 8 shield.' },
  { id:'frost-bite',    name:'Frost Bite',     el:'water', cost:1, dmg:4,  weaken:1, text:'4 damage. Enemy weakened −1.' },
  { id:'deep-current',  name:'Deep Current',   el:'water', cost:2, draw:2, shield:4, text:'Draw 2. Gain 4 shield.' },
  { id:'abyssal-shell', name:'Abyssal Shell',  el:'water', cost:3, shield:14, heal:4, rare:true, text:'14 shield. Heal 4.' },
  { id:'spirit-pill',   name:'Spirit Pill',    el:'spirit',cost:1, heal:5, draw:1, text:'Heal 5. Draw 1.' },
  { id:'qi-surge',      name:'Qi Surge',       el:'spirit',cost:0, energy:1, text:'Gain 1 energy.' },
  { id:'thunder-seal',  name:'Thunder Seal',   el:'spirit',cost:2, dmg:9,  pierce:true, rare:true, text:'9 damage, ignores shield.' },
  { id:'fourfold-harmony',name:'Fourfold Harmony',el:'spirit',cost:3, dmg:6, shield:6, heal:6, rare:true, text:'6 damage, 6 shield, heal 6.' },
  // Depth set: status builds, counter-play and exhaust finishers.
  { id:'thorn-vines',   name:'Thorn Vines',    el:'wood',  cost:2, shield:5, thorns:3, text:'5 shield. Thorns 3: reflect hits.' },
  { id:'dragon-ascent', name:'Dragon Ascent',  el:'wood',  cost:3, dmg:9, empower:4, exhaust:true, rare:true, text:'9 damage. Empower next hit +4. Exhaust.' },
  { id:'kindle-heart',  name:'Kindle Heart',   el:'fire',  cost:1, empower:5, text:'Empower: next attack +5.' },
  { id:'phoenix-dive',  name:'Phoenix Dive',   el:'fire',  cost:3, dmg:15, selfBurn:1, exhaust:true, rare:true, text:'15 damage, burn yourself 1. Exhaust.' },
  { id:'expose-weakness',name:'Expose Weakness',el:'metal',cost:1, dmg:3, vulnerable:2, text:'3 damage. Vulnerable 2: hits +2.' },
  { id:'tiger-pounce',  name:'Tiger Pounce',   el:'metal', cost:2, dmg:5, bonusVsVuln:6, text:'5 damage, +6 vs Vulnerable.' },
  { id:'mirror-shell',  name:'Mirror Shell',   el:'water', cost:2, shield:6, thorns:2, draw:1, text:'6 shield, Thorns 2, draw 1.' },
  { id:'counter-seal',  name:'Counter Seal',   el:'spirit',cost:1, counter:true, draw:1, text:'Counter the intent. Draw 1.' },
];
// Beast pacts: pick one on the title screen — a run-long build choice.
export const PACTS = {
  dragon:  { name:'Dragon Pact',  el:'wood',  text:'Resonance hits +2 harder' },
  phoenix: { name:'Phoenix Pact', el:'fire',  text:'Your Burn +1 each stack' },
  tiger:   { name:'Tiger Pact',   el:'metal', text:'First attack each turn +3' },
  tortoise:{ name:'Tortoise Pact',el:'water', text:'Start each turn +4 shield' },
};
// Which element counters which telegraphed intent (read it, then answer it).
export const INTENT_COUNTER = { attack:'metal', heavy:'water', shield:'metal', heal:'fire', curse:'wood', double:'water' };


export function buildDeck(rng) {
  const deck = [];
  for (const card of CARD_POOL) { deck.push({ ...card }); if (!card.rare) deck.push({ ...card }); }
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  return deck;
}
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

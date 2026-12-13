window.ISSUES = window.ISSUES || [];
window.ISSUES[3] = {
  id: 'annual',
  num: 'ANNUAL',
  isBossRush: true,
  title: 'BOSS RUSH SPECIAL',
  subtitle: 'Annual Special #1 — Boss Rush',
  tagline: 'All 3 bosses back-to-back! +1 heart between rounds.',
  worldW: 3000,
  coverBg: '#ff6b57',
  coverDot: '#d93d2b',
  coverSprites: [
    {n:'hammer_raise',x:-235,f:1,tint:'rgba(45,75,115,.28)',scale:1.08},
    {n:'sailor_punch',x:0,f:1},
    {n:'admiral_slash',x:235,f:-1,scale:1.12}
  ],
  winSprites: [{n:'cadet_salute',x:-220,f:1},{n:'sailor_flex',x:0,f:1},{n:'kid_wave',x:220,f:-1}],
  teaser: 'ANNUAL CHAMPION! TRY FOR A FASTER BOSS RUSH TIME OR COLLECT ALL 8 STAMPS!',
  intro: [
    {
      bg:'#ff8a7a', dot:'#e05a47',
      cap:'ANNUAL SPECIAL #1 — THE GAUNTLET!',
      pose:'officer_raise', sx:0.65, face:-1,
      bubble:'ROUND 1: THE OFFICER RETURNS FOR A REMATCH!'
    },
    {
      bg:'#f6b26b', dot:'#d9822b',
      cap:'NO REST FOR THE SAILOR...',
      pose:'hammer_raise', sx:0.62, face:-1, tint:'rgba(45,75,115,.30)', scale:1.12,
      bubble:'ROUND 2: FOREMAN IRONJAW BRINGS THE SHOCKWAVES!'
    },
    {
      bg:'#9cb8d9', dot:'#688cb8',
      cap:'AND AT THE END OF THE DECK...',
      pose:'admiral_slash', sx:0.62, face:-1, scale:1.1,
      bubble:'ROUND 3: THE REAR ADMIRAL FIRES FULL BROADSIDE!'
    },
    {
      bg:'#ffe066', dot:'#f2b705',
      cap:'THREE BOSSES. ONE RUN. +1 HEART PER ROUND.',
      pose:'sailor_flex', sx:0.46, face:1,
      bubble:'BRING \'EM ALL ON! LET\'S BRAWL!'
    }
  ],
  panels: [
    {x0:0,    x1:1000, cap:'ROUND 1 / 3 — THE OFFICER!',          bg:'#f7e07e', dot:'#d9b63b', bgIdx:5, bgFlip:false, bgY:-6},
    {x0:1000, x1:2000, cap:'ROUND 2 / 3 — FOREMAN IRONJAW!',      bg:'#f5b57a', dot:'#d4823b', bgIdx:6, bgFlip:true,  bgY:11},
    {x0:2000, x1:3000, cap:'FINAL ROUND — THE REAR ADMIRAL!',     bg:'#ffd55a', dot:'#e6a817', bgIdx:9, bgFlip:false, bgY:19},
  ],
  groundSegs: [[0, 3000]],
  plats: [
    // Round 1 perches
    [130, 365, 130, 24], [740, 365, 130, 24],
    // Round 2 perches (jump Ironjaw's shockwaves!)
    [1120, 365, 130, 24], [1750, 365, 130, 24],
    // Round 3 perches
    [2120, 365, 130, 24], [2750, 365, 130, 24],
  ],
  crates: [],
  breakCrates: [
    [955, 470, 'heart'],
    [1955, 470, 'heart'],
  ],
  punchBarrels: [],
  barrels: [],
  decor: [
    ['lamp', 500, 250, 0],
    ['lamp', 1500, 250, 0],
    ['lamp', 2500, 250, 0],
  ],
  crumbles: [],
  movers: [],
  barrelSpawners: [],
  steamVents: [
    {x:2340, period:3.8, phase:0.0, bossP2:true},
    {x:2660, period:3.8, phase:1.9, bossP2:true},
  ],
  cannonSpawners: [],
  stars: [],
  enemies: [],
  miniArena: {
    triggerX: 999999, x0: 0, x1: 0,
    cameoPose: 'officer', cameoX: 0, shout: '', bubble: '',
  },
  boss: {
    type: 'officer',
    name: 'ROUND 1: THE OFFICER',
    enragedName: 'THE OFFICER — ENRAGED!',
    x: 680, hp: 8, triggerX: 80, x0: 0, x1: 1000,
    haltShout: 'ROUND 1!',
    haltBubble: 'BACK FOR MORE, SAILOR?! EN GARDE!',
    phase2Bubble: 'DOUBLE TIME! YOU WON\'T GET PAST ROUND 1!',
  },
  bossWaves: [
    {
      type: 'officer',
      name: 'ROUND 1: THE OFFICER',
      enragedName: 'THE OFFICER — ENRAGED!',
      x: 680, hp: 8, triggerX: 80, x0: 0, x1: 1000,
      haltShout: 'ROUND 1!',
      haltBubble: 'BACK FOR MORE, SAILOR?! EN GARDE!',
      phase2Bubble: 'DOUBLE TIME! YOU WON\'T GET PAST ROUND 1!',
    },
    {
      type: 'ironjaw',
      name: 'ROUND 2: FOREMAN IRONJAW',
      enragedName: 'IRONJAW — FULL STEAM!',
      x: 1680, hp: 10, triggerX: 1080, x0: 1000, x1: 2000,
      haltShout: 'ROUND 2!',
      haltBubble: 'MY TURN, SAILOR! TASTE THE RIVET HAMMER!',
      phase2Bubble: 'FULL STEAM AHEAD!! SHAKE THE DECK!',
    },
    {
      type: 'admiral',
      name: 'FINAL: THE REAR ADMIRAL',
      enragedName: 'REAR ADMIRAL — FULL BROADSIDE!',
      x: 2680, hp: 12, triggerX: 2080, x0: 2000, x1: 3000,
      haltShout: 'FINAL ROUND!',
      haltBubble: 'IMPRESSIVE... NOW FACE THE FULL MIGHT OF THE IRONCLAD!',
      phase2Bubble: 'FULL BROADSIDE!! SINK HIM ONCE AND FOR ALL!',
    },
  ],
  npcs: [],
};

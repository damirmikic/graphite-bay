window.ISSUES = window.ISSUES || [];
window.ISSUES[2] = {
  id: 'issue3',
  num: 3,
  title: 'THE ADMIRAL\'S IRONCLAD',
  subtitle: 'Issue #3 — The Admiral\'s Ironclad',
  tagline: 'Steam vents, cannonballs, and the Rear Admiral!',
  worldW: 12000,
  coverBg: '#a8c6e8',
  coverDot: '#6893c4',
  coverSprites: [
    {n:'officer_raise',x:-235,f:1,tint:'rgba(165,30,45,.32)',scale:1.18},
    {n:'sailor_flex',x:0,f:1},
    {n:'admiral_slash',x:235,f:-1,scale:1.18}
  ],
  winSprites: [{n:'kid_wave',x:-220,f:1},{n:'sailor_flex',x:0,f:1},{n:'cadet_salute',x:220,f:-1}],
  teaser: 'TRILOGY COMPLETE! GRAPHITE BAY IS FREE — THANK YOU FOR READING!',
  intro: [
    {
      bg:'#9cb8d9', dot:'#688cb8',
      cap:'AT MIDNIGHT, HMS IRONCLAD SLIPS INTO THE FOG...',
      pose:'admiral_raise', sx:0.66, face:-1, scale:1.12,
      bubble:'FULL STEAM AHEAD! WITH THE IRONCLAD AFLOAT, GRAPHITE BAY IS MINE FOREVER!'
    },
    {
      bg:'#f6c88a', dot:'#e9a65a',
      cap:'THE SAILOR LEAPS ONTO THE MOVING GANGPLANK!',
      pose:'sailor_jump', sx:0.35, face:1,
      bubble:'ONE LAST STOP — STRAIGHT TO THE ADMIRAL\'S BRIDGE!'
    },
    {
      bg:'#e09f8f', dot:'#c46552',
      cap:'STEAM PIPES HISS AND CANNONS ROLL OUT!',
      pose:'enforcer_windup', sx:0.64, face:-1, scale:1.1,
      bubble:'LOAD THE GUN DECK! BLOW THAT DECKHAND INTO THE SEA!'
    },
    {
      bg:'#ffe066', dot:'#f2b705',
      cap:'THE FINAL ISSUE BEGINS — ALL HANDS!',
      pose:'sailor_windup', sx:0.46, face:1,
      bubble:'FIRE ALL YOU WANT — I\'LL PUNCH \'EM RIGHT BACK!'
    }
  ],
  panels: [
    {x0:0,     x1:1000,  cap:'1. BOARDING THE IRONCLAD GANGPLANK!',           bg:'#9fc4de', dot:'#6998ba', bgIdx:0, bgFlip:false, bgY:4},
    {x0:1000,  x1:2000,  cap:'2. THE BOILER DECK — WATCH THE STEAM VENTS!',   bg:'#e8b68a', dot:'#c9864c', bgIdx:8, bgFlip:false, bgY:9},
    {x0:2000,  x1:3000,  cap:'3. STEAM PIPES & CRUMBLING CATWALKS!',          bg:'#9fc9c2', dot:'#669e95', bgIdx:8, bgFlip:true,  bgY:9},
    {x0:3000,  x1:4000,  cap:'4. THE GUN DECK — PUNCH CANNONBALLS BACK!',     bg:'#f0b088', dot:'#d47e4a', bgIdx:8, bgFlip:false, bgY:9},
    {x0:4000,  x1:5000,  cap:'5. COAL ELEVATORS & HOT STEAM!',                bg:'#c4b2d9', dot:'#957cb5', bgIdx:7, bgFlip:false, bgY:20},
    {x0:5000,  x1:6000,  cap:'6. MID-SHIP AMBUSH — QUARTERMASTER\'S CREW!',   bg:'#eb9688', dot:'#cc5d4b', bgIdx:8, bgFlip:true,  bgY:9},
    {x0:6000,  x1:7000,  cap:'7. NIGHT SQUALL OVER THE OPEN HULL...',         bg:'#9eb0d9', dot:'#6a80b8', bgIdx:8, bgFlip:false, bgY:9},
    {x0:7000,  x1:8000,  cap:'8. HIGH RIGGING IN THE STORM!',                 bg:'#8fa0cc', dot:'#5d71ab', bgIdx:3, bgFlip:true,  bgY:8},
    {x0:8000,  x1:9000,  cap:'9. TURRET ALLEY — BROADSIDE BARRAGE!',          bg:'#e89c94', dot:'#c9665b', bgIdx:9, bgFlip:true,  bgY:19},
    {x0:9000,  x1:10000, cap:'10. THE ARMORY & BOILER CORE!',                 bg:'#edb782', dot:'#cf8742', bgIdx:8, bgFlip:false, bgY:9},
    {x0:10000, x1:11000, cap:'11. STORMING THE ADMIRAL\'S BRIDGE!',           bg:'#f2b372', dot:'#d68431', bgIdx:9, bgFlip:true,  bgY:19},
    {x0:11000, x1:12000, cap:'12. GRAND FINALE — THE REAR ADMIRAL!',          bg:'#ffd954', dot:'#e6ab12', bgIdx:9, bgFlip:false, bgY:19},
  ],
  groundSegs: [
    [0, 2120],
    [2820, 4220],
    [4860, 6220],
    [6940, 7180],
    [7920, 9340],
    [9520, 12000],
  ],
  plats: [
    [680, 360, 145, 24], [1480, 355, 150, 24],
    [2400, 305, 150, 24],
    [3280, 355, 150, 24], [3580, 285, 150, 24], [3880, 355, 145, 24],
    [4480, 295, 145, 24],
    [5150, 365, 135, 24], [5720, 365, 135, 24],
    [8280, 355, 145, 24], [8560, 280, 150, 24], [8840, 355, 145, 24],
    [9380, 325, 125, 24], [9840, 355, 150, 24], [10480, 355, 150, 24],
    // Bridge perches for Rear Admiral fight
    [11120, 365, 130, 24], [11750, 365, 130, 24],
  ],
  crates: [
    [480,0],[3020,0],[8060,0],[9640,0],
  ],
  breakCrates: [
    [740, 360, 'star'],
    [1540, 355, 'heart'],
    [2460, 305, 'star'],
    [3640, 285, 'heart'],
    [4540, 295, 'star'],
    [5210, 365, 'heart'],
    [8620, 280, 'heart'],
    [9900, 355, 'star'],
    [10540, 355, 'heart'],
    [11180, 365, 'heart'],
  ],
  punchBarrels: [
    [1100, 470],
    [3180, 470],
    [5090, 470],
    [8200, 470],
    [9740, 470],
  ],
  barrels: [[2950],[6050],[11900]],
  decor: [
    ['rope',180,44,1],['lamp',980,250,0],['lamp',2960,250,0],
    ['lamp',4940,250,0],['lamp',5940,250,0],['rope',7060,42,1],
    ['lamp',8940,250,0],['lamp',10920,250,0],
  ],
  crumbles: [
    [2170, 420, 120, 22], [2640, 415, 120, 22],
    [4270, 415, 120, 22], [4690, 415, 120, 22],
    [6270, 415, 115, 22], [6780, 405, 115, 22],
    [7750, 390, 115, 22],
    [9390, 410, 115, 22],
  ],
  movers: [
    {x:2360, y:415, w:115, h:22, x0:2360, x1:2360, vx:0, y0:275, y1:420, vy:-90},
    {x:4450, y:400, w:120, h:22, x0:4410, x1:4580, vx:105, y0:400, y1:400, vy:0},
    {x:6450, y:385, w:120, h:22, x0:6420, x1:6650, vx:115, y0:385, y1:385, vy:0},
    {x:7240, y:400, w:115, h:22, x0:7240, x1:7240, vx:0, y0:240, y1:415, vy:-95},
    {x:7430, y:340, w:115, h:22, x0:7400, x1:7600, vx:120, y0:340, y1:340, vy:0},
  ],
  // Timed steam vents: {x, period, phase}
  steamVents: [
    {x:1260, period:3.4, phase:0.0},
    {x:1680, period:3.4, phase:1.7},
    {x:3440, period:3.2, phase:0.6},
    {x:4960, period:3.4, phase:1.2},
    {x:8460, period:3.0, phase:0.0},
    {x:9800, period:3.0, phase:1.5},
    {x:10320, period:3.0, phase:0.4},
    // Boss deck steam vents (activate in Rear Admiral Phase 2!)
    {x:11340, period:3.6, phase:0.0, bossP2:true},
    {x:11660, period:3.6, phase:1.8, bossP2:true},
  ],
  // Cannonball spawners (punch them back for RETURN TO SENDER!)
  cannonSpawners: [
    {x:3960, y:422, dir:-1, interval:3.6, t:1.0, minX:2900, maxX:4000},
    {x:8980, y:422, dir:-1, interval:3.3, t:1.2, minX:7960, maxX:9020},
    {x:10920, y:422, dir:-1, interval:3.1, t:0.9, minX:9980, maxX:10960},
  ],
  barrelSpawners: [
    {x:2040, dir:-1, interval:4.6, t:1.8, minX:1120, maxX:2080},
    {x:9240, dir:-1, interval:4.4, t:1.6, minX:8080, maxX:9280},
  ],
  stars: [
    [320,400],[745,295],[920,415],
    [1260,335],[1550,290],[1880,415],
    [2230,360],[2475,245],[2700,355],
    [3350,295],[3655,225],[3950,295],
    [4330,355],[4550,235],[4750,355],
    [5215,305],[5500,390],[5785,305],
    [6325,350],[6550,320],[6835,345],
    [7295,190],[7510,275],[7805,330],
    [8350,295],[8635,220],[8910,295],
    [9440,265],[9910,295],[10180,415],
    [10555,295],[10820,415],
  ],
  enemies: [
    {x:850, y:470, min:680, max:980, dir:-1},
    {x:1480, y:470, min:1150, max:1620, dir:-1},
    {x:1900, y:470, min:1720, max:2080, dir:-1, kind:'enforcer', hp:4, maxHp:4},
    {x:3520, y:470, min:3180, max:3880, dir:-1, kind:'hammer', hp:4, maxHp:4},
    {x:3930, y:355, min:3890, max:4010, dir:-1},
    // Panel 6 — Mid-Ship Ambush: Quartermaster & Bosun
    {x:5560, y:470, min:5040, max:5950, dir:-1, kind:'enforcer', hp:5, maxHp:5, arena:'mini', bossBar:true, name:'QUARTERMASTER'},
    {x:5820, y:470, min:5040, max:5950, dir:-1, kind:'hammer', hp:4, maxHp:4, arena:'mini'},
    // Panel 9 turret alley
    {x:8440, y:470, min:8160, max:8880, dir:-1},
    {x:8820, y:470, min:8450, max:9260, dir:-1, kind:'enforcer', hp:4, maxHp:4},
    // Panel 10 armory
    {x:9940, y:470, min:9660, max:10220, dir:-1, kind:'hammer', hp:4, maxHp:4},
    {x:10140, y:470, min:9720, max:10320, dir:-1},
    // Panel 11 bridge approach
    {x:10680, y:470, min:10360, max:10940, dir:-1, kind:'enforcer', hp:4, maxHp:4},
  ],
  miniArena: {
    triggerX: 5080, x0: 5000, x1: 6000,
    cameoPose: 'admiral', cameoX: 5840,
    shout: 'BROADSIDE!!',
    bubble: 'QUARTERMASTER! THROW THIS DECKHAND OVERBOARD — I\'LL BE ON THE BRIDGE!',
  },
  boss: {
    type: 'admiral',
    name: 'THE REAR ADMIRAL',
    enragedName: 'REAR ADMIRAL — FULL BROADSIDE!',
    x: 11660, hp: 12, triggerX: 11060, x0: 11000, x1: 12000,
    haltShout: 'ALL HANDS!!',
    haltBubble: 'SO YOU\'RE THE PEST WHO RUINED MY BLOCKADE! PREPARE TO SINK!',
    phase2Bubble: 'FULL BROADSIDE!! OPEN THE STEAM VALVES AND FIRE AT WILL!',
  },
  npcs: [
    {who:'cadet', x:250, text:'Sailor! Watch the copper steam vents (HISS!) and punch cannonballs right back at \'em!', r:250, t:0},
    {who:'cadet', x:4040, text:'Checkpoint! The Quartermaster is guarding mid-ship ahead!', r:140, t:0, cp:true, saluted:false},
    {who:'cadet', x:6110, text:'Checkpoint! Night squall ahead — time your double-jumps on the rigging!', r:140, t:0, cp:true, saluted:false},
    {who:'kid', x:7060, text:'You\'re almost to the Bridge! Punch the Admiral\'s cannonballs back at him!', r:180, t:0},
    {who:'cadet', x:10220, text:'Final Checkpoint! The Rear Admiral awaits — end the blockade, Sailor!', r:140, t:0, cp:true, saluted:false},
    {who:'kid', x:11945, text:'Sailor! Take down the Admiral and free Graphite Bay!', winText:'You did it!! Graphite Bay is finally free!', r:900, t:0, scared:true},
  ],
};

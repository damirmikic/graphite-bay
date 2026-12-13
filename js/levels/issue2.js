window.ISSUES = window.ISSUES || [];
window.ISSUES[1] = {
  id: 'issue2',
  num: 2,
  title: 'SHIPYARD SHOWDOWN',
  subtitle: 'Issue #2 — Shipyard Showdown',
  tagline: 'Drydocks, crane towers, and Foreman Ironjaw.',
  worldW: 12000,
  coverBg: '#f6a868',
  coverDot: '#de7832',
  coverSprites: [{n:'cadet_hurt',x:-230,f:1},{n:'sailor_punch',x:0,f:1},{n:'hammer_raise',x:235,f:-1,tint:'rgba(45,75,115,.30)',scale:1.18}],
  winSprites: [{n:'cadet_salute',x:-220,f:1},{n:'sailor_flex',x:0,f:1},{n:'kid_wave',x:220,f:-1}],
  teaser: 'NEXT ISSUE — #3: THE ADMIRAL\'S IRONCLAD! BOARD THE DREADNOUGHT!',
  intro: [
    {
      bg:'#c8e3a5', dot:'#9fc773',
      cap:'THE OFFICER\'S LEDGER REVEALS A SECRET...',
      pose:'sailor_5', sx:0.34, face:1,
      bubble:'PROJECT IRONCLAD — DRYDOCK 4! THEY\'RE STRIPPING HARBOR BOATS FOR A WARSHIP!'
    },
    {
      bg:'#f6c88a', dot:'#e9a65a',
      cap:'AT THE SHIPYARD GATE, A WOUNDED CADET CALLS OUT!',
      pose:'cadet_hurt', sx:0.65, face:-1,
      bubble:'SAILOR! FOREMAN IRONJAW TOOK OVER THE DRYDOCK! HE\'S SMASHING EVERYTHING!'
    },
    {
      bg:'#e09f8f', dot:'#c46552',
      cap:'FOREMAN IRONJAW GUARDS THE IRONCLAD HULL!',
      pose:'hammer_raise', sx:0.62, face:-1, tint:'rgba(45,75,115,.30)', scale:1.15,
      bubble:'CRUSH ANY INTRUDER! THE IRONCLAD LAUNCHES AT DAWN!'
    },
    {
      bg:'#ffe066', dot:'#f2b705',
      cap:'TIME TO SHUT DOWN DRYDOCK 4.',
      pose:'sailor_punch', sx:0.46, face:1,
      bubble:'NOT ON MY WATCH, IRONJAW!'
    }
  ],
  panels: [
    {x0:0,     x1:1000,  cap:'1. DRYDOCK 4 — THE SHIPYARD GATES!',            bg:'#b7d5e8', dot:'#7ba9c9', bgIdx:6, bgFlip:false, bgY:11},
    {x0:1000,  x1:2000,  cap:'2. BARREL ALLEY — BOWL \'EM OVER!',            bg:'#f4c48a', dot:'#d9974c', bgIdx:1, bgFlip:true,  bgY:20},
    {x0:2000,  x1:3000,  cap:'3. THE LOWER CRANE SCAFFOLDING!',              bg:'#9ec9c5', dot:'#639c96', bgIdx:6, bgFlip:true,  bgY:11},
    {x0:3000,  x1:4000,  cap:'4. RIVET ROW — WATCH THE DROPS!',              bg:'#e8b98a', dot:'#cc884e', bgIdx:7, bgFlip:false, bgY:20},
    {x0:4000,  x1:5000,  cap:'5. HIGH OVER THE FLOODED SLIPWAY!',            bg:'#a8c7e0', dot:'#709cc2', bgIdx:0, bgFlip:true,  bgY:4},
    {x0:5000,  x1:6000,  cap:'6. CRANE YARD AMBUSH — THE RIVET TWINS!',      bg:'#f29c79', dot:'#d4653d', bgIdx:7, bgFlip:true,  bgY:20},
    {x0:6000,  x1:7000,  cap:'7. WELDING SPARKS IN THE DARK...',             bg:'#c7b5e3', dot:'#9980c7', bgIdx:7, bgFlip:false, bgY:20},
    {x0:7000,  x1:8000,  cap:'8. THE TWIN CRANE TOWERS!',                    bg:'#9cb0db', dot:'#6b83bd', bgIdx:3, bgFlip:true,  bgY:8},
    {x0:8000,  x1:9000,  cap:'9. THE IRONCLAD GANGWAY!',                     bg:'#eb9d94', dot:'#cf6a5e', bgIdx:6, bgFlip:false, bgY:11},
    {x0:9000,  x1:10000, cap:'10. FORGE DECK GAUNTLET!',                     bg:'#f2b37c', dot:'#d9823b', bgIdx:7, bgFlip:false, bgY:20},
    {x0:10000, x1:11000, cap:'11. THE MAIN DRYDOCK APPROACH!',               bg:'#e8a87c', dot:'#cc7743', bgIdx:7, bgFlip:true,  bgY:20},
    {x0:11000, x1:12000, cap:'12. SHOWDOWN WITH FOREMAN IRONJAW!',           bg:'#ffd55a', dot:'#e6a817', bgIdx:6, bgFlip:true,  bgY:11},
  ],
  groundSegs: [
    [0, 2120],
    [2820, 4180],
    [4860, 6220],
    [6940, 7180],
    [7920, 9320],
    [9500, 12000],
  ],
  plats: [
    // Panel 1-2 upper loot routes
    [660, 355, 145, 24], [1480, 350, 150, 24],
    // Panel 3 high scaffold above crane lift
    [2420, 290, 150, 24],
    // Panel 4 rivet row tiers
    [3250, 360, 145, 24], [3520, 280, 150, 24], [3800, 360, 145, 24],
    // Panel 5 flooded slipway high plank
    [4450, 300, 145, 24],
    // Panel 6 Twin Enforcers arena perches
    [5150, 365, 135, 24], [5720, 365, 135, 24],
    // Panel 9 gangway tiers
    [8260, 355, 145, 24], [8540, 275, 150, 24], [8820, 355, 145, 24],
    // Panel 10-11 forge deck
    [9370, 325, 125, 24], [9840, 355, 150, 24], [10480, 360, 150, 24],
    // Panel 12 Ironjaw boss perches (escape shockwaves!)
    [11120, 365, 130, 24], [11750, 365, 130, 24],
  ],
  crates: [
    [480,0],[3020,0],[3112,0],[8040,0],[9620,0],
  ],
  breakCrates: [
    [720, 355, 'star'],
    [1540, 350, 'heart'],
    [2480, 290, 'star'],
    [3580, 280, 'heart'],
    [4510, 300, 'star'],
    [5210, 365, 'heart'],
    [8600, 275, 'heart'],
    [9900, 355, 'star'],
    [10540, 360, 'heart'],
    [11180, 365, 'heart'],
  ],
  punchBarrels: [
    [1120, 470],
    [1640, 470],
    [3360, 470],
    [5090, 470],
    [8180, 470],
    [9720, 470],
    [10360, 470],
  ],
  barrels: [[2960],[6050],[11900]],
  decor: [
    ['rope',190,44,1],['lamp',980,250,0],['rope',2060,40,1],
    ['lamp',3960,250,0],['lamp',5940,250,0],['rope',7060,42,1],
    ['lamp',8940,250,0],['lamp',10920,250,0],
  ],
  crumbles: [
    // Panel 3 scaffold
    [2170, 420, 120, 22], [2650, 415, 120, 22],
    // Panel 5 flooded slipway
    [4230, 415, 120, 22], [4690, 415, 120, 22],
    // Panel 7 sparks crossing
    [6270, 415, 115, 22], [6780, 405, 115, 22],
    // Panel 8 crane towers
    [7750, 390, 115, 22],
    // Panel 10 moat
    [9380, 410, 115, 22],
  ],
  movers: [
    // Panel 3 vertical crane lift
    {x:2360, y:415, w:115, h:22, x0:2360, x1:2360, vx:0, y0:270, y1:420, vy:-90},
    // Panel 5 horizontal barge
    {x:4420, y:400, w:120, h:22, x0:4380, x1:4560, vx:100, y0:400, y1:400, vy:0},
    // Panel 7 horizontal crane carrier
    {x:6450, y:385, w:120, h:22, x0:6420, x1:6650, vx:115, y0:385, y1:385, vy:0},
    // Panel 8 twin crane lifts (vertical + horizontal)
    {x:7240, y:400, w:115, h:22, x0:7240, x1:7240, vx:0, y0:240, y1:415, vy:-95},
    {x:7430, y:340, w:115, h:22, x0:7400, x1:7600, vx:115, y0:340, y1:340, vy:0},
  ],
  barrelSpawners: [
    {x:2050, dir:-1, interval:4.2, t:1.4, minX:1120, maxX:2090},
    {x:4120, dir:-1, interval:4.4, t:1.8, minX:3180, maxX:4160},
    {x:9180, dir:-1, interval:4.0, t:1.1, minX:8080, maxX:9220},
    {x:10920, dir:-1, interval:3.6, t:1.0, minX:10120, maxX:10960},
  ],
  stars: [
    [320,400],[730,295],[920,415],
    [1340,415],[1550,290],[1880,415],
    [2230,360],[2495,230],[2710,355],
    [3320,300],[3595,220],[3870,300],
    [4290,355],[4520,240],[4750,355],
    [5215,305],[5500,390],[5785,305],
    [6325,350],[6550,320],[6835,345],
    [7295,190],[7510,275],[7805,330],
    [8330,295],[8615,215],[8890,295],
    [9430,265],[9910,295],[10180,415],
    [10555,300],[10820,415],
  ],
  enemies: [
    // Panel 1-2 barrel alley brawlers
    {x:860, y:470, min:680, max:980, dir:-1},
    {x:1380, y:470, min:1150, max:1620, dir:-1},
    {x:1840, y:470, min:1620, max:2060, dir:-1},
    // Panel 4 rivet row
    {x:3560, y:470, min:3180, max:3880, dir:-1, kind:'hammer', hp:4, maxHp:4},
    {x:3860, y:360, min:3810, max:3930, dir:-1},
    // Panel 5 landing guard
    {x:4930, y:470, min:4870, max:4990, dir:-1},
    // Panel 6 — Mid-Issue Mini-Boss: THE RIVET TWINS!
    {x:5560, y:470, min:5040, max:5950, dir:-1, kind:'enforcer', hp:4, maxHp:4, arena:'mini', bossBar:true, name:'BOLT & WRENCH'},
    {x:5820, y:470, min:5040, max:5950, dir:-1, kind:'hammer', hp:4, maxHp:4, arena:'mini'},
    // Panel 9 gangway
    {x:8440, y:470, min:8160, max:8880, dir:-1},
    {x:8820, y:470, min:8450, max:9240, dir:-1, kind:'hammer', hp:4, maxHp:4},
    // Panel 10 forge deck
    {x:9920, y:470, min:9660, max:10220, dir:-1, kind:'enforcer', hp:4, maxHp:4},
    {x:10120, y:470, min:9720, max:10320, dir:-1},
    // Panel 11 drydock approach
    {x:10660, y:470, min:10360, max:10940, dir:-1, kind:'hammer', hp:4, maxHp:4},
  ],
  miniArena: {
    triggerX: 5080, x0: 5000, x1: 6000,
    cameoPose: 'ironjaw', cameoX: 5840,
    shout: 'CLAMP DOWN!!',
    bubble: 'BOLT! WRENCH! FLATTEN THIS SAILOR BEFORE HE REACHES THE IRONCLAD!',
  },
  boss: {
    type: 'ironjaw',
    name: 'FOREMAN IRONJAW',
    enragedName: 'IRONJAW — FULL STEAM!',
    x: 11660, hp: 10, triggerX: 11060, x0: 11000, x1: 12000,
    haltShout: 'CLANG!!',
    haltBubble: 'WELCOME TO DRYDOCK 4, SAILOR! TASTE MY RIVET HAMMER!',
    phase2Bubble: 'FULL STEAM AHEAD!! SHAKE THE WHOLE SHIPYARD!',
  },
  npcs: [
    {who:'cadet', x:260, text:'Sailor! Punch barrels to bowl over Ironjaw\'s crew! Watch out — his hammer sends shockwaves!', r:240, t:0, hurt:true},
    {who:'cadet', x:3990, text:'Checkpoint! The Rivet Twins are locking down the Crane Yard ahead!', r:140, t:0, cp:true, saluted:false},
    {who:'cadet', x:6110, text:'Checkpoint! Great brawling! Use double-jump across the twin crane lifts!', r:140, t:0, cp:true, saluted:false},
    {who:'kid', x:7060, text:'I snuck in to help! The Ironclad hull is right past these cranes!', r:170, t:0},
    {who:'cadet', x:10220, text:'Final Checkpoint! Foreman Ironjaw is waiting — jump his shockwaves!', r:140, t:0, cp:true, saluted:false},
    {who:'cadet', x:11945, text:'You made it! Stop Ironjaw before the warship launches!', r:900, t:0, scared:true},
  ],
};

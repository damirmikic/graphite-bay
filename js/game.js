// Every image the game loads. Add a file to assets/ and its name here.
const SPR = {};
['admiral_0','admiral_1','admiral_2','admiral_3','admiral_4','admiral_exhaust','admiral_hurt','admiral_ko','admiral_raise','admiral_slash','barrel','brute_0','brute_1','brute_2','brute_3','brute_4','brute_5','brute_hurt','brute_ko','cadet_0','cadet_1','cadet_2','cadet_3','cadet_4','cadet_5','cadet_hurt','cadet_ko','cadet_salute','crate','enforcer_0','enforcer_1','enforcer_2','enforcer_3','enforcer_4','enforcer_hurt','enforcer_ko','enforcer_lunge','enforcer_recover','enforcer_windup','flag','hammer_0','hammer_1','hammer_2','hammer_3','hammer_4','hammer_exhaust','hammer_hurt','hammer_ko','hammer_raise','hammer_slam','kid_0','kid_1','kid_2','kid_3','kid_4','kid_5','kid_hurt','kid_wave','lamp','officer_0','officer_1','officer_2','officer_3','officer_4','officer_5','officer_exhaust','officer_hurt','officer_ko','officer_raise','officer_slash','rope','sailor_0','sailor_1','sailor_2','sailor_3','sailor_4','sailor_5','sailor_flail','sailor_flex','sailor_hurt','sailor_jump','sailor_ko','sailor_punch','sailor_windup']
  .forEach(n => SPR[n] = 'assets/sprites/' + n + '.png');
for (let i = 0; i < 10; i++) SPR['bg' + i] = 'assets/backgrounds/bg' + i + '.jpg';
const IMG = {};
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const VH = 540; let VW = 900, scale = 1, dpr = 1;
const S = 0.62;               // sprite scale
const GROUND = 470;
const CR = 92;                // solid crate size

// ---------- assets ----------
function loadAll(){
  return Promise.all(Object.entries(SPR).map(([k,src])=>new Promise(r=>{const i=new Image();i.onload=()=>{IMG[k]=i;r()};i.onerror=()=>r();i.src=src;})));
}
function resize(){
  dpr = Math.min(window.devicePixelRatio||1, 2);
  const W = innerWidth, H = innerHeight;
  VW = Math.max(640, Math.min(1000, Math.round(VH * W / H)));
  scale = Math.min(W / VW, H / VH);
  cv.style.width = (VW*scale)+'px'; cv.style.height = (VH*scale)+'px';
  cv.width = Math.round(VW*scale*dpr); cv.height = Math.round(VH*scale*dpr);
}
addEventListener('resize', resize);

// ---------- halftone patterns ----------
function dots(color, r, step){
  const p = document.createElement('canvas'); p.width = p.height = step;
  const g = p.getContext('2d'); g.fillStyle = color;
  g.beginPath(); g.arc(step/2, step/2, r, 0, 7); g.fill();
  g.beginPath(); g.arc(0,0,r,0,7); g.arc(step,0,r,0,7); g.arc(0,step,r,0,7); g.arc(step,step,r,0,7); g.fill();
  return ctx.createPattern(p, 'repeat');
}
let PAT = {};

// ---------- CrazyGames SDK v3 safe wrapper (no-ops cleanly on itch.io / local) ----------
let adPlaying = false, gameplayActive = false;
const CG = {
  sdk: null,
  available: false,
  async init(){
    try {
      if(window.CrazyGames && window.CrazyGames.SDK){
        this.sdk = window.CrazyGames.SDK;
        await this.sdk.init();
        this.available = true;
      }
    } catch { this.available = false; }
  },
  loadingStart(){ try { this.sdk && this.sdk.game.loadingStart(); } catch {} },
  loadingStop(){ try { this.sdk && this.sdk.game.loadingStop(); } catch {} },
  gameplay(on){
    if(on === gameplayActive) return;
    gameplayActive = on;
    try { if(this.sdk) on ? this.sdk.game.gameplayStart() : this.sdk.game.gameplayStop(); } catch {}
  },
  happytime(){ try { this.sdk && this.sdk.game.happytime(); } catch {} },
  showAd(type, onDone){
    if(!this.available || !this.sdk || !this.sdk.ad){ onDone && onDone(false); return; }
    adPlaying = true;
    clearKeys();
    if(actx && actx.state === 'running') actx.suspend().catch(()=>{});
    this.gameplay(false);
    const finish = (ok)=>{
      adPlaying = false;
      if(actx && actx.state === 'suspended' && !muted) actx.resume().catch(()=>{});
      onDone && onDone(ok);
    };
    try {
      this.sdk.ad.requestAd(type || 'midgame', {
        adFinished: ()=>finish(true),
        adError: ()=>finish(false),
        adStarted: ()=>{},
      });
    } catch { finish(false); }
  }
};
function clearKeys(){ keys.left=keys.right=keys.jump=keys.punch=keys.up=false; }
document.addEventListener('visibilitychange', ()=>{
  if(document.hidden){
    clearKeys();
    if(state==='play') state = 'pause';
    if(actx && actx.state==='running') actx.suspend().catch(()=>{});
  } else if(!adPlaying && actx && actx.state==='suspended' && !muted){
    actx.resume().catch(()=>{});
  }
});
window.addEventListener('blur', ()=>{
  clearKeys();
  if(state==='play') state = 'pause';
});

// ---------- audio (Web Audio API) ----------
let actx = null, noiseBuf = null, muted = false, sfxMuted = false, musicMuted = false, reducedShake = false, starStreak = 0, lastStarT = -10;
// One-time move of saved settings and best runs from the old "Ink and Iron" keys.
try {
  for (const k of ['mute', 'sfx_mute', 'mus_mute', 'low_shake', 'best_v2']) {
    const old = localStorage.getItem('ink_iron_' + k);
    if (old !== null) {
      if (localStorage.getItem('graphite_bay_' + k) === null) localStorage.setItem('graphite_bay_' + k, old);
      localStorage.removeItem('ink_iron_' + k);
    }
  }
} catch {}
try {
  muted = localStorage.getItem('graphite_bay_mute') === '1';
  sfxMuted = localStorage.getItem('graphite_bay_sfx_mute') === '1';
  musicMuted = localStorage.getItem('graphite_bay_mus_mute') === '1';
  reducedShake = localStorage.getItem('graphite_bay_low_shake') === '1';
} catch {}
const muteBtn = document.getElementById('bMute');
const pauseBtn = document.getElementById('bPause');
function syncMuteUI(){
  if(!muteBtn) return;
  const allOff = muted || (sfxMuted && musicMuted);
  muteBtn.textContent = allOff ? '🔇' : '🔊';
  muteBtn.classList.toggle('muted', allOff);
  muteBtn.setAttribute('aria-pressed', allOff ? 'true' : 'false');
}
function toggleMute(){
  muted = !muted;
  if(!muted){ sfxMuted = false; musicMuted = false; }
  try {
    localStorage.setItem('graphite_bay_mute', muted ? '1' : '0');
    localStorage.setItem('graphite_bay_sfx_mute', sfxMuted ? '1' : '0');
    localStorage.setItem('graphite_bay_mus_mute', musicMuted ? '1' : '0');
  } catch {}
  syncMuteUI();
  if(!muted){ unlockAudio(); sfx.star(); }
}
function toggleSfx(){
  sfxMuted = !sfxMuted;
  if(!sfxMuted) muted = false;
  try { localStorage.setItem('graphite_bay_sfx_mute', sfxMuted?'1':'0'); localStorage.setItem('graphite_bay_mute', muted?'1':'0'); } catch {}
  syncMuteUI();
  if(!sfxMuted){ unlockAudio(); sfx.star(); }
}
function toggleMusic(){
  musicMuted = !musicMuted;
  if(!musicMuted) muted = false;
  try { localStorage.setItem('graphite_bay_mus_mute', musicMuted?'1':'0'); localStorage.setItem('graphite_bay_mute', muted?'1':'0'); } catch {}
  syncMuteUI();
  if(!musicMuted) unlockAudio();
}
function toggleReducedShake(){
  reducedShake = !reducedShake;
  try { localStorage.setItem('graphite_bay_low_shake', reducedShake?'1':'0'); } catch {}
}
function togglePause(){
  if(state==='play'){ state = 'pause'; }
  else if(state==='pause'){ state = 'play'; }
}
syncMuteUI();
if(muteBtn){
  muteBtn.addEventListener('pointerdown', e=>{ e.stopPropagation(); });
  muteBtn.addEventListener('click', e=>{ e.stopPropagation(); muteBtn.blur(); toggleMute(); });
}
if(pauseBtn){
  pauseBtn.addEventListener('pointerdown', e=>{ e.stopPropagation(); });
  pauseBtn.addEventListener('click', e=>{ e.stopPropagation(); pauseBtn.blur(); unlockAudio(); togglePause(); });
}
function unlockAudio(){
  try {
    if(!actx){
      const AC = window.AudioContext || window.webkitAudioContext;
      if(!AC) return;
      actx = new AC();
      const len = actx.sampleRate;
      noiseBuf = actx.createBuffer(1, len, actx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for(let i=0;i<len;i++) d[i] = Math.random()*2 - 1;
    }
    if(actx.state === 'suspended') actx.resume();
  } catch {}
}
function tone(type, f0, f1, dur, vol, delay, isMusic){
  if(muted || adPlaying || !actx) return;
  if(isMusic ? musicMuted : sfxMuted) return;
  const t0 = actx.currentTime + (delay||0);
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t0);
  if(f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(actx.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(dur, vol, filterType, f0, f1, delay, isMusic){
  if(muted || adPlaying || !actx || !noiseBuf) return;
  if(isMusic ? musicMuted : sfxMuted) return;
  const t0 = actx.currentTime + (delay||0);
  const src = actx.createBufferSource(); src.buffer = noiseBuf;
  const flt = actx.createBiquadFilter(); flt.type = filterType || 'bandpass';
  flt.frequency.setValueAtTime(f0, t0);
  if(f1 && f1 !== f0) flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
  const g = actx.createGain();
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(flt); flt.connect(g); g.connect(actx.destination);
  src.start(t0); src.stop(t0 + dur + 0.02);
}
const sfx = {
  jump(){ tone('triangle', 210, 560, 0.14, 0.18); tone('sine', 280, 680, 0.1, 0.08, 0.02); },
  doubleJump(){ tone('triangle', 340, 780, 0.13, 0.18); tone('sine', 460, 960, 0.1, 0.09, 0.02); },
  swing(heavy){ noise(heavy?0.13:0.09, heavy?0.16:0.11, 'bandpass', heavy?800:1100, 280); },
  uppercut(){ tone('triangle', 260, 820, 0.16, 0.18); noise(0.11, 0.14, 'bandpass', 1400, 520); },
  hit(heavy){
    tone('sine', heavy?125:175, 38, heavy?0.18:0.11, heavy?0.36:0.28);
    tone('square', heavy?105:145, 50, heavy?0.09:0.06, heavy?0.14:0.10);
    noise(heavy?0.1:0.075, heavy?0.28:0.2, 'highpass', 900, 380);
  },
  crack(){
    noise(0.13, 0.25, 'bandpass', 1600, 360);
    tone('square', 220, 72, 0.1, 0.17);
  },
  strike(){
    tone('sine', 130, 34, 0.22, 0.34);
    noise(0.16, 0.24, 'bandpass', 1200, 300);
    tone('triangle', 660, 880, 0.12, 0.12, 0.04);
  },
  quake(){
    tone('sawtooth', 92, 28, 0.36, 0.28);
    noise(0.32, 0.28, 'lowpass', 420, 90);
  },
  hiss(){
    noise(0.45, 0.14, 'highpass', 2400, 1200);
  },
  cannon(){
    tone('sine', 135, 34, 0.22, 0.32);
    noise(0.18, 0.24, 'lowpass', 620, 140);
  },
  heart(){
    [587.3, 880, 1174.6].forEach((f,i)=>tone('sine', f, f, 0.14, 0.15, i*0.06));
  },
  creak(){ tone('sawtooth', 160, 95, 0.14, 0.09); },
  thud(heavy){
    tone('sine', heavy?95:115, 30, heavy?0.22:0.15, heavy?0.32:0.22);
    noise(0.11, heavy?0.18:0.12, 'lowpass', 380, 120);
  },
  hurt(){
    tone('sawtooth', 240, 82, 0.18, 0.18);
    noise(0.1, 0.14, 'bandpass', 700, 220);
  },
  splash(){
    noise(0.32, 0.22, 'bandpass', 1300, 260);
    tone('sine', 340, 140, 0.16, 0.12, 0.03);
    tone('sine', 420, 620, 0.09, 0.07, 0.12);
  },
  star(){
    starStreak = (time - lastStarT < 2.0) ? Math.min(starStreak + 1, 6) : 0;
    lastStarT = time;
    const mul = Math.pow(1.06, starStreak);
    tone('triangle', 880*mul, 920*mul, 0.09, 0.15);
    tone('sine', 1320*mul, 1360*mul, 0.14, 0.13, 0.055);
  },
  checkpoint(){
    [523.25, 659.25, 783.99, 1046.5].forEach((f,i)=>tone('triangle', f, f, i===3?0.24:0.1, 0.15, i*0.075));
  },
  go(){
    [587.3, 880].forEach((f,i)=>tone('triangle', f, f*1.02, 0.12, 0.16, i*0.08));
  },
  halt(){
    [146.8, 220, 293.7].forEach(f=>tone('sawtooth', f, f*0.97, 0.36, 0.11));
    noise(0.14, 0.16, 'lowpass', 500, 180);
  },
  charge(){ tone('sawtooth', 310, 540, 0.16, 0.12); },
  slash(){
    noise(0.15, 0.18, 'bandpass', 4200, 1600);
    tone('sine', 2400, 3400, 0.11, 0.08);
  },
  page(){ noise(0.08, 0.1, 'highpass', 2400, 900); tone('triangle', 440, 620, 0.07, 0.08); },
  boom(){
    tone('sine', 120, 24, 0.55, 0.38);
    noise(0.6, 0.32, 'lowpass', 750, 90);
    noise(0.25, 0.2, 'bandpass', 1800, 400, 0.05);
  },
  win(){
    [523.25, 659.25, 783.99, 1046.5].forEach((f,i)=>tone('triangle', f, f, i===3?0.45:0.13, 0.16, i*0.11));
    tone('sine', 523.25, 523.25, 0.45, 0.1, 0.33);
  },
  over(){
    [329.6, 311.1, 293.7, 261.6].forEach((f,i)=>tone('sawtooth', f, i===3?f*0.92:f, i===3?0.45:0.17, 0.11, i*0.18));
  }
};

// ---------- procedural music (Web Audio nautical ragtime / jazz) ----------
const MUSIC_THEMES = {
  title: {
    stepDur: 0.23,
    bass: [130.8,0,196.0,0, 146.8,0,196.0,0, 164.8,0,196.0,0, 146.8,196.0,130.8,0],
    lead: [523.3,0,659.3,784.0, 659.3,0,587.3,523.3, 659.3,0,784.0,880.0, 784.0,659.3,523.3,0],
    leadType: 'triangle', vol: 0.045
  },
  day: {
    stepDur: 0.205,
    bass: [130.8,196.0,164.8,196.0, 174.6,220.0,196.0,146.8, 130.8,196.0,164.8,220.0, 196.0,164.8,146.8,196.0],
    lead: [523.3,659.3,784.0,0, 880.0,784.0,659.3,587.3, 523.3,0,659.3,784.0, 659.3,587.3,523.3,0],
    leadType: 'triangle', vol: 0.048
  },
  night: {
    stepDur: 0.25,
    bass: [110.0,0,130.8,0, 146.8,0,164.8,0, 130.8,0,123.5,0, 110.0,0,164.8,0],
    lead: [440.0,0,523.3,0, 659.3,587.3,523.3,0, 493.9,0,440.0,392.0, 440.0,0,0,0],
    leadType: 'sine', vol: 0.044
  },
  boss: {
    stepDur: 0.175,
    bass: [110.0,110.0,220.0,110.0, 130.8,130.8,261.6,130.8, 146.8,146.8,293.7,146.8, 164.8,146.8,130.8,123.5],
    lead: [440.0,0,523.3,493.9, 440.0,0,659.3,0, 587.3,523.3,493.9,440.0, 659.3,0,622.3,0],
    leadType: 'sawtooth', vol: 0.042
  }
};
let musicAcc = 0, musicStep = 0, lastMood = '';
function getMusicMood(){
  if(muted || musicMuted || adPlaying || !actx || state==='pause' || state==='win' || state==='over' || state==='winning') return null;
  if(state==='title' || state==='rack' || state==='intro' || state==='stamps') return 'title';
  if(arenaLocked || miniLocked) return 'boss';
  if(P && P.x >= 6000 && P.x < 8000) return 'night';
  return 'day';
}
function tickMusic(dt){
  const mood = getMusicMood();
  if(!mood){ lastMood = ''; return; }
  if(mood !== lastMood){ lastMood = mood; musicAcc = 0; musicStep = 0; }
  const th = MUSIC_THEMES[mood];
  musicAcc += dt;
  if(musicAcc < th.stepDur) return;
  musicAcc -= th.stepDur;
  const i = musicStep % th.bass.length;
  musicStep++;
  const bf = th.bass[i], lf = th.lead[i];
  if(bf) tone('triangle', bf, bf*0.99, th.stepDur*0.85, th.vol*1.25, 0, true);
  if(lf) tone(th.leadType, lf, lf, th.stepDur*0.75, mood==='boss' ? th.vol*0.75 : th.vol, 0, true);
  // Crisp comic snare brush on offbeats (and driving march hits in boss mood)
  if(i % 2 === 1) noise(0.045, mood==='boss' ? 0.045 : 0.025, 'highpass', 2600, 1400, 0, true);
  if(mood==='boss' && i % 4 === 0) tone('sine', 95, 38, 0.09, 0.08, 0, true);
}

// ---------- Gamepad API polling ----------
const gpPrev = {jump:false, punch:false, pause:false, left:false, right:false};
function pollGamepad(){
  if(adPlaying || !navigator.getGamepads) return;
  const pads = navigator.getGamepads();
  let gp = null;
  for(let i=0;i<pads.length;i++){ if(pads[i] && pads[i].connected){ gp = pads[i]; break; } }
  if(!gp) return;
  const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
  const b = (i)=>!!(gp.buttons[i] && gp.buttons[i].pressed);
  const gLeft = ax < -0.35 || b(14);
  const gRight = ax > 0.35 || b(15);
  const gUp = ay < -0.45 || b(12);
  const gJump = b(0);
  const gPunch = b(2) || b(1);
  const gPause = b(9);
  if(gLeft || gRight || gJump || gPunch || gPause) unlockAudio();
  if(state==='play'){
    keys.left = gLeft; keys.right = gRight; keys.up = gUp;
    if(gJump && !gpPrev.jump) jumpPressed = 0.12;
    if(gPunch && !gpPrev.punch) punchPressed = 0.15;
    keys.jump = gJump; keys.punch = gPunch;
  } else if(state==='rack'){
    if(gLeft && !gpPrev.left){ rackSel = Math.max(0, rackSel-1); sfx.page(); }
    if(gRight && !gpPrev.right){ rackSel = Math.min(ISSUES.length-1, rackSel+1); sfx.page(); }
    if((gJump && !gpPrev.jump) || (gPause && !gpPrev.pause)) selectIssue(rackSel);
  } else if(state==='over' && lock<=0){
    if(gJump && !gpPrev.jump) retryCheckpoint();
  } else if(state==='win' && lock<=0){
    if(gJump && !gpPrev.jump){ if(curIssueIdx+1<ISSUES.length) selectIssue(curIssueIdx+1); else state='rack'; }
  } else if((gJump && !gpPrev.jump) || (gPunch && !gpPrev.punch)){
    anyPressed = true;
  }
  if(gPause && !gpPrev.pause && (state==='play' || state==='pause')) togglePause();
  gpPrev.jump = gJump; gpPrev.punch = gPunch; gpPrev.pause = gPause; gpPrev.left = gLeft; gpPrev.right = gRight;
}

// ---------- input & UI hitboxes ----------
const keys = {left:false,right:false,jump:false,punch:false,up:false};
const kmap = {ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump',KeyX:'punch',KeyJ:'punch',KeyZ:'punch'};
let jumpPressed = 0, punchPressed = 0, anyPressed = false, upperPressed = false; // upperPressed: UPPER button tapped, uppercut waiting on the next punch
let uiButtons = [];

function canvasCoords(e){
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) * VW / r.width, y: (e.clientY - r.top) * VH / r.height };
}
addEventListener('keydown', e=>{
  unlockAudio();
  if(e.code==='KeyM' && !e.repeat){ toggleMute(); return; }
  if(e.code==='ArrowUp' || e.code==='KeyW') keys.up = true;
  if((e.code==='Escape' || e.code==='KeyP') && !e.repeat){
    if(state==='play' || state==='pause'){ togglePause(); e.preventDefault(); return; }
    if(state==='intro'){ introStep = 4; startPlay(); e.preventDefault(); return; }
  }
  if(state==='stamps' && !e.repeat){
    if(e.code==='Escape' || e.code==='Backspace' || e.code==='Enter' || e.code==='Space'){ state = 'rack'; sfx.page(); e.preventDefault(); return; }
  }
  if(state==='rack' && !e.repeat){
    if(e.code==='ArrowLeft' || e.code==='KeyA'){ rackSel = Math.max(0, rackSel-1); sfx.page(); e.preventDefault(); return; }
    if(e.code==='ArrowRight' || e.code==='KeyD'){ rackSel = Math.min(ISSUES.length-1, rackSel+1); sfx.page(); e.preventDefault(); return; }
    if(e.code==='Space' || e.code==='Enter'){ selectIssue(rackSel); e.preventDefault(); return; }
    return;
  }
  if(state==='pause' && !e.repeat){
    if(e.code==='KeyR'){ retryCheckpoint(); e.preventDefault(); return; }
    if(e.code==='KeyN'){ startPlay(); e.preventDefault(); return; }
    if(e.code==='KeyC'){ state='rack'; e.preventDefault(); return; }
    if(e.code==='Space' || e.code==='Enter'){ state='play'; e.preventDefault(); return; }
    return;
  }
  if(state==='over' && lock<=0 && !e.repeat){
    if(e.code==='KeyR'){ startPlay(); e.preventDefault(); return; }
    if(e.code==='Space' || e.code==='Enter'){ retryCheckpoint(); e.preventDefault(); return; }
    return;
  }
  if(state==='win' && lock<=0 && !e.repeat){
    if(e.code==='Space' || e.code==='Enter'){
      if(curIssueIdx + 1 < ISSUES.length) selectIssue(curIssueIdx + 1);
      else state = 'rack';
      e.preventDefault(); return;
    }
    if(e.code==='KeyR'){ startPlay(); e.preventDefault(); return; }
    return;
  }
  const k=kmap[e.code];
  if(!e.repeat) anyPressed = true;
  if(!k) return; e.preventDefault();
  if(!keys[k]){ if(k==='jump') jumpPressed = 0.12; if(k==='punch') punchPressed = 0.15; }
  keys[k]=true;
});
addEventListener('keyup', e=>{
  if(e.code==='ArrowUp' || e.code==='KeyW') keys.up = false;
  const k=kmap[e.code]; if(k) keys[k]=false;
});
function bindBtn(id, k){
  const el = document.getElementById(id); const ptrs = new Set();
  const upd = ()=>{ const on = ptrs.size>0; if(on && !keys[k]){ if(k==='jump') jumpPressed=0.12; if(k==='punch') punchPressed=0.15; }
    keys[k]=on; el.classList.toggle('on',on); };
  el.addEventListener('pointerdown', e=>{e.preventDefault(); unlockAudio(); anyPressed=true; el.setPointerCapture(e.pointerId); ptrs.add(e.pointerId); upd();});
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev, e=>{ptrs.delete(e.pointerId); upd();}));
}
bindBtn('bLeft','left'); bindBtn('bRight','right'); bindBtn('bJump','jump'); bindBtn('bPunch','punch');
// Touch uppercut: holds "up" and fires a punch, the same move as ↑ + POW on a keyboard.
(()=>{
  const el = document.getElementById('bUpper'); if(!el) return; const ptrs = new Set();
  const upd = ()=>{ const on = ptrs.size>0; if(on && !keys.up){ punchPressed = 0.15; upperPressed = true; } keys.up = on; el.classList.toggle('on', on); };
  el.addEventListener('pointerdown', e=>{e.preventDefault(); unlockAudio(); anyPressed=true; el.setPointerCapture(e.pointerId); ptrs.add(e.pointerId); upd();});
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev, e=>{ptrs.delete(e.pointerId); upd();}));
})();
cv.addEventListener('pointerdown', e=>{
  unlockAudio();
  const pt = canvasCoords(e);
  for(const b of uiButtons){
    if(pt.x>=b.x && pt.x<=b.x+b.w && pt.y>=b.y && pt.y<=b.y+b.h){ b.fn(); return; }
  }
  anyPressed = true;
});

// ---------- active issue & level state ----------
let curIssueIdx = 0, rackSel = 0, introStep = 1;
let ISSUE = null, PANELS = [], WORLD_W = 12000;
let solids = [], MOVERS = [], crumbles = [], rollBarrels = [], breakCrates = [], punchBarrels = [], pickups = [], shockwaves = [], barrelSpawners = [], steamVents = [], cannonSpawners = [], cannonballs = [];
let P, enemies, boss, stars, npcs, fx, checkpoint, camX, state, lives, starCount, totalStars, panelSeen, shake, arenaLocked, miniLocked, miniCleared, cameo, time, winT, hitStop, koCount, speedLineT = 0, goBannerT = 0, lockWarnT = 0;
let bossWaveIdx = 0, bossTookHit = false, stampToast = null;
let bestRuns = {};
try { bestRuns = JSON.parse(localStorage.getItem('graphite_bay_best_v2') || '{}') || {}; } catch { bestRuns = {}; }
const STAMP_DEFS = [
  {id:'first_issue',   title:'FIRST EDITION',    desc:'Clear any comic issue'},
  {id:'trilogy',       title:'FULL ANTHOLOGY',   desc:'Clear Issues #1, #2, and #3'},
  {id:'untouchable',   title:'UNTOUCHABLE',      desc:'Beat any boss without taking a hit'},
  {id:'return_sender', title:'RETURN TO SENDER', desc:'Hit a foe with a deflected cannonball'},
  {id:'bowling',       title:'BOWLING CHAMP',    desc:'Bowl over 2 foes with one barrel'},
  {id:'speed_reader',  title:'SPEED READER',     desc:'Clear Issues #1–#3 in under 2:30'},
  {id:'mint_cond',     title:'MINT CONDITION',   desc:'Earn a MINT grade on any issue'},
  {id:'boss_rush',     title:'ANNUAL CHAMPION',  desc:'Clear the Boss Rush Annual Special'},
];
let earnedStamps = {};
try { earnedStamps = JSON.parse(localStorage.getItem('graphite_bay_stamps_v1') || '{}') || {}; } catch { earnedStamps = {}; }
function stampCount(){ return STAMP_DEFS.filter(s => earnedStamps[s.id]).length; }
function awardStamp(id){
  if(earnedStamps[id]) return;
  const def = STAMP_DEFS.find(s => s.id === id);
  if(!def) return;
  earnedStamps[id] = true;
  try { localStorage.setItem('graphite_bay_stamps_v1', JSON.stringify(earnedStamps)); } catch {}
  stampToast = {title: def.title, desc: def.desc, t: 3.8};
  sfx.checkpoint();
}
function curBossDef(){
  return (ISSUE && ISSUE.bossWaves) ? ISSUE.bossWaves[bossWaveIdx] : ISSUE.boss;
}
function spawnBossFromDef(bd){
  boss = {
    type: bd.type, name: bd.name, enragedName: bd.enragedName,
    x: bd.x, y: GROUND, dir: -1, hp: bd.hp, max: bd.hp, phase: 1,
    mode: 'walk', t: 0, vx: 0, vy: 0, anim: 0, stun: 0, flash: 0,
    dead: false, ko: 0, hface: 1, hitP: false, slashSfx: false,
    chargesLeft: 0, barrelCd: 2.5, hitsTaken: 0, poise: 0,
  };
  bossTookHit = false;
}

function loadIssue(idx){
  curIssueIdx = Math.max(0, Math.min(ISSUES.length - 1, idx));
  ISSUE = ISSUES[curIssueIdx];
  PANELS = ISSUE.panels;
  WORLD_W = ISSUE.worldW;
  PAT = PANELS.map(p => dots(p.dot, 2.6, 13));
  PAT.dark = dots('rgba(0,0,0,.10)', 2, 12);
  PAT.cover = dots(ISSUE.coverDot || '#f5c518', 3, 14);
  buildSolids();
}

function selectIssue(idx){
  loadIssue(idx);
  introStep = 1;
  state = 'intro';
  sfx.page();
}

function buildSolids(){
  solids = ISSUE.groundSegs.map(([a,b])=>({x:a,y:GROUND,w:b-a,h:VH-GROUND+60,kind:'ground'}))
    .concat(ISSUE.plats.map(([x,y,w,h])=>({x,y,w,h,kind:'plank'})))
    .concat(ISSUE.crates.map(([x,l])=>({x,y:GROUND-CR*(l+1),w:CR,h:CR,kind:'crate'})))
    .concat(ISSUE.barrels.map(([x])=>({x,y:GROUND-78,w:62,h:78,kind:'barrel'})));
}

function makeEnemy(def){
  const enf = def.kind === 'enforcer';
  const panelIdx = Math.max(0, Math.min(PANELS.length - 1, Math.floor(def.x / 1000)));
  const px0 = panelIdx * 1000 + 28, px1 = (panelIdx + 1) * 1000 - 28;
  return Object.assign({
    kind: 'brute',
    panelIdx,
    hp: enf ? 4 : 3,
    maxHp: enf ? 4 : 3,
    vx: 0, vy: 0, stun: 0, dead: false, anim: 0, angry: false,
    flash: 0, ko: 0, hface: 1,
    atkMode: 'idle', atkT: 0, atkCd: 0.4, hitP: false,
    hitsTaken: 0, poise: 0,
    arena: def.arena || null,
    bossBar: def.bossBar || false,
    name: def.name || (enf ? 'ENFORCER' : 'BRUTE'),
  }, def, {
    min: Math.max(px0, def.min),
    max: Math.min(px1, def.max),
  });
}
function panelEnemiesLeft(pi){
  return enemies.filter(e => !e.dead && e.panelIdx === pi).length;
}

function reset(full){
  MOVERS = ISSUE.movers.map(m => Object.assign({dx:0, dy:0}, m));
  crumbles = ISSUE.crumbles.map(([x,y,w,h]) => ({x, y, w, h, kind:'crumble', state:'solid', t:0}));
  rollBarrels = [];
  pickups = [];
  shockwaves = [];
  cannonballs = [];
  barrelSpawners = ISSUE.barrelSpawners.map(s => Object.assign({}, s));
  cannonSpawners = (ISSUE.cannonSpawners || []).map(s => Object.assign({}, s));
  steamVents = (ISSUE.steamVents || []).map(v => Object.assign({t: v.phase||0, state:'idle', hissed:false}, v));
  hitStop = 0;

  if(full){
    lives = 3; starCount = 0; koCount = 0;
    checkpoint = {x:110}; panelSeen = -1;
    stars = ISSUE.stars.map(([x,y])=>({x,y,got:false}));
    totalStars = stars.length;
    breakCrates = (ISSUE.breakCrates || []).map(([x, yBot, loot]) => ({x:x-34, y:yBot-68, w:68, h:68, loot:loot||'star', broken:false}));
    punchBarrels = (ISSUE.punchBarrels || []).map(([x, yBot]) => ({x, y:yBot, launched:false}));
    enemies = ISSUE.enemies.map(e => makeEnemy(e));
    bossWaveIdx = 0;
    spawnBossFromDef(curBossDef());
    npcs = ISSUE.npcs.map(n => Object.assign({}, n));
    arenaLocked = false; miniLocked = false; miniCleared = false;
    cameo = {active:false, done:false, x:ISSUE.miniArena.cameoX, t:0};
    time = 0;
  } else {
    // Respawning at checkpoint: reset active locked arena cleanly
    if(arenaLocked && !boss.dead){
      const bd = curBossDef();
      arenaLocked = false;
      boss.x = bd.x; boss.y = GROUND; boss.hp = boss.max; boss.phase = 1;
      boss.mode = 'walk'; boss.t = 0; boss.stun = 0; boss.vx = 0; boss.vy = 0;
      bossTookHit = false;
    }
    if(miniLocked && !miniCleared){
      miniLocked = false;
      const origMini = ISSUE.enemies.filter(e => e.arena === 'mini');
      let mi = 0;
      enemies.forEach(e => {
        if(e.arena === 'mini'){
          const src = origMini[mi++] || origMini[0];
          e.dead = false; e.hp = e.maxHp; e.stun = 0; e.ko = 0; e.atkMode = 'idle'; e.atkT = 0;
          e.x = src.x; e.y = src.y; e.vx = 0; e.vy = 0;
        }
      });
    }
  }
  P = {
    x:checkpoint.x, y:GROUND-120, vx:0, vy:0, w:38, h:84, face:1,
    onGround:false, coyote:0, jumpsLeft:2,
    punch:0, punchCd:0, punchType:'jab', combo:0, comboT:0,
    hurt:0, anim:0, hitList:new Set(), ride:null
  };
  fx = []; shake = 0;
  camX = Math.max(0, P.x - VW*0.35);
}

function retryCheckpoint(){ lives = 3; reset(false); state = 'play'; }
function startPlay(){ reset(true); state = 'play'; }

// ---------- physics helpers ----------
function overlap(a,b){return a.x<b.x+b.w && a.x+a.w>b.x && a.y<b.y+b.h && a.y+a.h>b.y;}
function allSolids(){
  const s = solids.concat(MOVERS).concat(crumbles.filter(c=>c.state!=='gone'));
  const bdWall = curBossDef();
  if(arenaLocked) s.push({x:bdWall.x0-10,y:0,w:10,h:VH},{x:bdWall.x1,y:0,w:10,h:VH});
  else if(miniLocked) s.push({x:ISSUE.miniArena.x0-10,y:0,w:10,h:VH},{x:ISSUE.miniArena.x1,y:0,w:10,h:VH});
  else {
    s.push({x:-10,y:0,w:10,h:VH},{x:WORLD_W,y:0,w:10,h:VH});
    if(P){
      const curP = Math.max(0, Math.min(PANELS.length - 1, Math.floor(P.x / 1000)));
      if(curP < PANELS.length - 1 && panelEnemiesLeft(curP) > 0){
        s.push({x:(curP + 1)*1000 - 11, y:0, w:22, h:VH, kind:'panelLock'});
      }
    }
  }
  return s;
}
function isOneWay(s){ return s.kind==='plank' || s.kind==='crumble' || s.vx!==undefined || s.vy!==undefined; }
function moveBody(b, dt){
  const box = ()=>({x:b.x-b.w/2, y:b.y-b.h, w:b.w, h:b.h});
  const S_ = allSolids();
  b.x += b.vx*dt;
  for(const s of S_){ if(isOneWay(s)) continue; const r = box(); if(overlap(r,s)){ if(b.vx>0) b.x = s.x - b.w/2; else if(b.vx<0) b.x = s.x+s.w + b.w/2; b.vx = 0; b.hitWall = true; } }
  const prevY = b.y;
  b.y += b.vy*dt; b.onGround = false; b.ride = null;
  for(const s of S_){
    const r = box();
    if(!overlap(r,s)) continue;
    if(isOneWay(s)){
      if(b.vy>=0 && prevY <= s.y + 12){ b.y = s.y; b.onGround = true; b.vy = 0; if(s.vx!==undefined || s.vy!==undefined || s.kind==='crumble') b.ride = s; }
    } else {
      if(b.vy>0){ b.y = s.y; b.onGround = true; }
      else if(b.vy<0){ b.y = s.y+s.h+b.h; }
      b.vy = 0;
    }
  }
}
function groundAhead(e, dir){
  const fx_ = e.x + dir*26, fy = e.y + 4;
  return allSolids().some(s=> fx_>=s.x && fx_<=s.x+s.w && fy>=s.y && fy<=s.y+s.h);
}

// ---------- effects ----------
const WORDS_HIT = ['POW!','BAM!','WHAM!','BONK!','THWACK!','SOCK!'];
function word(text, x, y, col, size){ fx.push({type:'word', text, x, y, col: col||'#ffd23f', size: size||46, t:0, life:0.75, rot:(Math.random()-0.5)*0.45}); }
function burst(x,y){ fx.push({type:'burst', x, y, t:0, life:0.3}); }
function bubble(text, x, y, life){ fx.push({type:'bubble', text, x, y, t:0, life: life||2.4}); }
function splinters(x, y){
  for(let i=0;i<7;i++){
    fx.push({type:'splinter', x, y, vx:(Math.random()-0.5)*340, vy:-180-Math.random()*240, rot:Math.random()*6, vr:(Math.random()-0.5)*14, t:0, life:0.55});
  }
}
function puff(x, y, n, col){
  for(let i=0;i<(n||4);i++){
    fx.push({type:'puff', x:x+(Math.random()-0.5)*22, y:y-(Math.random()*6), vx:(Math.random()-0.5)*95, vy:-25-Math.random()*55, r:7+Math.random()*7, col:col||'#fffdf5', t:0, life:0.38});
  }
}
function splashFx(x, y){
  for(let i=0;i<10;i++){
    fx.push({type:'drop', x:x+(Math.random()-0.5)*24, y, vx:(Math.random()-0.5)*240, vy:-220-Math.random()*220, r:4+Math.random()*4, t:0, life:0.55});
  }
}

// ---------- update ----------
function update(dt){
  time += dt;
  if(state!=='play'){ return; }
  if(hitStop > 0){ hitStop = Math.max(0, hitStop - dt); return; }

  jumpPressed = Math.max(0, jumpPressed-dt); punchPressed = Math.max(0, punchPressed-dt); if(punchPressed===0) upperPressed = false;

  // movers
  for(const m of MOVERS){
    const ox = m.x, oy = m.y;
    if(m.vx){ m.x += m.vx*dt; if(m.x<m.x0||m.x>m.x1){ m.vx*=-1; m.x = Math.max(m.x0,Math.min(m.x1,m.x)); } }
    if(m.vy){ m.y += m.vy*dt; if(m.y<m.y0||m.y>m.y1){ m.vy*=-1; m.y = Math.max(m.y0,Math.min(m.y1,m.y)); } }
    m.dx = m.x - ox; m.dy = m.y - oy;
  }

  // crumbling pier planks
  for(const c of crumbles){
    if(c.state==='shake'){ c.t += dt; if(c.t >= 0.70){ c.state='gone'; c.t=0; } }
    else if(c.state==='gone'){ c.t += dt; if(c.t >= 3.0){ c.state='solid'; c.t=0; } }
  }

  // player movement
  const acc = P.onGround ? 2200 : 1400, maxV = 240;
  const dir = (keys.right?1:0) - (keys.left?1:0);
  if(P.punch>0 && P.onGround && P.punchType!=='uppercut') P.vx *= 0.8;
  else if(dir){ P.vx += dir*acc*dt; P.vx = Math.max(-maxV, Math.min(maxV, P.vx)); P.face = dir; }
  else { const f = (P.onGround?2400:600)*dt; P.vx = Math.abs(P.vx)<f ? 0 : P.vx - Math.sign(P.vx)*f; }
  if(P.ride){
    if(P.ride.dx) P.x += P.ride.dx;
    if(P.ride.dy) P.y += P.ride.dy;
    if(P.ride.kind==='crumble' && P.ride.state==='solid'){
      P.ride.state = 'shake'; P.ride.t = 0;
      word('CREAK!', P.ride.x+P.ride.w/2, P.ride.y-20, '#e8dcc0', 26); sfx.creak();
    }
  }
  if(P.onGround){ P.coyote = 0.1; P.jumpsLeft = 2; }
  else { P.coyote = Math.max(0, P.coyote-dt); }
  if(jumpPressed>0 && P.coyote>0){
    P.vy = -640; P.coyote = 0; P.jumpsLeft = 1; jumpPressed = 0;
    puff(P.x, P.y, 4);
    word(Math.random()<.5?'BOING!':'HUP!', P.x, P.y-20, '#8fe3ff', 26); sfx.jump();
  } else if(jumpPressed>0 && P.jumpsLeft>0){
    P.vy = -590; P.jumpsLeft = 0; P.airT = 0; jumpPressed = 0;
    burst(P.x, P.y-8); puff(P.x, P.y-4, 5, '#d8f4ff');
    word(Math.random()<.5?'HOP!':'WHOOSH!', P.x, P.y-24, '#8fe3ff', 24); sfx.doubleJump();
  }
  if(!keys.jump && P.vy < -250) P.vy = -250;
  P.vy = Math.min(P.vy + 1750*dt, 1100);
  const wasOnGround = P.onGround;
  P.hitWall = false;
  moveBody(P, dt);
  if(!wasOnGround && P.onGround) puff(P.x, P.y, 5);
  // Remind player if bumping into a locked panel gutter
  lockWarnT = Math.max(0, lockWarnT - dt);
  goBannerT = Math.max(0, goBannerT - dt);
  const curPNow = Math.max(0, Math.min(PANELS.length - 1, Math.floor(P.x / 1000)));
  const remHere = panelEnemiesLeft(curPNow);
  if(remHere > 0 && curPNow < PANELS.length - 1 && P.x >= (curPNow+1)*1000 - 38 && keys.right && lockWarnT <= 0){
    lockWarnT = 1.4;
    word('KO '+remHere+(remHere===1?' FOE!':' FOES!'), P.x - 20, P.y - 110, '#ff8a7a', 34);
  }

  P.punchCd = Math.max(0, P.punchCd-dt); P.hurt = Math.max(0, P.hurt-dt);
  P.comboT = Math.max(0, P.comboT-dt); if(P.comboT <= 0) P.combo = 0;
  P.airT = P.onGround ? 0 : (P.airT||0) + dt;

  // Phase 2 Combat: 3-hit combo, Uppercut (↑ + POW), Air Punch
  if(punchPressed>0 && P.punchCd===0){
    punchPressed = 0; P.hitList.clear();
    const wantUpper = keys.up || upperPressed; upperPressed = false;
    if(!P.onGround){
      P.punchType = 'air'; P.punch = 0.28; P.punchCd = 0.36;
      P.vx = P.face * 290; P.vy = Math.min(P.vy, -90);
      sfx.swing(false);
    } else if(wantUpper){
      P.punchType = 'uppercut'; P.punch = 0.32; P.punchCd = 0.44;
      P.vy = -280; P.combo = 0;
      word('UPPERCUT!', P.x + P.face*24, P.y-108, '#8fe3ff', 30);
      sfx.uppercut();
    } else {
      P.combo = (P.comboT > 0 && P.combo < 3) ? P.combo + 1 : 1;
      P.comboT = 0.68;
      if(P.combo === 3){
        P.punchType = 'haymaker'; P.punch = 0.36; P.punchCd = 0.48;
        P.vx = P.face * 150;
        sfx.swing(true);
      } else {
        P.punchType = P.combo === 2 ? 'cross' : 'jab';
        P.punch = 0.26; P.punchCd = 0.30;
        sfx.swing(false);
      }
    }
  }
  if(P.punch>0){
    P.punch -= dt;
    const active = (P.punchType==='haymaker') ? (P.punch < 0.26 && P.punch > 0.06) : (P.punch < 0.20 && P.punch > 0.04);
    if(active){
      let hb;
      if(P.punchType==='uppercut'){
        hb = {x: P.face>0 ? P.x-8 : P.x-54, y:P.y-126, w:62, h:112};
      } else {
        const reach = P.punchType==='haymaker' ? 84 : (P.punchType==='cross' ? 76 : 70);
        hb = {x: P.face>0 ? P.x+4 : P.x-reach-4, y:P.y-82, w:reach, h:50};
      }
      // Hit enemies & boss
      for(const e of enemies.concat([boss])){
        if(e.dead || P.hitList.has(e)) continue;
        if(e.arena==='mini' && !miniLocked) continue;
        if(e===boss && !arenaLocked) continue;
        const eb = e===boss ? {x:e.x-30,y:e.y-96,w:60,h:96} : {x:e.x-30,y:e.y-88,w:60,h:88};
        if(overlap(hb, eb)){ P.hitList.add(e); hitEnemy(e, P.face, P.punchType); }
      }
      // Smash breakable loot crates!
      for(const c of breakCrates){
        if(c.broken) continue;
        if(overlap(hb, c)){
          c.broken = true; hitStop = 0.035; shake = 0.14;
          splinters(c.x+c.w/2, c.y+c.h/2);
          burst(c.x+c.w/2, c.y+c.h/2);
          word('CRACK!', c.x+c.w/2, c.y-12, '#ffe98a', 36); sfx.crack();
          pickups.push({x:c.x+c.w/2, y:c.y+10, vx:(Math.random()-0.5)*70, vy:-320, kind:c.loot, got:false, t:0});
        }
      }
      // Launch sitting punchable barrels into enemies!
      for(const pb of punchBarrels){
        if(pb.launched) continue;
        const bb = {x:pb.x-32, y:pb.y-74, w:64, h:74};
        if(overlap(hb, bb)){
          pb.launched = true; hitStop = 0.03; shake = 0.14;
          word('ROLL OUT!', pb.x, pb.y-80, '#ffd23f', 34); sfx.crack();
          rollBarrels.push({x:pb.x, y:pb.y, vx:P.face*370, vy:0, rot:0, minX:Math.max(0,pb.x-950), maxX:Math.min(WORLD_W,pb.x+950), friendly:true, dead:false});
        }
      }
      // Reverse incoming rolling barrels into friendly bowling barrels!
      for(const b of rollBarrels){
        if(b.dead || b.friendly) continue;
        const bb = {x:b.x-28, y:b.y-54, w:56, h:54};
        if(overlap(hb, bb)){
          b.friendly = true; b.vx = P.face * 370;
          b.minX = Math.max(0, b.x-900); b.maxX = Math.min(WORLD_W, b.x+900);
          hitStop = 0.035; shake = 0.16;
          burst(b.x, b.y-26); word('RETURN!', b.x, b.y-54, '#7CFC9A', 38); sfx.crack();
        }
      }
      // Punch incoming cannonballs right back (RETURN TO SENDER!)
      for(const cb of cannonballs){
        if(cb.dead || cb.friendly) continue;
        const cbb = {x:cb.x-24, y:cb.y-24, w:48, h:48};
        if(overlap(hb, cbb)){
          cb.friendly = true; cb.vx = P.face * 450;
          cb.minX = Math.max(0, cb.x-950); cb.maxX = Math.min(WORLD_W, cb.x+950);
          hitStop = 0.045; shake = 0.2;
          burst(cb.x, cb.y); word('RETURN TO SENDER!', cb.x, cb.y-42, '#7CFC9A', 38); sfx.strike();
        }
      }
    }
  }
  P.anim += Math.abs(P.vx)*dt*0.045;
  if(P.y > VH + 120){ loseLife(true); return; }

  // loot pickups (Stars & Hearts from broken crates)
  for(const pk of pickups){
    if(pk.got) continue;
    pk.t += dt;
    pk.vy = Math.min(pk.vy + 1400*dt, 800);
    pk.x += pk.vx*dt; pk.y += pk.vy*dt;
    // bounce on ground/planks
    for(const s of solids){
      if(pk.x >= s.x && pk.x <= s.x+s.w && pk.y >= s.y && pk.y - pk.vy*dt <= s.y + 12 && pk.vy > 0){
        pk.y = s.y; pk.vy = -pk.vy * 0.4; pk.vx *= 0.7;
      }
    }
    if(pk.t > 0.18 && Math.abs(pk.x - P.x) < 34 && Math.abs(pk.y - (P.y-42)) < 54){
      pk.got = true;
      if(pk.kind === 'heart'){
        lives = Math.min(3, lives + 1);
        word('+1 HEART!', pk.x, pk.y-24, '#ff8a7a', 32); sfx.heart();
      } else {
        starCount++; totalStars++;
        word('★ BONUS!', pk.x, pk.y-24, '#ffd23f', 32); sfx.star();
      }
    }
  }
  pickups = pickups.filter(pk => !pk.got && pk.y < VH + 80);

  // rolling barrel spawners & barrels
  for(const sp of barrelSpawners){
    if(Math.abs(P.x - sp.x) > 950) continue;
    sp.t -= dt;
    if(sp.t <= 0){
      sp.t = sp.interval;
      rollBarrels.push({x:sp.x, y:GROUND, vx:sp.dir*185, vy:0, rot:0, minX:sp.minX, maxX:sp.maxX, friendly:false, dead:false});
    }
  }
  for(const b of rollBarrels){
    if(b.dead) continue;
    b.x += b.vx*dt;
    b.vy = Math.min(b.vy + 1750*dt, 1100);
    b.y += b.vy*dt;
    if(b.y >= GROUND){ b.y = GROUND; b.vy = 0; }
    b.rot += b.vx*dt*0.032;
    if(b.x < b.minX || b.x > b.maxX){ b.dead = true; continue; }

    if(b.friendly){
      // Friendly bowling barrel bowls over enemies for 2 DMG + STRIKE! (pierces up to 2 regular foes)
      const bb = {x:b.x-26, y:b.y-52, w:52, h:52};
      if(!b.hitSet) b.hitSet = new Set();
      for(const e of enemies.concat([boss])){
        if(e.dead || b.hitSet.has(e)) continue;
        if(e.arena==='mini' && !miniLocked) continue;
        if(e===boss && !arenaLocked) continue;
        const eb = {x:e.x-30, y:e.y-90, w:60, h:90};
        if(overlap(bb, eb)){
          b.hitSet.add(e);
          b.hits = (b.hits||0) + 1;
          if(b.hits >= 2) awardStamp('bowling');
          hitEnemy(e, Math.sign(b.vx)||1, 'barrel');
          if(e===boss || b.hits >= 2){ b.dead = true; splinters(b.x, b.y-26); break; }
        }
      }
    } else {
      const pb = {x:P.x-P.w/2, y:P.y-P.h, w:P.w, h:P.h};
      const bb = {x:b.x-22, y:b.y-46, w:44, h:46};
      if(P.hurt<=0 && overlap(pb, bb)){
        b.dead = true; splinters(b.x, b.y-26);
        hurtPlayer(Math.sign(P.x - b.x)||-1, 'BONK!');
      }
    }
  }
  rollBarrels = rollBarrels.filter(b=>!b.dead);

  // shockwaves (Foreman Ironjaw & Hammer enemy slams!)
  for(const sw of shockwaves){
    sw.x += sw.vx*dt; sw.t += dt;
    const bds = curBossDef();
    const minX = sw.minX !== undefined ? sw.minX : bds.x0;
    const maxX = sw.maxX !== undefined ? sw.maxX : bds.x1;
    const sy = sw.y !== undefined ? sw.y : GROUND;
    const sc = sw.scale || 1;
    if(sw.t > sw.life || sw.x < minX || sw.x > maxX){ sw.dead = true; continue; }
    const pb = {x:P.x-P.w/2, y:P.y-P.h, w:P.w, h:P.h};
    const sb = {x:sw.x-26*sc, y:sy-42*sc, w:52*sc, h:42*sc};
    if(P.hurt<=0 && overlap(pb, sb)){
      sw.dead = true;
      hurtPlayer(Math.sign(sw.vx)||-1, 'QUAKE!');
    }
  }
  shockwaves = shockwaves.filter(sw => !sw.dead);

  // timed steam vents (Issue #3)
  for(const v of steamVents){
    if(v.bossP2 && (!arenaLocked || boss.phase < 2 || boss.dead)){ v.state='idle'; continue; }
    v.t = (v.t + dt) % v.period;
    const blastStart = v.period - 1.0, warnStart = blastStart - 0.75;
    if(v.t >= blastStart){
      if(v.state !== 'blast'){ v.state = 'blast'; if(Math.abs(P.x - v.x) < 600) sfx.hiss(); }
      const pb = {x:P.x-P.w/2, y:P.y-P.h, w:P.w, h:P.h};
      const vb = {x:v.x-20, y:GROUND-125, w:40, h:125};
      if(P.hurt<=0 && overlap(pb, vb)) hurtPlayer(Math.sign(P.x-v.x)||-1, 'SCALD!');
    } else if(v.t >= warnStart){
      if(v.state !== 'warn'){ v.state = 'warn'; if(Math.abs(P.x - v.x) < 550) word('HISS!', v.x, GROUND-50, '#d8f4ff', 24); }
    } else {
      v.state = 'idle';
    }
  }

  // cannonball spawners & projectiles (Issue #3)
  for(const cs of cannonSpawners){
    if(Math.abs(P.x - cs.x) > 950) continue;
    cs.t -= dt;
    if(cs.t <= 0){
      cs.t = cs.interval;
      cannonballs.push({x:cs.x, y:cs.y, vx:cs.dir*245, minX:cs.minX, maxX:cs.maxX, friendly:false, dead:false});
      if(Math.abs(P.x - cs.x) < 750) sfx.cannon();
    }
  }
  for(const cb of cannonballs){
    if(cb.dead) continue;
    cb.x += cb.vx*dt;
    if(cb.x < cb.minX || cb.x > cb.maxX){ cb.dead = true; continue; }
    if(cb.friendly){
      const cbb = {x:cb.x-20, y:cb.y-20, w:40, h:40};
      for(const e of enemies.concat([boss])){
        if(e.dead) continue;
        if(e.arena==='mini' && !miniLocked) continue;
        if(e===boss && !arenaLocked) continue;
        const eb = {x:e.x-30, y:e.y-96, w:60, h:96};
        if(overlap(cbb, eb)){
          cb.dead = true; burst(cb.x, cb.y);
          hitEnemy(e, Math.sign(cb.vx)||1, 'cannon');
          break;
        }
      }
    } else {
      const pb = {x:P.x-P.w/2, y:P.y-P.h, w:P.w, h:P.h};
      const cbb = {x:cb.x-16, y:cb.y-16, w:32, h:32};
      if(P.hurt<=0 && overlap(pb, cbb)){
        cb.dead = true; burst(cb.x, cb.y);
        hurtPlayer(Math.sign(cb.vx)||-1, 'BOOM!');
      }
    }
  }
  cannonballs = cannonballs.filter(cb => !cb.dead);

  // enemies (Brutes + Enforcers with telegraphed attacks)
  for(const e of enemies){
    e.flash = Math.max(0,e.flash-dt);
    e.poise = Math.max(0,e.poise-dt);
    if(e.dead){ e.ko += dt; if(e.ko>3) continue;
      e.vy = Math.min(e.vy+1750*dt, 1100); e.vx *= e.onGround ? 0.85 : 1;
      const kb = {x:e.x,y:e.y,w:46,h:40,vx:e.vx,vy:e.vy}; moveBody(kb, dt); e.x=kb.x; e.y=kb.y; e.vy=kb.vy; e.onGround=kb.onGround;
      if(kb.onGround && !e.thud){ e.thud = true; word('THUD!', e.x, e.y-30, '#fffdf5', 30); shake = 0.12; sfx.thud(false); }
      continue; }
    if(e.arena==='mini' && !miniLocked) continue;

    const enf = e.kind === 'enforcer';
    const ham = e.kind === 'hammer';
    e.atkCd = Math.max(0, e.atkCd - dt);
    if(e.stun>0){ e.stun -= dt; e.vx *= 0.88; }
    else if(e.atkMode==='windup'){
      e.atkT += dt; e.vx = 0;
      const windDur = ham ? 0.56 : (enf ? 0.46 : 0.36);
      if(e.atkT >= windDur){
        e.atkMode = 'lunge'; e.atkT = 0; e.hitP = false;
        if(ham){
          e.vx = 0;
          shake = Math.max(shake, 0.22); sfx.quake();
          word('SMASH!', e.x + e.dir*42, e.y-108, '#ff8a4e', 34);
          for(let k=0;k<5;k++) fx.push({type:'puff', x:e.x+e.dir*52+(Math.random()-0.5)*28, y:e.y-6, vx:(Math.random()-0.5)*140, vy:-30-Math.random()*60, r:9+Math.random()*7, t:0, life:0.35});
          shockwaves.push({x:e.x+e.dir*52, y:e.y, vx:e.dir*320, t:0, life:0.55, scale:0.72, minX:Math.max(0, e.x-260), maxX:Math.min(ISSUE.worldW, e.x+260)});
        } else {
          e.vx = e.dir * (enf ? 315 : 265);
          sfx.charge();
        }
      }
    } else if(e.atkMode==='lunge'){
      e.atkT += dt;
      const lungeDur = ham ? 0.32 : (enf ? 0.52 : 0.24);
      if(!ham && !groundAhead(e, e.dir)){ e.vx = 0; e.atkT = lungeDur; }
      const lhb = ham
        ? {x: e.dir>0 ? e.x-6 : e.x-84, y:e.y-78, w:90, h:78}
        : {x: e.dir>0 ? e.x-10 : e.x-58, y:e.y-82, w:68, h:76};
      if(!e.hitP && P.hurt<=0 && overlap({x:P.x-P.w/2,y:P.y-P.h,w:P.w,h:P.h}, lhb)){
        e.hitP = true;
        hurtPlayer(e.dir, ham ? 'CLOBBER!' : (enf ? 'CRUSH!' : 'SMACK!'));
      }
      if(e.atkT >= lungeDur){
        e.atkMode = (enf || ham) ? 'recover' : 'idle';
        e.atkT = 0;
        e.atkCd = ham ? 1.35 : (enf ? 1.1 : 0.95);
      }
    } else if(e.atkMode==='recover'){
      e.atkT += dt; e.vx *= 0.85;
      if(e.atkT >= (ham ? 0.85 : 0.7)){ e.atkMode = 'idle'; e.atkT = 0; }
    } else {
      const dx = P.x - e.x, adx = Math.abs(dx), near = adx < (ham ? 320 : (enf ? 340 : 280)) && Math.abs(P.y-e.y) < 85;
      e.angry = near;
      if(near) e.dir = Math.sign(dx)||e.dir;
      const trigDist = ham ? 150 : (enf ? 190 : 105);
      if(near && adx < trigDist && e.atkCd <= 0 && (ham || groundAhead(e, e.dir))){
        e.atkMode = 'windup'; e.atkT = 0; e.vx = 0;
        word(ham ? 'HEAVE!' : (enf ? 'GRRR!' : 'HRRGH!'), e.x, e.y-115, '#ff8a7a', 28);
      } else {
        const sp = near ? (ham ? 105 : (enf ? 125 : 145)) : (ham ? 55 : 65);
        if((e.x<=e.min && e.dir<0) || (e.x>=e.max && e.dir>0) || !groundAhead(e,e.dir)){ if(!near) e.dir *= -1; e.vx = 0; }
        else e.vx = e.dir*sp;
      }
    }
    e.vy = Math.min(e.vy+1750*dt, 1100);
    const body = {x:e.x,y:e.y,w:46,h:84,vx:e.vx,vy:e.vy};
    moveBody(body, dt); e.x = body.x; e.y = body.y; e.vy = body.vy;
    e.anim += Math.abs(e.vx)*dt*0.045;
    if(e.y>VH+100){
      e.dead = true; koCount++;
      if(panelEnemiesLeft(e.panelIdx) === 0){ goBannerT = 2.0; word('GO! ▶', P.x+40, P.y-110, '#7CFC9A', 44); sfx.go(); }
    }
    touchHurt(e, {x:e.x-24,y:e.y-84,w:48,h:84});
  }

  // mid-issue mini-boss trigger (Panel 6) & cameo
  const ma = ISSUE.miniArena;
  if(!miniLocked && !miniCleared && P.x > ma.triggerX){
    miniLocked = true;
    cameo.active = true; cameo.x = ma.cameoX; cameo.t = 0;
    word(ma.shout, ma.x0 + 500, 240, '#ff5a4e', 66);
    bubble(ma.bubble, ma.cameoX - 60, GROUND-165, 3.4);
    shake = 0.35; sfx.halt();
  }
  if(cameo.active){
    cameo.t += dt;
    if(cameo.t > 1.3){ cameo.x += 340*dt; if(cameo.x > ma.x1 + 120){ cameo.active = false; cameo.done = true; } }
  }
  if(miniLocked && !miniCleared){
    const aliveMini = enemies.some(e => e.arena==='mini' && !e.dead);
    if(!aliveMini){
      miniLocked = false; miniCleared = true;
      word('GATE OPEN!', ma.x0 + 520, 250, '#7CFC9A', 58); shake = 0.25; sfx.checkpoint();
    }
  }

  // boss (Panel 12)
  updateBoss(dt);
  // stars
  for(const s of stars){ if(!s.got && Math.abs(s.x-P.x)<30 && Math.abs(s.y-(P.y-45))<50){ s.got = true; starCount++; word('★', s.x, s.y-10, '#ffd23f', 34); sfx.star(); } }
  // npcs
  for(const n of npcs){
    const close = Math.abs(P.x-n.x)<n.r;
    if(boss.dead && n.winText && !n.won && n.x>camX+20 && n.x<camX+VW-20){
      n.won = true;
      fx = fx.filter(f => f.type !== 'bubble');
      bubble(n.winText, n.x, GROUND-150, 3.4);
      n.t = 6.5;
    } else if(close && n.t<=0 && n.x>camX+20 && n.x<camX+VW-20){
      const line = (boss.dead && n.winText) ? n.winText : n.text;
      bubble(line, n.x, GROUND-150, 3.4); n.t = 6.5;
    }
    n.t -= dt;
    if(n.cp && Math.abs(P.x-n.x)<120 && !n.saluted){ n.saluted = true; checkpoint = {x:n.x}; lives = Math.min(3, lives+1); word('CHECKPOINT!', n.x, GROUND-170, '#7CFC9A', 30); sfx.checkpoint(); }
  }
  // final boss arena lock
  const bd = curBossDef();
  if(!arenaLocked && !boss.dead && P.x > bd.triggerX){
    arenaLocked = true;
    bossTookHit = false;
    word(bd.haltShout, bd.x, 240, '#ff5a4e', 72);
    bubble(bd.haltBubble, bd.x, GROUND-165, 3.0);
    shake = 0.4; sfx.halt();
  }
  // panels caption flash
  const pi = PANELS.findIndex(p=>P.x>=p.x0 && P.x<p.x1);
  if(pi>panelSeen){ panelSeen = pi; }
  // camera
  let target = P.x - VW*0.4 + P.face*40;
  let minC = 0, maxC = WORLD_W - VW;
  if(arenaLocked){ minC = bd.x0; maxC = bd.x1 - VW; if(maxC<minC) maxC = minC; }
  else if(miniLocked){ minC = ma.x0; maxC = ma.x1 - VW; if(maxC<minC) maxC = minC; }
  target = Math.max(minC, Math.min(maxC, target));
  camX += (target - camX) * Math.min(1, dt*6);
  shake = Math.max(0, shake-dt);
  speedLineT = Math.max(0, speedLineT-dt);
  // fx
  for(const f of fx){
    f.t += dt;
    if(f.type==='splinter'){ f.x += f.vx*dt; f.y += f.vy*dt; f.vy += 1200*dt; f.rot += f.vr*dt; }
    else if(f.type==='puff'){ f.x += f.vx*dt; f.y += f.vy*dt; }
    else if(f.type==='drop'){ f.x += f.vx*dt; f.y += f.vy*dt; f.vy += 1100*dt; }
  }
  fx = fx.filter(f=>f.t<f.life);
}

function hurtPlayer(dir, label){
  if(P.hurt > 0) return;
  if(arenaLocked) bossTookHit = true;
  lives--; P.hurt = 1.35; P.face = -dir || P.face;
  P.vx = dir * 360; P.vy = -380; shake = 0.25;
  word(label || 'OOF!', P.x, P.y-100, '#ff8a7a', 42); sfx.hurt();
  if(lives<=0){ fx = fx.filter(f=>f.type!=='bubble'); state = 'over'; sfx.over(); }
}

function hitEnemy(e, dir, moveType){
  const heavy = moveType === 'haymaker' || moveType === 'barrel' || moveType === 'cannon';
  const dmg = heavy ? 2 : 1;
  e.hp -= dmg; e.flash = 0.16; e.hface = -dir;
  shake = heavy ? 0.24 : 0.16;
  hitStop = moveType === 'haymaker' ? 0.065 : (moveType === 'cross' ? 0.045 : 0.035);
  e.hitsTaken = (e.hitsTaken||0) + 1;

  const wx = e.x - dir*4, wy = e.y - 84;
  burst(wx, wy+20);
  if(moveType === 'cannon'){ word('DIRECT HIT!', wx, wy-14, '#7CFC9A', 58); sfx.boom(); speedLineT = 0.25; awardStamp('return_sender'); }
  else if(moveType === 'barrel'){ word('STRIKE!', wx, wy-10, '#7CFC9A', 56); sfx.strike(); speedLineT = 0.2; }
  else if(moveType === 'haymaker'){ word('KA-POW!', wx, wy-12, '#ff5a4e', 60); sfx.hit(true); speedLineT = 0.28; }
  else if(moveType === 'uppercut'){ word('ZAP!', wx, wy-14, '#8fe3ff', 52); sfx.hit(false); }
  else if(moveType === 'air'){ word('AIR POW!', wx, wy-8, '#ffd23f', 46); sfx.hit(false); }
  else { word(WORDS_HIT[Math.floor(Math.random()*WORDS_HIT.length)], wx, wy, '#ffd23f', e===boss?58:48); sfx.hit(e===boss); }

  const kbX = heavy ? 430 : (moveType==='uppercut' ? 160 : 290);
  const kbY = moveType === 'uppercut' ? -460 : (heavy ? -320 : -230);

  if(e===boss){
    if(e.mode==='exhaust' || e.poise<=0){
      e.stun = 0.28; e.vx = dir*(kbX*0.7); e.vy = kbY*0.65; e.poise = 0.75;
    } else {
      e.vx = dir*110;
    }
    const p2Trig = Math.ceil(e.max / 2);
    if(e.hp <= p2Trig && e.hp > 0 && e.phase === 1){
      e.phase = 2; e.stun = 0; e.mode = 'raise'; e.t = 0.15; e.chargesLeft = 2;
      word('PHASE 2!!', e.x, e.y-145, '#ff5a4e', 60);
      bubble(curBossDef().phase2Bubble, e.x, e.y-175, 2.4);
      shake = 0.45; sfx.halt();
    }
  } else {
    if(e.poise <= 0 || heavy || moveType === 'uppercut'){
      e.stun = heavy ? 0.5 : 0.36; e.vx = dir*kbX; e.vy = kbY;
      if(e.atkMode==='windup'){ e.atkMode='idle'; e.atkT=0; }
      if(e.hitsTaken >= 2){ e.poise = 0.7; e.hitsTaken = 0; }
    } else {
      e.vx = dir*110;
    }
  }

  if(e.hp<=0){
    e.dead = true; e.ko = 0; e.thud = false; e.vx = dir*380; e.vy = -420; koCount++;
    if(e===boss){
      if(!bossTookHit) awardStamp('untouchable');
      if(ISSUE.bossWaves && bossWaveIdx + 1 < ISSUE.bossWaves.length){
        // Boss Rush round clear -> advance to next boss arena!
        word('ROUND CLEAR! ▶', e.x, e.y-140, '#7CFC9A', 62); shake = 0.45; sfx.go();
        arenaLocked = false;
        shockwaves = []; cannonballs = []; rollBarrels = [];
        lives = Math.min(3, lives + 1);
        word('+1 ♥', P.x, P.y-130, '#ff5a4e', 42);
        bossWaveIdx++;
        const nextBd = curBossDef();
        checkpoint = {x: nextBd.x0 + 60};
        spawnBossFromDef(nextBd);
        goBannerT = 2.4;
      } else {
        word('KA-BOOM!', e.x, e.y-140, '#ff5a4e', 80); shake = 0.6; sfx.boom();
        for(const n of npcs){ if(n.winText && !n.won){ n.won = true; fx = fx.filter(f=>f.type!=='bubble'); bubble(n.winText, n.x, GROUND-150, 3.4); } }
        CG.happytime();
        saveBestRun();
        awardStamp('first_issue');
        if(calcGrade() === 'MINT') awardStamp('mint_cond');
        if(!ISSUE.isBossRush && time < 150) awardStamp('speed_reader');
        if(ISSUE.isBossRush) awardStamp('boss_rush');
        if(bestRuns.issue1 && bestRuns.issue2 && bestRuns.issue3) awardStamp('trilogy');
        state = 'winning'; winT = 0;
        setTimeout(()=>{ state='win'; sfx.win(); }, 2200);
      }
    } else if(e.arena !== 'mini' && panelEnemiesLeft(e.panelIdx) === 0){
      goBannerT = 2.0;
      word('PANEL CLEAR! ▶', e.x, e.y-125, '#7CFC9A', 42);
      sfx.go();
    }
  }
}

function saveBestRun(){
  const g = calcGrade();
  const prev = bestRuns[ISSUE.id];
  const better = ISSUE.isBossRush
    ? (!prev || time < prev.time)
    : (!prev || starCount > prev.stars || (starCount === prev.stars && time < prev.time));
  if(better){
    bestRuns[ISSUE.id] = {stars:starCount, total:totalStars, time:Math.round(time), grade:g};
    try { localStorage.setItem('graphite_bay_best_v2', JSON.stringify(bestRuns)); } catch {}
  }
}
function calcGrade(){
  if(ISSUE && ISSUE.isBossRush){
    if(lives === 3 && time < 120) return 'MINT';
    if(lives >= 2 && time < 165) return 'NEAR MINT';
    if(time < 220) return 'FINE';
    return 'GOOD';
  }
  const pct = starCount / Math.max(1, totalStars);
  if(pct >= 0.90 && lives === 3) return 'MINT';
  if(pct >= 0.70) return 'NEAR MINT';
  if(pct >= 0.45) return 'FINE';
  return 'GOOD';
}

function touchHurt(e, box){
  if(P.hurt>0 || e.stun>0 || e.dead || e.atkMode==='recover' || e.mode==='exhaust') return;
  const pb = {x:P.x-P.w/2, y:P.y-P.h, w:P.w, h:P.h};
  if(overlap(pb, box)){
    const activeFist = P.punch>0.06 && P.punch<0.24 && Math.sign(e.x-P.x)===P.face;
    if(activeFist && e.atkMode!=='lunge' && e!==boss) return;
    hurtPlayer(-Math.sign(e.x-P.x)||-1, 'OOF!');
  }
}
function loseLife(pit){
  lives--; word('SPLASH!', P.x, VH-60, '#8fe3ff', 50); splashFx(P.x, VH-36); sfx.splash();
  if(lives<=0){ fx = fx.filter(f=>f.type!=='bubble'); state='over'; sfx.over(); return; }
  const keepFx = fx; P.y=0; reset(false); fx = keepFx; P.hurt = 1.2;
}

function updateBoss(dt){
  const b = boss;
  b.flash = Math.max(0,b.flash-dt);
  b.poise = Math.max(0,b.poise-dt);
  if(b.dead){ b.ko += dt; b.vy = Math.min(b.vy+1750*dt,1100); b.vx *= b.onGround?0.85:1;
    const kb = {x:b.x,y:b.y,w:46,h:40,vx:b.vx,vy:b.vy}; moveBody(kb, dt); b.x=kb.x; b.y=kb.y; b.vy=kb.vy; b.onGround=kb.onGround;
    if(kb.onGround && !b.thud){ b.thud = true; word('THUD!', b.x, b.y-30, '#fffdf5', 40); shake = 0.3; sfx.thud(true); } return; }
  if(!arenaLocked) return;
  b.t += dt;
  b.barrelCd = Math.max(0, b.barrelCd - dt);
  const dist = Math.abs(P.x-b.x);
  const p2 = b.phase === 2;
  const isIronjaw = b.type === 'ironjaw';
  const isAdmiral = b.type === 'admiral';

  if(b.stun>0){ b.stun -= dt; b.vx *= 0.88; if(b.stun<=0){ b.mode='walk'; b.t=0; } }
  else if(b.mode==='exhaust'){
    b.vx *= 0.85;
    if(b.t > 1.2){ b.mode='walk'; b.t=0; }
  }
  else if(b.mode==='walk'){
    b.dir = Math.sign(P.x-b.x)||b.dir; b.vx = b.dir*(p2 ? 125 : 95);
    if(isAdmiral && b.barrelCd<=0 && dist>180){
      b.barrelCd = p2 ? 2.8 : 3.6;
      word(p2?'BROADSIDE!!':'FIRE!!', b.x, b.y-145, '#ffd23f', 40);
      const bdc = curBossDef();
      cannonballs.push({x:b.x+b.dir*42, y:GROUND-48, vx:b.dir*(p2?290:245), minX:bdc.x0+10, maxX:bdc.x1-10, friendly:false, dead:false});
      if(p2) cannonballs.push({x:b.x+b.dir*42, y:GROUND-105, vx:b.dir*265, minX:bdc.x0+10, maxX:bdc.x1-10, friendly:false, dead:false});
      sfx.cannon();
    } else if(!isAdmiral && p2 && b.barrelCd<=0 && dist>220){
      b.barrelCd = 5.0;
      word('CATCH!', b.x, b.y-135, '#ffd23f', 36);
      const bdb = curBossDef();
      rollBarrels.push({x:b.x+b.dir*42, y:GROUND, vx:b.dir*220, vy:0, rot:0, minX:bdb.x0+10, maxX:bdb.x1-10, friendly:false, dead:false});
      sfx.thud(false);
    }
    if(dist<105 && b.t>0.5){ b.mode='raise'; b.t=0.32; b.chargesLeft = 1; }
    else if(b.t>(p2 ? 1.3 : 1.85)){
      b.mode='raise'; b.t=0; b.chargesLeft = p2 ? 2 : 1;
      const lines = isAdmiral
        ? (p2 ? ['FULL BROADSIDE!!','SINK THAT SAILOR!','SURRENDER?! NEVER!'] : ['FIRE AT WILL!','MY IRONCLAD IS UNSTOPPABLE!','ALL HANDS ON DECK!'])
        : (isIronjaw
          ? (p2 ? ['FULL STEAM!!','RIVET QUAKE!!','CRUSH THE DECK!'] : ['TASTE IRON!','HAMMER TIME!','GET OUT OF MY DRYDOCK!'])
          : (p2 ? ['DOUBLE TIME!','YOU CANNOT STOP IRONCLAD!','INSUBORDINATE WRETCH!'] : ['HALT, YOU SCOUNDREL!','ATTEN-TION!','THE COMPASS IS MINE!']));
      bubble(lines[Math.floor(Math.random()*lines.length)], b.x, b.y-165, 1.3);
    }
  } else if(b.mode==='raise'){
    b.vx = 0; b.dir = Math.sign(P.x-b.x)||b.dir;
    if(b.t > (p2 ? 0.56 : 0.72)){
      if(isIronjaw && (dist > 140 || b.chargesLeft > 1)){
        // Foreman Ironjaw Hammer Slam Shockwave!
        b.mode = 'slam'; b.t = 0; b.slashSfx = false;
      } else if(dist<115){
        b.mode='slash'; b.t=0; b.hitP=false; b.slashSfx=false;
      } else {
        b.mode='charge'; b.t=0; word(b.chargesLeft>1?'DOUBLE CHARGE!':'CHARGE!', b.x, b.y-130, '#ff5a4e', 40); sfx.charge();
      }
    }
  } else if(b.mode==='slam'){
    b.vx = 0;
    if(!b.slashSfx && b.t >= 0.05){
      b.slashSfx = true; shake = 0.36; sfx.quake(); puff(b.x+b.dir*42, GROUND, 7, '#ffe98a');
      word('HAMMER SLAM!', b.x, b.y-140, '#ff8a4e', 44);
      const sp = p2 ? 320 : 255;
      shockwaves.push({x:b.x+b.dir*40, vx:b.dir*sp, t:0, life:2.8, dead:false});
      if(p2) shockwaves.push({x:b.x-b.dir*40, vx:-b.dir*sp, t:0, life:2.8, dead:false});
    }
    if(b.t > 0.52){
      b.chargesLeft--;
      if(p2 && b.chargesLeft > 0){ b.mode='raise'; b.t=0.22; }
      else { b.mode = p2 ? 'exhaust' : 'walk'; b.t = 0; if(p2) word('OVERHEATED...', b.x, b.y-135, '#fffdf5', 30); }
    }
  } else if(b.mode==='charge'){
    b.vx = b.dir*(p2 ? 390 : 340);
    if(dist<95 && Math.sign(P.x-b.x)===b.dir){ b.mode='slash'; b.t=0; b.hitP=false; b.slashSfx=false; }
    else if(b.t>1.05 || b.hitWall){
      b.chargesLeft--;
      if(b.chargesLeft > 0){
        b.dir = Math.sign(P.x-b.x)||-b.dir;
        b.mode = 'raise'; b.t = 0.28;
        word('AGAIN!', b.x, b.y-130, '#ff5a4e', 38);
      } else {
        b.mode = p2 ? 'exhaust' : 'walk'; b.t = 0;
        if(p2) word(isIronjaw?'OVERHEATED...':'HUFF...', b.x, b.y-130, '#fffdf5', 30);
      }
    }
  } else if(b.mode==='slash'){
    b.vx *= 0.8;
    if(b.t<0.05 && !b.slashSfx){ b.slashSfx = true; word(isIronjaw?'CLANG!':'SHING!', b.x+b.dir*70, b.y-110, '#d8e6ff', 36); isIronjaw?sfx.quake():sfx.slash(); }
    if(!b.hitP && b.t<0.22){ const sb = {x: b.dir>0 ? b.x : b.x-112, y:b.y-94, w:112, h:66};
      if(swordHit(sb, isIronjaw?'SMASH!':'SLASH!')) b.hitP = true; }
    if(b.t>0.48){
      b.chargesLeft--;
      if(p2 && b.chargesLeft > 0){ b.dir = Math.sign(P.x-b.x)||-b.dir; b.mode='raise'; b.t=0.25; }
      else { b.mode = p2 ? 'exhaust' : 'walk'; b.t=0; b.slashSfx=false; if(p2) word(isIronjaw?'OVERHEATED...':'HUFF...', b.x, b.y-130, '#fffdf5', 30); }
    }
  }
  b.vy = Math.min(b.vy+1750*dt, 1100);
  const body = {x:b.x,y:b.y,w:50,h:96,vx:b.vx,vy:b.vy}; body.hitWall=false;
  moveBody(body, dt); b.x = body.x; b.y = body.y; b.vy = body.vy; b.hitWall = body.hitWall;
  b.anim += Math.abs(b.vx)*dt*0.045;
  touchHurt(b, {x:b.x-26,y:b.y-96,w:52,h:96});
}
function swordHit(box, label){
  if(P.hurt>0) return false;
  const pb = {x:P.x-P.w/2, y:P.y-P.h, w:P.w, h:P.h};
  if(!overlap(pb, box)) return false;
  lives--; P.hurt = 1.4; P.face = Math.sign(boss.x-P.x)||P.face; P.vx = Math.sign(P.x-boss.x)*420; P.vy = -400; shake = 0.3;
  word(label||'SLASH!', P.x, P.y-100, '#ff8a7a', 44); sfx.hurt();
  if(lives<=0){ fx = fx.filter(f=>f.type!=='bubble'); state = 'over'; sfx.over(); }
  return true;
}

// ---------- drawing ----------
const TINT = {};
function tint(name, col){
  const key = name + (col||'r');
  if(TINT[key]) return TINT[key];
  const im = IMG[name], c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const g = c.getContext('2d'); g.drawImage(im,0,0); g.globalCompositeOperation='source-atop';
  g.fillStyle = col || 'rgba(255,60,40,.6)'; g.fillRect(0,0,c.width,c.height);
  return TINT[key] = c;
}
function spr(name, x, y, face, opts){
  const im = IMG[name]; if(!im) return;
  opts = opts||{};
  const sc = S*(opts.scale||1), w = im.width*sc, h = im.height*sc;
  ctx.save(); ctx.translate(x, y);
  if(opts.rot){ ctx.translate(0,-h/2); ctx.rotate(opts.rot); ctx.translate(0,h/2); }
  if(face<0) ctx.scale(-1,1);
  if(opts.alpha!==undefined) ctx.globalAlpha = opts.alpha;
  ctx.drawImage(im, -w/2, -h, w, h);
  if(opts.tint){ ctx.drawImage(tint(name, opts.tint), -w/2, -h, w, h); }
  if(opts.flash){ ctx.drawImage(tint(name), -w/2, -h, w, h); }
  ctx.restore();
}
function shadow(x,y,w){ ctx.fillStyle='rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x,y,w,6,0,0,7); ctx.fill(); }
const WALK = {officer:[1,2,3,4], sailor:[2,3,4,3], kid:[1,2,3,4], cadet:[1,2,3,4], brute:[1,2,3,4], enforcer:[1,2,3,4], hammer:[1,2,3,4], admiral:[1,2,3,4]};
function walkFrame(who, a){ const f = WALK[who]; return who+'_'+f[Math.floor(a)%f.length]; }

function drawCompass(x, y, r){
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle='#ffd23f'; ctx.strokeStyle='#111'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#fffdf5'; ctx.beginPath(); ctx.arc(0, 0, r*0.72, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#ff5a4e'; ctx.beginPath(); ctx.moveTo(0,-r*0.6); ctx.lineTo(r*0.2,0); ctx.lineTo(-r*0.2,0); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#111'; ctx.beginPath(); ctx.moveTo(0,r*0.6); ctx.lineTo(r*0.2,0); ctx.lineTo(-r*0.2,0); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawAtmosphere(p, i){
  const isNight = i===6 || i===7;
  const issueNum = ISSUE ? ISSUE.num : 1;
  ctx.save();
  if(isNight){
    // Twinkling 4-point comic stars
    ctx.fillStyle='#fffdf5'; ctx.strokeStyle='#111'; ctx.lineWidth=1.5;
    for(let k=0;k<7;k++){
      const sx = p.x0 + 90 + k*135, sy = 70 + (k*47)%115;
      const r = 3.5 + Math.sin(time*4 + k*1.7)*1.8;
      ctx.beginPath(); ctx.moveTo(sx, sy-r*1.8); ctx.lineTo(sx+r*0.5, sy-r*0.5); ctx.lineTo(sx+r*1.8, sy);
      ctx.lineTo(sx+r*0.5, sy+r*0.5); ctx.lineTo(sx, sy+r*1.8); ctx.lineTo(sx-r*0.5, sy+r*0.5);
      ctx.lineTo(sx-r*1.8, sy); ctx.lineTo(sx-r*0.5, sy-r*0.5); ctx.closePath(); ctx.fill();
    }
    // Diagonal comic rain streaks in Issue #3 Night Squall
    if(issueNum===3){
      ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=2;
      for(let k=0;k<18;k++){
        const rx = p.x0 + ((k*73 - time*160) % 1000 + 1000) % 1000;
        const ry = ((k*97 + time*420) % 440);
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx-10, ry+22); ctx.stroke();
      }
    }
  } else if(issueNum===1){
    // Drifting comic clouds + flapping gulls
    ctx.fillStyle='rgba(255,253,245,.65)'; ctx.strokeStyle='rgba(17,17,17,.35)'; ctx.lineWidth=2;
    for(let k=0;k<2;k++){
      const cx = p.x0 + ((180 + k*460 + time*(12+k*4)) % 1060) - 30, cy = 92 + k*48;
      ctx.beginPath(); ctx.arc(cx, cy, 20, Math.PI, 0); ctx.arc(cx+22, cy-6, 24, Math.PI, 0); ctx.arc(cx+46, cy, 18, Math.PI, 0); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.strokeStyle='rgba(17,17,17,.45)'; ctx.lineWidth=2.2;
    for(let k=0;k<2;k++){
      const gx = p.x0 + ((320 + k*380 + time*26) % 1020), gy = 110 + k*36 + Math.sin(time*3+k)*6;
      const flap = Math.sin(time*7 + k*2)*5;
      ctx.beginPath(); ctx.moveTo(gx-12, gy+flap); ctx.quadraticCurveTo(gx-5, gy-6, gx, gy); ctx.quadraticCurveTo(gx+5, gy-6, gx+12, gy+flap); ctx.stroke();
    }
  } else if(issueNum===2){
    // Shipyard welding sparks drifting upward
    for(let k=0;k<10;k++){
      const sx = p.x0 + ((k*113 + Math.sin(time*2+k)*24) % 980);
      const sy = 440 - ((time*(45 + (k%3)*20) + k*83) % 360);
      ctx.fillStyle = k%2 ? '#ffd23f' : '#ff7b3b';
      ctx.beginPath(); ctx.arc(sx, sy, 2.5 + (k%2), 0, 7); ctx.fill();
    }
  } else if(issueNum===3){
    // Ironclad drifting boiler steam wisps
    ctx.fillStyle='rgba(255,253,245,.32)';
    for(let k=0;k<5;k++){
      const sx = p.x0 + ((k*210 + time*28) % 1040) - 20;
      const sy = 150 + k*34 + Math.sin(time*2+k)*10;
      ctx.beginPath(); ctx.ellipse(sx, sy, 48, 12, 0, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}

function drawWorld(){
  // panel backgrounds
  PANELS.forEach((p,i)=>{
    if(p.x1 < camX-40 || p.x0 > camX+VW+40) return;
    ctx.save(); ctx.beginPath(); ctx.rect(p.x0, 0, p.x1-p.x0, VH); ctx.clip();
    ctx.fillStyle = p.bg; ctx.fillRect(p.x0,0,p.x1-p.x0,VH);
    ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = PAT[i]; ctx.fillRect(p.x0,0,p.x1-p.x0,VH); ctx.restore();
    drawAtmosphere(p, i);
    const bg = IMG['bg'+p.bgIdx];
    if(bg){
      ctx.save(); ctx.globalCompositeOperation = 'multiply';
      const h = 1000*bg.height/bg.width;
      if(p.bgFlip){ ctx.translate(p.x1, 0); ctx.scale(-1, 1); ctx.drawImage(bg, 0, p.bgY, 1000, h); }
      else ctx.drawImage(bg, p.x0, p.bgY, 1000, h);
      ctx.restore();
    }
    ctx.restore();
  });
  // back decor
  for(const [n,x,h,front] of ISSUE.decor) if(!front) prop(n, x, GROUND+6, h);
  // ground & platforms
  for(const s of solids){
    if(s.x+s.w<camX-20 || s.x>camX+VW+20) continue;
    if(s.kind==='ground'){
      ctx.fillStyle='#c9a46b'; ctx.fillRect(s.x,s.y,s.w,s.h); ctx.fillStyle=PAT.dark; ctx.fillRect(s.x,s.y,s.w,s.h);
      ctx.fillStyle='#8a6a3e'; for(let x=s.x+20;x<s.x+s.w-10;x+=60){ ctx.fillRect(x, s.y+4, 3, 60); }
      ctx.lineWidth=5; ctx.strokeStyle='#111'; ctx.beginPath(); ctx.moveTo(s.x,s.y); ctx.lineTo(s.x+s.w,s.y); ctx.moveTo(s.x,s.y); ctx.lineTo(s.x,VH); ctx.moveTo(s.x+s.w,s.y); ctx.lineTo(s.x+s.w,VH); ctx.stroke();
    } else if(s.kind==='crate'){
      prop('crate', s.x+s.w/2, s.y+s.h+8, s.h+18);
    } else if(s.kind==='barrel'){
      prop('barrel', s.x+s.w/2, s.y+s.h+5, s.h+10);
    } else plank(s);
  }
  for(const m of MOVERS){ plank(m, true); }
  for(const c of crumbles){ if(c.state!=='gone') crumblePlank(c); }

  // breakable loot crates (built on your pencil crate sprite + comic loot seal!)
  for(const c of breakCrates){
    if(c.broken || c.x+c.w<camX-20 || c.x>camX+VW+20) continue;
    ctx.save();
    if(IMG.crate){
      ctx.drawImage(IMG.crate, c.x-4, c.y-4, c.w+8, c.h+8);
    } else {
      ctx.fillStyle = '#d9a45b'; ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#111'; ctx.strokeRect(c.x, c.y, c.w, c.h);
    }
    const cx = c.x+c.w/2, cy = c.y+c.h/2;
    ctx.fillStyle = '#fffdf5'; ctx.strokeStyle = '#111'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy, 17, 0, 7); ctx.fill(); ctx.stroke();
    if(c.loot==='heart') heart(cx, cy, true);
    else drawStar(cx, cy, 10);
    ctx.restore();
  }
  // punchable bowling barrels
  for(const pb of punchBarrels){
    if(pb.launched || pb.x<camX-60 || pb.x>camX+VW+60) continue;
    prop('barrel', pb.x, pb.y+4, 78);
    ctx.save(); ctx.fillStyle='#ffd23f'; ctx.strokeStyle='#111'; ctx.lineWidth=3;
    ctx.font="16px 'Bangers', Impact"; ctx.textAlign='center';
    ctx.strokeText('POW▶', pb.x, pb.y-80+Math.sin(time*5)*3); ctx.fillText('POW▶', pb.x, pb.y-80+Math.sin(time*5)*3);
    ctx.restore();
  }

  // water in pits (layered halftone sea + white foamy crests)
  for(let i=0;i<ISSUE.groundSegs.length-1;i++){ const a=ISSUE.groundSegs[i][1], b=ISSUE.groundSegs[i+1][0];
    if(b<camX-20 || a>camX+VW+20) continue;
    ctx.fillStyle='#2f6f94'; ctx.fillRect(a, VH-42, b-a, 42);
    ctx.fillStyle=PAT.dark; ctx.fillRect(a, VH-42, b-a, 42);
    ctx.fillStyle='#9ad6f0'; ctx.fillRect(a, VH-42, b-a, 8);
    ctx.strokeStyle='#111'; ctx.lineWidth=3; ctx.beginPath();
    for(let x=a;x<b;x+=20){ ctx.moveTo(x, VH-40+Math.sin(time*3+x)*3); ctx.quadraticCurveTo(x+10, VH-48, x+20, VH-40+Math.sin(time*3+x+20)*3); } ctx.stroke();
    ctx.strokeStyle='rgba(255,253,245,.45)'; ctx.lineWidth=2; ctx.beginPath();
    for(let x=a+12;x<b-24;x+=46){ const wx = x + Math.sin(time*2+x)*5; ctx.moveTo(wx, VH-22); ctx.lineTo(wx+18, VH-22); } ctx.stroke();
  }

  // gutters between panels (show red comic lock tape when current panel has foes left!)
  const curPanelDraw = P ? Math.max(0, Math.min(PANELS.length - 1, Math.floor(P.x / 1000))) : 0;
  for(let i=1;i<PANELS.length;i++){
    const x = PANELS[i].x0;
    if(x<camX-30 || x>camX+VW+30) continue;
    const lockedGutter = (i === curPanelDraw + 1) && panelEnemiesLeft(curPanelDraw) > 0;
    ctx.fillStyle = lockedGutter ? '#ffe98a' : '#fffdf5';
    ctx.fillRect(x-11, 0, 22, VH);
    if(lockedGutter){
      ctx.save(); ctx.beginPath(); ctx.rect(x-11, 0, 22, VH); ctx.clip();
      ctx.fillStyle = '#ff5a4e';
      for(let yy=-20; yy<VH+20; yy+=32){
        ctx.beginPath(); ctx.moveTo(x-11, yy); ctx.lineTo(x+11, yy+12); ctx.lineTo(x+11, yy+26); ctx.lineTo(x-11, yy+14); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    ctx.lineWidth=4; ctx.strokeStyle='#111'; ctx.beginPath(); ctx.moveTo(x-11,0); ctx.lineTo(x-11,VH); ctx.moveTo(x+11,0); ctx.lineTo(x+11,VH); ctx.stroke();
    if(lockedGutter){
      const rem = panelEnemiesLeft(curPanelDraw);
      ctx.save();
      ctx.fillStyle='#ff5a4e'; ctx.strokeStyle='#111'; ctx.lineWidth=3;
      ctx.fillRect(x-52, 230, 88, 34); ctx.strokeRect(x-52, 230, 88, 34);
      ctx.fillStyle='#fffdf5'; ctx.font="19px 'Bangers', Impact"; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText('KO '+rem+' FOE'+(rem>1?'S':''), x-8, 248);
      ctx.restore();
    }
  }
  // captions
  PANELS.forEach(p=>{
    if(p.x1<camX || p.x0>camX+VW) return;
    ctx.font = "15px 'Comic Neue', 'Comic Sans MS', sans-serif"; const tw = ctx.measureText(p.cap).width;
    const x = p.x0+24, y = 22;
    ctx.fillStyle='#ffe98a'; ctx.fillRect(x,y,tw+24,30); ctx.lineWidth=3; ctx.strokeStyle='#111'; ctx.strokeRect(x,y,tw+24,30);
    ctx.fillStyle='#111'; ctx.textBaseline='middle'; ctx.textAlign='left'; ctx.fillText(p.cap, x+12, y+16);
  });
  // stars
  for(const s of stars){ if(s.got || s.x<camX-30 || s.x>camX+VW+30) continue; drawStar(s.x, s.y+Math.sin(time*4+s.x)*4, 13); }
  // loot pickups
  for(const pk of pickups){
    if(pk.kind==='heart') heart(pk.x, pk.y-14, true);
    else drawStar(pk.x, pk.y-14, 13);
  }
  // golden compass gleaming in Issue #1 Panel 12
  const bdComp = curBossDef();
  if(bdComp.compassX && camX + VW > bdComp.compassX - 150 && !boss.dead){
    drawCompass(bdComp.compassX, GROUND-125 + Math.sin(time*4)*5, 16);
  }
  // npcs
  for(const n of npcs){
    if(n.x<camX-100 || n.x>camX+VW+100) continue;
    shadow(n.x, GROUND, 22);
    let f, face = P.x<n.x?-1:1;
    if(n.who==='cadet'){
      if(n.hurt) f = 'cadet_hurt';
      else if(n.scared) f = boss.dead ? 'cadet_salute' : 'cadet_hurt';
      else f = n.saluted ? 'cadet_salute' : 'cadet_0';
    }
    else if(n.scared){ f = boss.dead ? 'kid_wave' : 'kid_hurt'; face = -1; }
    else f = (Math.abs(P.x-n.x)<n.r && Math.floor(time*2)%2===0) ? 'kid_wave' : 'kid_0';
    if(f==='cadet_0'||f==='kid_0') face = 1;
    spr(f, n.x, GROUND, face);
    if(n.cp) prop('flag', n.x+52, GROUND+3, 150, n.saluted?1:0.45);
  }
  // Panel 6 cameo
  if(cameo.active){
    shadow(cameo.x, GROUND, 26);
    if(ISSUE.miniArena.cameoPose === 'ironjaw'){
      const cf = cameo.t < 1.3 ? 'hammer_raise' : walkFrame('hammer', cameo.t*12);
      spr(cf, cameo.x, GROUND, cameo.t<1.3 ? -1 : 1, {scale:1.25, tint:'rgba(45,75,115,.30)'});
    } else if(ISSUE.miniArena.cameoPose === 'admiral'){
      const cf = cameo.t < 1.3 ? 'admiral_raise' : walkFrame('admiral', cameo.t*12);
      spr(cf, cameo.x, GROUND, cameo.t<1.3 ? -1 : 1, {scale:1.18});
    } else {
      const cf = cameo.t < 1.3 ? 'officer_raise' : walkFrame('officer', cameo.t*12);
      spr(cf, cameo.x, GROUND, cameo.t<1.3 ? -1 : 1, {scale:1.05});
    }
  }
  // timed steam vents (hand-inked riveted brass pipe + billowy comic steam)
  for(const v of steamVents){
    if(v.x<camX-40 || v.x>camX+VW+40) continue;
    ctx.save();
    ctx.fillStyle='#b56c35'; ctx.strokeStyle='#111'; ctx.lineWidth=3;
    ctx.fillRect(v.x-24, GROUND-14, 48, 16); ctx.strokeRect(v.x-24, GROUND-14, 48, 16);
    ctx.fillStyle='#e8a566'; ctx.fillRect(v.x-21, GROUND-11, 42, 4);
    ctx.fillStyle='#111'; [-15,0,15].forEach(rx=>{ ctx.beginPath(); ctx.arc(v.x+rx, GROUND-5, 2, 0, 7); ctx.fill(); });
    if(v.state==='warn'){
      ctx.fillStyle='rgba(245,252,255,.85)'; ctx.strokeStyle='#111'; ctx.lineWidth=2.2;
      for(let k=0;k<3;k++){ const r=7+k*3, yy=GROUND-22-k*14-((time*44)%12); ctx.beginPath(); ctx.arc(v.x+(k-1)*9, yy, r, 0, 7); ctx.fill(); ctx.stroke(); }
    } else if(v.state==='blast'){
      ctx.fillStyle='rgba(245,253,255,.92)'; ctx.strokeStyle='#111'; ctx.lineWidth=3;
      ctx.fillRect(v.x-17, GROUND-124, 34, 110); ctx.strokeRect(v.x-17, GROUND-124, 34, 110);
      ctx.strokeStyle='#9fd3e8'; ctx.lineWidth=2;
      for(let k=-1;k<=1;k++){ ctx.beginPath(); ctx.moveTo(v.x+k*8, GROUND-20); ctx.lineTo(v.x+k*8, GROUND-114); ctx.stroke(); }
      ctx.fillStyle='#fffdf5'; ctx.strokeStyle='#111'; ctx.lineWidth=3;
      for(let k=0;k<3;k++){ ctx.beginPath(); ctx.arc(v.x+(k-1)*13, GROUND-124+Math.sin(time*18+k)*6, 15, 0, 7); ctx.fill(); ctx.stroke(); }
    }
    ctx.restore();
  }
  // cannonballs (shaded cast-iron sphere + braided fuse + spark star)
  for(const cb of cannonballs){
    if(cb.x<camX-40 || cb.x>camX+VW+40) continue;
    const d = Math.sign(cb.vx)||1;
    ctx.save();
    ctx.fillStyle = cb.friendly ? '#28693d' : '#2c2f36';
    ctx.strokeStyle = cb.friendly ? '#7CFC9A' : '#111';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(cb.x, cb.y, 17, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.42)'; ctx.beginPath(); ctx.ellipse(cb.x-5, cb.y-6, 5, 3, -0.5, 0, 7); ctx.fill();
    ctx.strokeStyle='#d4b483'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(cb.x-d*12, cb.y-8); ctx.quadraticCurveTo(cb.x-d*20, cb.y-16, cb.x-d*24, cb.y-10); ctx.stroke();
    drawStar(cb.x-d*25, cb.y-10, 6 + Math.sin(time*28)*2);
    ctx.restore();
  }
  // rolling barrels
  for(const b of rollBarrels){
    if(b.x<camX-60 || b.x>camX+VW+60) continue;
    shadow(b.x, GROUND, 24);
    const im = IMG.barrel;
    if(im){
      ctx.save(); ctx.translate(b.x, b.y-28); ctx.rotate(b.rot);
      ctx.drawImage(im, -28, -28, 56, 56);
      if(b.friendly){ ctx.strokeStyle='#7CFC9A'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(0,0,28,0,7); ctx.stroke(); }
      ctx.restore();
    }
  }
  // shockwaves (multi-layered jagged comic impact wave)
  for(const sw of shockwaves){
    const sy = sw.y !== undefined ? sw.y : GROUND;
    const sc = sw.scale || 1;
    ctx.save(); ctx.translate(sw.x, sy);
    const dir = Math.sign(sw.vx)||1;
    ctx.scale(dir*sc, sc);
    ctx.fillStyle='#ff7b3b'; ctx.strokeStyle='#111'; ctx.lineWidth=3.5;
    ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(-10, -46); ctx.lineTo(6, -24); ctx.lineTo(24, -38); ctx.lineTo(28, 0); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle='#ffe98a';
    ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-6, -28); ctx.lineTo(6, -14); ctx.lineTo(14, -22); ctx.lineTo(16, 0); ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // enemies
  for(const e of enemies){
    if(e.y>VH+200 || (e.dead && e.ko>3) || e.x<camX-120 || e.x>camX+VW+120) continue;
    if(e.arena==='mini' && !miniLocked) continue;
    const ham = e.kind === 'hammer';
    const enf = e.kind === 'enforcer';
    if(!e.dead) shadow(e.x, e.y, enf?32:(ham?30:26));
    let f, face = e.dir, rot = 0;
    if(ham){
      if(e.dead){ f = e.onGround ? 'hammer_ko' : 'hammer_hurt'; face = e.hface; }
      else if(e.stun>0){ f = 'hammer_hurt'; face = e.hface; }
      else if(e.atkMode==='windup') f = 'hammer_raise';
      else if(e.atkMode==='lunge') f = 'hammer_slam';
      else if(e.atkMode==='recover') f = 'hammer_exhaust';
      else f = Math.abs(e.vx)>1 ? walkFrame('hammer',e.anim) : 'hammer_0';
    } else if(enf){
      if(e.dead){ f = e.onGround ? 'enforcer_ko' : 'enforcer_hurt'; face = e.hface; }
      else if(e.stun>0){ f = 'enforcer_hurt'; face = e.hface; }
      else if(e.atkMode==='windup') f = 'enforcer_windup';
      else if(e.atkMode==='lunge') f = 'enforcer_lunge';
      else if(e.atkMode==='recover') f = 'enforcer_recover';
      else f = Math.abs(e.vx)>1 ? walkFrame('enforcer',e.anim) : 'enforcer_0';
    } else {
      if(e.dead){ f = e.onGround ? 'brute_ko' : 'brute_hurt'; face = e.hface; }
      else if(e.stun>0){ f = 'brute_hurt'; face = e.hface; }
      else if(e.atkMode==='windup'){ f = 'brute_5'; rot = -0.15 * face; }
      else if(e.atkMode==='lunge'){ f = 'brute_4'; rot = 0.2 * face; }
      else if(e.atkMode==='recover') f = 'brute_0';
      else if(e.angry) f = Math.abs(e.vx)>1 ? walkFrame('brute',e.anim) : 'brute_5';
      else f = Math.abs(e.vx)>1 ? walkFrame('brute',e.anim) : 'brute_0';
    }
    const sc = enf ? 1.12 : (ham ? 1.04 : 1);
    const enTint = (e.atkMode==='windup' && Math.floor(time*18)%2===0) ? 'rgba(255,190,40,.45)' : null;
    spr(f, e.x, e.y+(f.endsWith('_ko')?6:0), face, {rot, flash:e.flash>0, tint:enTint, scale:sc, alpha: e.dead&&e.ko>2 ? Math.max(0,3-e.ko) : 1});
    // Dedicated lunge punch speed lines + fist arc (Brutes only; Enforcers & Hammers have drawn attack art)
    if(!e.dead && !ham && !enf && e.atkMode==='lunge'){
      ctx.save(); ctx.strokeStyle='#111'; ctx.lineWidth=3.5;
      for(let k=0;k<3;k++){ const yy=e.y-70+k*10; ctx.beginPath(); ctx.moveTo(e.x-face*16, yy); ctx.lineTo(e.x-face*52, yy); ctx.stroke(); }
      ctx.fillStyle='#ff8a7a'; ctx.beginPath(); ctx.arc(e.x+face*36, e.y-58, 12, 0, 7); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    if(!e.dead && (e.stun>0 || e.atkMode==='recover')) dizzy(e.x, e.y - 105*sc);
    else if(e.angry && !e.dead && e.atkMode==='idle'){ ctx.font="28px 'Bangers', Impact"; ctx.fillStyle='#ff5a4e'; ctx.strokeStyle='#111'; ctx.lineWidth=4; ctx.textAlign='center'; ctx.strokeText('!', e.x, e.y-102*sc); ctx.fillText('!', e.x, e.y-102*sc); }
  }
  // boss
  if(boss.y < VH+200 && boss.x > camX-160 && boss.x < camX+VW+160){
    const b = boss; if(!b.dead) shadow(b.x, b.y, b.type==='ironjaw'?42:28);
    let f, face = b.dir, rot = 0;
    const isIJ = b.type === 'ironjaw';
    const isAd = b.type === 'admiral';
    if(isIJ){
      if(b.dead){ f = b.onGround ? 'hammer_ko' : 'hammer_hurt'; face = b.hface; }
      else if(b.stun>0){ f = 'hammer_hurt'; face = b.hface; }
      else if(b.mode==='exhaust') f = 'hammer_exhaust';
      else if(b.mode==='raise') f = 'hammer_raise';
      else if(b.mode==='slam' || b.mode==='slash') f = 'hammer_slam';
      else if(b.mode==='charge') f = walkFrame('hammer', b.anim*1.4);
      else f = Math.abs(b.vx)>1 ? walkFrame('hammer', b.anim) : 'hammer_0';
    } else if(isAd){
      if(b.dead){ f = b.onGround ? 'admiral_ko' : 'admiral_hurt'; face = b.hface; }
      else if(b.stun>0){ f = 'admiral_hurt'; face = b.hface; }
      else if(b.mode==='exhaust') f = 'admiral_exhaust';
      else if(b.mode==='raise') f = 'admiral_raise';
      else if(b.mode==='slash') f = 'admiral_slash';
      else if(b.mode==='charge') f = walkFrame('admiral', b.anim*1.5);
      else f = Math.abs(b.vx)>1 ? walkFrame('admiral', b.anim) : 'admiral_0';
    } else {
      if(b.dead){ f = b.onGround ? 'officer_ko' : 'officer_hurt'; face = b.hface; }
      else if(b.stun>0){ f = 'officer_hurt'; face = b.hface; }
      else if(b.mode==='exhaust') f = 'officer_exhaust';
      else if(b.mode==='raise') f = 'officer_raise';
      else if(b.mode==='slash') f = 'officer_slash';
      else if(b.mode==='charge') f = walkFrame('officer', b.anim*1.5);
      else f = Math.abs(b.vx)>1 ? walkFrame('officer', b.anim) : 'officer_0';
    }
    const baseTint = isIJ ? 'rgba(45,75,115,.30)' : null;
    const p2Tint = (b.phase===2 && !b.dead && Math.floor(time*10)%2===0) ? 'rgba(255,70,40,.35)' : baseTint;
    spr(f, b.x, b.y+(f.endsWith('_ko')?6:0), face, {rot, flash:b.flash>0, tint:p2Tint, scale:isIJ?1.28:(isAd?1.18:1.08)});
    if(!b.dead && (b.mode==='exhaust' || b.stun>0)) dizzy(b.x, b.y-(isIJ?138:(isAd?142:118)));
  }
  // player
  const blink = P.hurt>0 && P.hurt<1.0 && Math.floor(P.hurt*14)%2===0;
  if(!blink){
    shadow(P.x, P.onGround?P.y:GROUND, 22);
    let f, face = P.face, rot = 0;
    const foeNear = enemies.some(e=>!e.dead && Math.abs(e.x-P.x)<300 && Math.abs(e.y-P.y)<80) || (arenaLocked && !boss.dead);
    if(state==='over') f = 'sailor_ko';
    else if(P.hurt>1.0) f = P.onGround ? 'sailor_hurt' : 'sailor_flail';
    else if(P.punch>0){
      if(P.punchType==='uppercut'){ f = 'sailor_jump'; rot = -0.22 * face; }
      else if(P.punchType==='haymaker'){ f = P.punch>0.26 ? 'sailor_windup' : 'sailor_punch'; rot = P.punch<=0.26 ? 0.12*face : -0.1*face; }
      else { f = P.punch>0.20 ? 'sailor_windup' : 'sailor_punch'; }
    }
    else if(!P.onGround) f = (P.airT>0.7 && P.vy>0) ? 'sailor_flail' : 'sailor_jump';
    else if(Math.abs(P.vx)>20) f = walkFrame('sailor', P.anim);
    else f = foeNear ? 'sailor_5' : 'sailor_1';
    spr(f, P.x, P.y, face, {rot, scale: P.punch>0 && P.punchType==='haymaker' ? 1.07 : 1});
    // Punch speed lines
    if(P.punch>0.05 && P.punch<0.24){
      ctx.save(); ctx.strokeStyle = P.punchType==='haymaker' ? '#ff5a4e' : '#111'; ctx.lineWidth = P.punchType==='haymaker' ? 4 : 3;
      if(P.punchType==='uppercut'){
        for(let k=0;k<3;k++){ const xx=P.x+face*(12+k*10); ctx.beginPath(); ctx.moveTo(xx, P.y-20); ctx.lineTo(xx, P.y-108); ctx.stroke(); }
      } else {
        for(let k=0;k<3;k++){ const yy=P.y-70+k*9; ctx.beginPath(); ctx.moveTo(P.x-face*10, yy); ctx.lineTo(P.x-face*(P.punchType==='haymaker'?56:44), yy); ctx.stroke(); }
      }
      ctx.restore();
    }
  }
  // front decor
  for(const [n,x,h,front] of ISSUE.decor) if(front) prop(n, x, GROUND+6, h);
  // fx in world
  for(const f of fx) drawFx(f);
}

function prop(name, cx, bottom, h, alpha){
  const im = IMG[name]; if(!im) return; const w = im.width*h/im.height;
  if(cx+w/2<camX-10 || cx-w/2>camX+VW+10) return;
  if(alpha!==undefined){ ctx.save(); ctx.globalAlpha = alpha; }
  ctx.drawImage(im, cx-w/2, bottom-h, w, h);
  if(alpha!==undefined) ctx.restore();
}
function dizzy(x, y){
  ctx.save(); ctx.strokeStyle='#111'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.ellipse(x, y, 26, 7, 0, 0, 7); ctx.stroke();
  for(let k=0;k<3;k++){ const a = time*5 + k*2.1; drawStar(x+Math.cos(a)*26, y+Math.sin(a)*7, 6); }
  ctx.restore();
}
function plank(s, moving){
  if(s.x+s.w<camX-20 || s.x>camX+VW+20) return;
  ctx.save();
  if(moving && s.vy){
    ctx.strokeStyle='#333'; ctx.lineWidth=3; ctx.setLineDash([6,4]);
    ctx.beginPath(); ctx.moveTo(s.x+14, 0); ctx.lineTo(s.x+14, s.y); ctx.moveTo(s.x+s.w-14, 0); ctx.lineTo(s.x+s.w-14, s.y); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.fillStyle = moving ? '#7a5a3a' : '#b2804e'; ctx.fillRect(s.x,s.y,s.w,s.h);
  ctx.fillStyle = moving ? '#9e7852' : '#d4a36e'; ctx.fillRect(s.x+2, s.y+2, s.w-4, 5);
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(s.x+2, s.y+s.h-6, s.w-4, 4);
  ctx.fillStyle = PAT.dark; ctx.fillRect(s.x, s.y, s.w, s.h);
  ctx.lineWidth=3.5; ctx.strokeStyle='#111'; ctx.strokeRect(s.x,s.y,s.w,s.h);
  ctx.lineWidth=2;
  for(let x=s.x+32;x<s.x+s.w-8;x+=32){
    ctx.beginPath(); ctx.moveTo(x,s.y); ctx.lineTo(x,s.y+s.h); ctx.stroke();
  }
  ctx.fillStyle='#222';
  [s.x+8, s.x+s.w-8].forEach(nx=>{ ctx.beginPath(); ctx.arc(nx, s.y+s.h/2, 2.5, 0, 7); ctx.fill(); });
  if(moving){
    ctx.fillStyle='#ffd23f'; ctx.strokeStyle='#111'; ctx.lineWidth=3; ctx.font="18px 'Bangers', Impact"; ctx.textAlign='center';
    const arrow = s.vy ? (s.vy<0?'▲':'▼') : (s.vx>0?'▶':'◀');
    ctx.strokeText(arrow, s.x+s.w/2, s.y+s.h+18); ctx.fillText(arrow, s.x+s.w/2, s.y+s.h+18);
  }
  ctx.restore();
}
function crumblePlank(c){
  if(c.x+c.w<camX-20 || c.x>camX+VW+20) return;
  const jx = c.state==='shake' ? (Math.random()-0.5)*6 : 0;
  const jy = c.state==='shake' ? (Math.random()-0.5)*4 : 0;
  ctx.save(); ctx.translate(jx, jy);
  ctx.fillStyle = c.state==='shake' ? '#d9885b' : '#b8926a';
  ctx.fillRect(c.x, c.y, c.w, c.h);
  ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(c.x+2, c.y+2, c.w-4, 4);
  ctx.fillStyle = PAT.dark; ctx.fillRect(c.x, c.y, c.w, c.h);
  ctx.lineWidth=3.5; ctx.strokeStyle='#111'; ctx.strokeRect(c.x, c.y, c.w, c.h);
  ctx.lineWidth=2.4; ctx.beginPath();
  ctx.moveTo(c.x+c.w*0.35, c.y); ctx.lineTo(c.x+c.w*0.43, c.y+11); ctx.lineTo(c.x+c.w*0.37, c.y+c.h);
  ctx.moveTo(c.x+c.w*0.68, c.y); ctx.lineTo(c.x+c.w*0.61, c.y+12); ctx.lineTo(c.x+c.w*0.70, c.y+c.h);
  ctx.stroke();
  ctx.restore();
}
function drawStar(x,y,r){
  ctx.beginPath(); for(let k=0;k<10;k++){ const a=-Math.PI/2+k*Math.PI/5, rr=k%2?r*0.48:r; ctx.lineTo(x+Math.cos(a)*rr, y+Math.sin(a)*rr); } ctx.closePath();
  ctx.fillStyle='#ffd23f'; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle='#111'; ctx.stroke();
}
function drawFx(f){
  const k = f.t/f.life;
  if(f.type==='word'){
    const s = k<0.15 ? 0.4 + k/0.15*0.8 : 1.2 - (k-0.15)*0.2;
    ctx.save(); ctx.translate(f.x, f.y - k*30); ctx.rotate(f.rot); ctx.scale(s,s); ctx.globalAlpha = k>0.75 ? (1-k)/0.25 : 1;
    ctx.font = f.size+"px 'Bangers', Impact, sans-serif"; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.lineJoin='round'; ctx.lineWidth = 9; ctx.strokeStyle='#111'; ctx.strokeText(f.text,0,0);
    ctx.fillStyle = f.col; ctx.fillText(f.text,0,0); ctx.restore();
  } else if(f.type==='burst'){
    ctx.save(); ctx.translate(f.x,f.y); const r = 30 + k*40; ctx.globalAlpha = 1-k;
    ctx.beginPath(); for(let i=0;i<16;i++){ const a=i/16*Math.PI*2, rr=i%2?r*0.5:r; ctx.lineTo(Math.cos(a)*rr, Math.sin(a)*rr); } ctx.closePath();
    ctx.fillStyle='#fff'; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle='#111'; ctx.stroke(); ctx.restore();
  } else if(f.type==='splinter'){
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.globalAlpha = 1-k;
    ctx.fillStyle='#c48943'; ctx.strokeStyle='#111'; ctx.lineWidth=2;
    ctx.fillRect(-10, -4, 20, 8); ctx.strokeRect(-10, -4, 20, 8);
    ctx.restore();
  } else if(f.type==='puff'){
    ctx.save(); ctx.globalAlpha = (1-k)*0.8;
    ctx.fillStyle=f.col||'#fffdf5'; ctx.strokeStyle='#111'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r*(0.6+k*0.7), 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if(f.type==='drop'){
    ctx.save(); ctx.globalAlpha = 1-k;
    ctx.fillStyle='#8fe3ff'; ctx.strokeStyle='#111'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if(f.type==='bubble'){
    const a = Math.min(1, f.t*8, (f.life-f.t)*4);
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = "17px 'Comic Neue', 'Comic Sans MS', sans-serif";
    const lines = wrap(f.text, 235); const w = Math.max(...lines.map(l=>ctx.measureText(l).width)) + 28, h = lines.length*21 + 20;
    let bx = Math.max(camX+8, Math.min(camX+VW-w-8, f.x - w/2)), by = f.y - h;
    ctx.fillStyle='#fff'; ctx.strokeStyle='#111'; ctx.lineWidth=3;
    roundRect(bx,by,w,h,16); ctx.fill(); ctx.stroke();
    const tx = Math.max(bx+20, Math.min(bx+w-20, f.x));
    ctx.beginPath(); ctx.moveTo(tx-10, by+h-2); ctx.lineTo(tx+4, by+h+22); ctx.lineTo(tx+12, by+h-2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(tx-10, by+h); ctx.lineTo(tx+4, by+h+22); ctx.lineTo(tx+12, by+h); ctx.stroke();
    ctx.fillStyle='#111'; ctx.textAlign='left'; ctx.textBaseline='top';
    lines.forEach((l,i)=>ctx.fillText(l, bx+14, by+11+i*21));
    ctx.restore();
  }
}
function wrap(t, maxW){ const words=t.split(' '); const out=[]; let line='';
  for(const w of words){ const tt = line?line+' '+w:w; if(ctx.measureText(tt).width>maxW && line){ out.push(line); line=w; } else line=tt; } out.push(line); return out; }
function roundRect(x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function fmtTime(sec){ const s = Math.max(0, Math.floor(sec)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); }

function drawHUD(){
  ctx.save();
  ctx.fillStyle='#fffdf5'; ctx.strokeStyle='#111'; ctx.lineWidth=3;
  const x = VW-346, y = 14; ctx.fillRect(x,y,222,40); ctx.strokeRect(x,y,222,40);
  for(let i=0;i<3;i++) heart(x+22+i*30, y+21, i<lives);
  drawStar(x+128, y+20, 12);
  ctx.fillStyle='#111'; ctx.font="23px 'Bangers', Impact"; ctx.textAlign='left'; ctx.textBaseline='middle';
  ctx.fillText(starCount+'/'+totalStars, x+146, y+22);

  // Combo badge when chaining hits
  if(P && P.combo >= 2 && P.comboT > 0){
    const label = P.combo === 3 ? '3x HAYMAKER!' : '2x COMBO!';
    ctx.fillStyle = P.combo === 3 ? '#ff5a4e' : '#ffd23f';
    ctx.fillRect(x, y+46, 134, 24); ctx.strokeRect(x, y+46, 134, 24);
    ctx.fillStyle='#111'; ctx.font="17px 'Bangers', Impact"; ctx.textAlign='center';
    ctx.fillText(label, x+67, y+59);
  }

  // Mini-boss health bar (Panel 6)
  if(miniLocked && !miniCleared){
    const mini = enemies.find(e=>e.bossBar && !e.dead);
    if(mini) drawBossBar(mini.name, mini.hp, mini.maxHp, '#e86f3a');
  }
  // Boss health bar (Panel 12)
  if(arenaLocked && !boss.dead){
    drawBossBar(boss.phase===2 ? boss.enragedName : boss.name, boss.hp, boss.max, boss.type==='ironjaw'?'#d96832':'#ff5a4e');
  }
  // Beat-'em-up "GO! ▶" flashing arrow when panel is cleared
  if(goBannerT > 0 && Math.floor(time*6)%2===0){
    ctx.save();
    ctx.fillStyle='#7CFC9A'; ctx.strokeStyle='#111'; ctx.lineWidth=4;
    const gx = VW - 135, gy = VH/2 - 30;
    ctx.beginPath(); ctx.moveTo(gx, gy+12); ctx.lineTo(gx+66, gy+12); ctx.lineTo(gx+66, gy); ctx.lineTo(gx+112, gy+28); ctx.lineTo(gx+66, gy+56); ctx.lineTo(gx+66, gy+44); ctx.lineTo(gx, gy+44); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle='#111'; ctx.font="28px 'Bangers', Impact"; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText('GO!', gx+46, gy+29);
    ctx.restore();
  }
  ctx.restore();
}
function drawBossBar(label, hp, max, col){
  const bw = Math.min(360, VW-300), bx = (VW-bw)/2 - 40, by = 64;
  ctx.fillStyle='#fffdf5'; ctx.fillRect(bx,by,bw,22);
  ctx.fillStyle=col; ctx.fillRect(bx,by,bw*Math.max(0,hp)/max,22);
  ctx.strokeStyle='#111'; ctx.lineWidth=3; ctx.strokeRect(bx,by,bw,22);
  ctx.fillStyle='#111'; ctx.font="20px 'Bangers', Impact"; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(label, bx+bw/2, by+12);
}
function heart(x,y,full){
  ctx.beginPath(); ctx.moveTo(x,y+9); ctx.bezierCurveTo(x-16,y-2,x-9,y-14,x,y-5); ctx.bezierCurveTo(x+9,y-14,x+16,y-2,x,y+9);
  ctx.fillStyle = full?'#ff5a4e':'#ddd'; ctx.fill(); ctx.lineWidth=2.5; ctx.strokeStyle='#111'; ctx.stroke();
}
function bigTitle(text, y, size, col){
  ctx.font = size+"px 'Bangers', Impact, sans-serif"; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.lineJoin='round'; ctx.lineWidth=size/5; ctx.strokeStyle='#111'; ctx.strokeText(text, VW/2, y);
  ctx.fillStyle=col; ctx.fillText(text, VW/2, y);
}
function drawButton(x, y, w, h, label, bg, fn){
  ctx.fillStyle = bg || '#fffdf5'; ctx.fillRect(x, y, w, h);
  ctx.lineWidth = 4; ctx.strokeStyle = '#111'; ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#111'; ctx.font = "24px 'Bangers', Impact"; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(label, x+w/2, y+h/2+1);
  uiButtons.push({x, y, w, h, fn});
}

// ---------- Comic Rack Issue Select ----------
function drawComicRack(){
  ctx.fillStyle = '#f3ead6'; ctx.fillRect(0, 0, VW, VH);
  ctx.fillStyle = PAT.dark || '#ddd'; ctx.fillRect(0, 0, VW, VH);
  ctx.lineWidth = 8; ctx.strokeStyle = '#111'; ctx.strokeRect(6, 6, VW-12, VH-12);
  bigTitle('COMIC RACK — SELECT AN ISSUE', 50, 44, '#ffd23f');
  drawSmallBtn(24, 26, 152, 38, 'STAMPS '+stampCount()+'/'+STAMP_DEFS.length, '#ffe98a', ()=>{ state='stamps'; sfx.page(); });

  const cards = ISSUES;
  const gap = 14, pad = 22;
  const cw = (VW - pad*2 - gap*(cards.length-1)) / cards.length;
  const ch = 368, cy = 94;

  cards.forEach((iss, i) => {
    const x = pad + i*(cw+gap);
    const sel = rackSel === i;
    ctx.save();
    ctx.fillStyle = '#111'; ctx.fillRect(x+5, cy+5, cw, ch);
    ctx.fillStyle = iss.coverBg || '#ffd23f'; ctx.fillRect(x, cy, cw, ch);
    ctx.lineWidth = sel ? 6 : 4; ctx.strokeStyle = sel ? '#ff5a4e' : '#111'; ctx.strokeRect(x, cy, cw, ch);

    ctx.fillStyle = '#fffdf5'; ctx.fillRect(x+8, cy+10, cw-16, 28);
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#111'; ctx.strokeRect(x+8, cy+10, cw-16, 28);
    ctx.fillStyle = '#111'; ctx.font = "17px 'Bangers', Impact"; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(iss.isBossRush ? 'ANNUAL SPECIAL #1' : 'ISSUE #'+iss.num, x+cw/2, cy+24);

    ctx.font = "21px 'Bangers', Impact"; ctx.fillStyle = iss.isBossRush ? '#ffe98a' : '#ff5a4e';
    ctx.lineWidth = 4; ctx.strokeStyle = '#111';
    const titleLines = wrap(iss.title, cw - 18);
    titleLines.forEach((l, li)=>{ ctx.strokeText(l, x+cw/2, cy+62+li*23); ctx.fillText(l, x+cw/2, cy+62+li*23); });

    if(iss.isBossRush){
      spr('hammer_raise', x+cw*0.30, cy+258, 1, {scale:0.80, tint:'rgba(45,75,115,.26)'});
      spr('admiral_slash', x+cw*0.72, cy+258, -1, {scale:0.82});
    } else {
      spr(i===0 ? 'sailor_5' : (i===1 ? 'sailor_punch' : 'sailor_flex'), x+cw*0.34, cy+258, 1, {scale:0.86});
      if(i===0) spr('officer_raise', x+cw*0.70, cy+258, -1, {scale:0.84});
      else if(i===1) spr('hammer_raise', x+cw*0.70, cy+258, -1, {scale:0.86, tint:'rgba(45,75,115,.28)'});
      else spr('admiral_slash', x+cw*0.70, cy+258, -1, {scale:0.86});
    }

    ctx.fillStyle = '#fffdf5'; ctx.fillRect(x+8, cy+274, cw-16, 82);
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#111'; ctx.strokeRect(x+8, cy+274, cw-16, 82);
    ctx.fillStyle = '#111'; ctx.font = "12px 'Comic Neue', sans-serif"; ctx.textAlign='center'; ctx.textBaseline='top';
    wrap(iss.tagline, cw-24).slice(0,2).forEach((l, li)=>ctx.fillText(l, x+cw/2, cy+281+li*15));

    const best = bestRuns[iss.id];
    ctx.font = "15px 'Bangers', Impact";
    if(best){
      ctx.fillStyle='#1b7a3d';
      const label = iss.isBossRush ? ('BEST: '+best.grade+' • '+fmtTime(best.time)) : ('BEST: '+best.grade+' • ★ '+best.stars+'/'+best.total);
      ctx.fillText(label, x+cw/2, cy+324);
    } else {
      ctx.fillStyle='#ff5a4e';
      ctx.fillText(iss.isBossRush ? '3-BOSS GAUNTLET!' : 'UNREAD — PLAY!', x+cw/2, cy+324);
    }
    ctx.restore();

    uiButtons.push({x, y:cy, w:cw, h:ch, fn:()=>{ rackSel = i; selectIssue(i); }});
  });
  ctx.fillStyle = '#111'; ctx.font = "19px 'Bangers', Impact"; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText('CLICK AN ISSUE OR USE ◀ ▶ + ENTER / SPACE   •   EARN ALL 8 COLLECTOR STAMPS!', VW/2, VH - 30);
}

// ---------- Collector's Stamp Book ----------
function drawStampBook(){
  ctx.fillStyle = '#f3ead6'; ctx.fillRect(0, 0, VW, VH);
  ctx.fillStyle = PAT.dark || '#ddd'; ctx.fillRect(0, 0, VW, VH);
  ctx.lineWidth = 8; ctx.strokeStyle = '#111'; ctx.strokeRect(6, 6, VW-12, VH-12);
  bigTitle('COLLECTOR\'S STAMP BOOK ('+stampCount()+'/'+STAMP_DEFS.length+')', 50, 44, '#ffd23f');
  drawSmallBtn(24, 26, 134, 38, '◀ RACK', '#fffdf5', ()=>{ state='rack'; sfx.page(); });

  const cols = 4, rows = 2, gap = 16, pad = 26;
  const cw = (VW - pad*2 - gap*(cols-1)) / cols;
  const ch = 176, y0 = 96;

  STAMP_DEFS.forEach((st, idx) => {
    const col = idx % cols, row = Math.floor(idx / cols);
    const x = pad + col*(cw+gap), y = y0 + row*(ch+gap);
    const got = !!earnedStamps[st.id];
    ctx.save();
    ctx.fillStyle = '#111'; ctx.fillRect(x+4, y+4, cw, ch);
    ctx.fillStyle = got ? '#fffdf5' : '#e6dec9'; ctx.fillRect(x, y, cw, ch);
    ctx.lineWidth = 3.5; ctx.strokeStyle = got ? '#111' : '#8a806c'; ctx.strokeRect(x, y, cw, ch);

    // Ink stamp emblem
    ctx.save();
    ctx.translate(x + cw/2, y + 60);
    ctx.rotate(got ? -0.14 : 0);
    ctx.lineWidth = got ? 4 : 2.5;
    ctx.strokeStyle = got ? '#d9362b' : '#9e9480';
    ctx.fillStyle = got ? 'rgba(255,210,63,.28)' : 'rgba(0,0,0,.04)';
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 27, 0, 7); ctx.stroke();
    ctx.fillStyle = got ? '#d9362b' : '#9e9480';
    ctx.font = "28px 'Bangers', Impact"; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(got ? '★' : '?', 0, 2);
    ctx.restore();

    ctx.fillStyle = got ? '#111' : '#6e6656';
    ctx.font = "19px 'Bangers', Impact"; ctx.textAlign='center'; ctx.textBaseline='top';
    ctx.fillText(st.title, x + cw/2, y + 104);
    ctx.font = "12px 'Comic Neue', sans-serif";
    wrap(st.desc, cw - 18).slice(0, 2).forEach((l, li) => ctx.fillText(l, x + cw/2, y + 129 + li*15));
    ctx.restore();
  });

  ctx.fillStyle = '#111'; ctx.font = "18px 'Bangers', Impact"; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText('PRESS ESC / SPACE OR CLICK ◀ RACK TO RETURN', VW/2, VH - 32);
}

function drawStampToast(){
  if(!stampToast) return;
  const a = Math.min(1, stampToast.t * 2.5, (3.8 - stampToast.t) * 4);
  if(a <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, a));
  const tw = 340, th = 54, tx = VW/2 - tw/2, ty = 64;
  ctx.fillStyle = '#111'; ctx.fillRect(tx+4, ty+4, tw, th);
  ctx.fillStyle = '#ffe98a'; ctx.fillRect(tx, ty, tw, th);
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#111'; ctx.strokeRect(tx, ty, tw, th);
  ctx.fillStyle = '#d9362b'; ctx.font = "20px 'Bangers', Impact"; ctx.textAlign='center'; ctx.textBaseline='top';
  ctx.fillText('★ STAMP EARNED: ' + stampToast.title + '!', VW/2, ty + 7);
  ctx.fillStyle = '#111'; ctx.font = "13px 'Comic Neue', sans-serif";
  ctx.fillText(stampToast.desc, VW/2, ty + 31);
  ctx.restore();
}

function drawIntroPage(){
  ctx.fillStyle = '#fffdf5'; ctx.fillRect(0, 0, VW, VH);
  ctx.lineWidth = 8; ctx.strokeStyle = '#111'; ctx.strokeRect(6, 6, VW-12, VH-12);
  const pad = 22, gap = 14, pw = (VW - pad*2 - gap)/2, ph = (VH - 78 - pad - gap)/2;

  for(let i=0;i<4;i++){
    const col = i%2, row = Math.floor(i/2);
    const x = pad + col*(pw+gap), y = pad + row*(ph+gap);
    const p = ISSUE.intro[i];
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, pw, ph); ctx.clip();
    if(i >= introStep){
      ctx.fillStyle = '#ece3cf'; ctx.fillRect(x, y, pw, ph);
      ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.font = "44px 'Bangers', Impact"; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText('?', x+pw/2, y+ph/2);
    } else {
      ctx.fillStyle = p.bg; ctx.fillRect(x, y, pw, ph);
      ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = PAT[i] || PAT[0]; ctx.fillRect(x, y, pw, ph); ctx.restore();
      spr(p.pose, x + pw*p.sx, y + ph - 6, p.face, {scale:p.scale||0.95, tint:p.tint||null});
      if(p.extra) spr(p.extra.pose, x + pw*p.extra.sx, y + ph - 6, p.extra.face, {scale:0.9});
      if(p.compass) drawCompass(x + pw*0.36, y + ph*0.64, 22);
      ctx.font = "13px 'Comic Neue', sans-serif";
      const tw = ctx.measureText(p.cap).width;
      ctx.fillStyle = '#ffe98a'; ctx.fillRect(x+8, y+8, tw+16, 22);
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#111'; ctx.strokeRect(x+8, y+8, tw+16, 22);
      ctx.fillStyle = '#111'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText(p.cap, x+16, y+19);
      ctx.font = "14px 'Comic Neue', sans-serif";
      const lines = wrap(p.bubble, pw*0.58);
      const bw = Math.max(...lines.map(l=>ctx.measureText(l).width)) + 20, bh = lines.length*17 + 14;
      const bx = i===1 && ISSUE.num===1 ? x + pw - bw - 10 : x + 10, by = y + 38;
      ctx.fillStyle='#fff'; ctx.strokeStyle='#111'; ctx.lineWidth=2.5;
      roundRect(bx, by, bw, bh, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle='#111'; ctx.textAlign='left'; ctx.textBaseline='top';
      lines.forEach((l,li)=>ctx.fillText(l, bx+10, by+7+li*17));
    }
    ctx.restore();
    ctx.lineWidth = 4; ctx.strokeStyle = '#111'; ctx.strokeRect(x, y, pw, ph);
  }
  const prompt = introStep < 4 ? 'TAP OR PRESS ANY KEY FOR NEXT PANEL ('+introStep+'/4)   •   ESC TO SKIP' : 'TAP OR PRESS ANY KEY TO START ISSUE #'+ISSUE.num+'!';
  ctx.fillStyle = '#111'; ctx.font = "22px 'Bangers', Impact"; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(prompt, VW/2, VH - 28);
}

function drawPauseOverlay(){
  ctx.fillStyle = 'rgba(20,15,10,.66)'; ctx.fillRect(0, 0, VW, VH);
  const cw = Math.min(540, VW-40), ch = 474, cx = (VW-cw)/2, cy = (VH-ch)/2;
  ctx.fillStyle = '#fffdf5'; ctx.fillRect(cx, cy, cw, ch);
  ctx.lineWidth = 6; ctx.strokeStyle = '#111'; ctx.strokeRect(cx, cy, cw, ch);
  bigTitle('PAUSED — ISSUE #'+ISSUE.num, cy + 36, 42, '#ffd23f');

  const curP = Math.max(0, Math.min(PANELS.length-1, Math.floor(P.x/1000)));
  const sw = (cw - 60) / PANELS.length;
  for(let i=0;i<PANELS.length;i++){
    const px = cx + 30 + i*sw;
    ctx.fillStyle = i < curP ? '#7CFC9A' : (i === curP ? '#ffd23f' : '#e6decb');
    ctx.fillRect(px+2, cy+68, sw-4, 15);
    ctx.lineWidth = 2; ctx.strokeStyle = '#111'; ctx.strokeRect(px+2, cy+68, sw-4, 15);
  }
  ctx.fillStyle = '#111'; ctx.font = "14px 'Comic Neue', sans-serif"; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText('Panel '+(curP+1)+'/'+PANELS.length+'  •  Stars: '+starCount+'/'+totalStars+'  •  Time: '+fmtTime(time), VW/2, cy+98);

  // Settings row: SFX / Music / Shake toggles
  const tw = (cw - 80 - 16) / 3, tx0 = cx + 40, ty = cy + 116;
  drawSmallBtn(tx0, ty, tw, 36, 'SFX: '+(muted||sfxMuted?'OFF':'ON'), (muted||sfxMuted)?'#ddd':'#c8e3a5', toggleSfx);
  drawSmallBtn(tx0+tw+8, ty, tw, 36, 'MUSIC: '+(muted||musicMuted?'OFF':'ON'), (muted||musicMuted)?'#ddd':'#9fd3e8', toggleMusic);
  drawSmallBtn(tx0+(tw+8)*2, ty, tw, 36, 'SHAKE: '+(reducedShake?'LOW':'FULL'), reducedShake?'#ffe98a':'#f6c88a', toggleReducedShake);

  // Action buttons
  const bw = cw - 80, bx = cx + 40;
  drawButton(bx, cy+164, bw, 42, 'RESUME  (ESC / P)', '#7CFC9A', ()=>{ state='play'; });
  drawButton(bx, cy+214, bw, 42, 'RETRY CHECKPOINT  (R)', '#ffe98a', ()=>{ retryCheckpoint(); });
  drawButton(bx, cy+264, bw, 42, 'RESTART ISSUE  (N)', '#ffb3a7', ()=>{ startPlay(); });
  drawButton(bx, cy+314, bw, 42, 'COMIC RACK  (C)', '#d9c2ec', ()=>{ state='rack'; });

  // Compact Controls Card
  ctx.fillStyle='#f3ead6'; ctx.fillRect(bx, cy+368, bw, 88);
  ctx.lineWidth=2.5; ctx.strokeStyle='#111'; ctx.strokeRect(bx, cy+368, bw, 88);
  ctx.fillStyle='#111'; ctx.font="16px 'Bangers', Impact"; ctx.textAlign='center'; ctx.textBaseline='top';
  ctx.fillText('CONTROLS (KEYBOARD / GAMEPAD / TOUCH)', VW/2, cy+374);
  ctx.font="13px 'Comic Neue', sans-serif";
  ctx.fillText('Move: ←→ / AD   •   Jump & Double-Jump: Space / W / A-Btn', VW/2, cy+397);
  ctx.fillText('3-Hit Combo: X / J / Z (×3)   •   Uppercut: ↑ + POW   •   Air Punch: Jump + POW', VW/2, cy+416);
  ctx.fillText('Smash Crates for Loot  •  Punch Barrels & Cannonballs Back!', VW/2, cy+435);
}
function drawSmallBtn(x, y, w, h, label, bg, fn){
  ctx.fillStyle = bg || '#fffdf5'; ctx.fillRect(x, y, w, h);
  ctx.lineWidth = 3; ctx.strokeStyle = '#111'; ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#111'; ctx.font = "17px 'Bangers', Impact"; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(label, x+w/2, y+h/2+1);
  uiButtons.push({x, y, w, h, fn});
}

function coverScreen(title, sub, sprite, sub2, teaser){
  ctx.fillStyle = (ISSUE && ISSUE.coverBg) || '#ffd23f'; ctx.fillRect(0,0,VW,VH);
  ctx.fillStyle = PAT.cover || PAT[0]; ctx.fillRect(0,0,VW,VH);
  ctx.save(); ctx.strokeStyle='rgba(0,0,0,.12)'; ctx.lineWidth=8;
  for(let k=0;k<40;k++){ const a=k/40*Math.PI*2+time*0.05; ctx.beginPath(); ctx.moveTo(VW/2+Math.cos(a)*90,VH*0.62+Math.sin(a)*90); ctx.lineTo(VW/2+Math.cos(a)*1200, VH*0.62+Math.sin(a)*1200); ctx.stroke(); }
  ctx.restore();
  ctx.lineWidth=8; ctx.strokeStyle='#111'; ctx.strokeRect(10,10,VW-20,VH-20);
  bigTitle(title, 78, 72, '#ff5a4e');
  ctx.save(); ctx.translate(VW/2, 0);
  if(Array.isArray(sprite)) sprite.forEach(s=>spr(s.n, s.x, teaser ? 388 : 426, s.f, {scale:s.scale||1.45, tint:s.tint||null}));
  ctx.restore();
  ctx.fillStyle='#fffdf5'; ctx.strokeStyle='#111'; ctx.lineWidth=3;
  ctx.font="18px 'Comic Neue', 'Comic Sans MS', sans-serif"; const tw = ctx.measureText(sub).width;
  ctx.fillRect(VW/2-tw/2-16, 124, tw+32, 34); ctx.strokeRect(VW/2-tw/2-16, 124, tw+32, 34);
  ctx.fillStyle='#111'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(sub, VW/2, 142);
  if(teaser){
    ctx.font="15px 'Comic Neue', 'Comic Sans MS', sans-serif"; const tw2 = ctx.measureText(teaser).width;
    ctx.fillStyle='#ffe98a'; ctx.fillRect(VW/2-tw2/2-14, 404, tw2+28, 28); ctx.strokeRect(VW/2-tw2/2-14, 404, tw2+28, 28);
    ctx.fillStyle='#111'; ctx.fillText(teaser, VW/2, 418);
  }
  if(sub2 && Math.floor(time*2)%2===0) bigTitle(sub2, 492, 32, '#fffdf5');
}

function render(){
  uiButtons = [];
  ctx.setTransform(scale*dpr,0,0,scale*dpr,0,0);
  ctx.clearRect(0,0,VW,VH);
  if(state==='title'){
    coverScreen('GRAPHITE BAY', 'Comic-Book Action Anthology  •  3 Issues + Boss Rush Annual', ISSUE.coverSprites, 'TAP OR PRESS ANY KEY');
    return;
  }
  if(state==='rack'){
    drawComicRack();
    drawStampToast();
    return;
  }
  if(state==='stamps'){
    drawStampBook();
    return;
  }
  if(state==='intro'){
    drawIntroPage();
    return;
  }
  const shakeMul = reducedShake ? 0.25 : 1;
  const sx = shake>0 ? (Math.random()-0.5)*14*shake/0.3*shakeMul : 0, sy = shake>0 ? (Math.random()-0.5)*10*shake/0.3*shakeMul : 0;
  ctx.save(); ctx.translate(-Math.round(camX)+sx, sy);
  drawWorld();
  ctx.restore();
  drawHUD();
  // Viewport comic speed-lines during Haymakers or Boss Phase 2
  if(speedLineT > 0 || (arenaLocked && boss && boss.phase===2 && !boss.dead)){
    ctx.save();
    ctx.strokeStyle = speedLineT > 0 ? 'rgba(17,17,17,.26)' : 'rgba(255,70,40,.18)';
    ctx.lineWidth = 3;
    const cx = VW/2, cy = VH/2;
    for(let k=0;k<28;k++){
      const a = k/28*Math.PI*2 + Math.floor(time*14)*0.11;
      const r0 = Math.min(VW, VH)*0.42 + (k%3)*26;
      ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*r0, cy+Math.sin(a)*r0); ctx.lineTo(cx+Math.cos(a)*760, cy+Math.sin(a)*760); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.lineWidth=8; ctx.strokeStyle='#111'; ctx.strokeRect(4,4,VW-8,VH-8);
  // Printed comic issue corner badge
  if(ISSUE){
    ctx.save();
    ctx.fillStyle='#fffdf5'; ctx.strokeStyle='#111'; ctx.lineWidth=3;
    ctx.fillRect(10, VH-36, 56, 26); ctx.strokeRect(10, VH-36, 56, 26);
    ctx.fillStyle='#111'; ctx.font="17px 'Bangers', Impact"; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(ISSUE.isBossRush ? 'ANN' : '#'+ISSUE.num, 38, VH-22);
    ctx.restore();
  }
  if(state==='pause'){
    drawPauseOverlay();
  }
  if(state==='over'){
    ctx.fillStyle='rgba(20,15,10,.62)'; ctx.fillRect(0,0,VW,VH);
    bigTitle('TO BE CONTINUED...', VH/2-95, 64, '#ff5a4e');
    const bw = 240;
    drawButton(VW/2 - bw - 12, VH/2 + 5, bw, 54, 'RETRY CHECKPOINT', '#7CFC9A', ()=>{ if(lock<=0) CG.showAd('midgame', ()=>retryCheckpoint()); });
    drawButton(VW/2 + 12, VH/2 + 5, bw, 54, 'RESTART ISSUE (R)', '#ffe98a', ()=>{ if(lock<=0) CG.showAd('midgame', ()=>startPlay()); });
    if(CG.available){
      drawButton(VW/2 - 140, VH/2 + 72, 280, 44, 'WATCH AD: REVIVE (3 ♥)', '#9fd3e8', ()=>{ if(lock<=0) CG.showAd('rewarded', (ok)=>{ if(ok) retryCheckpoint(); }); });
    }
    ctx.fillStyle='#fffdf5'; ctx.font="16px 'Comic Neue', sans-serif"; ctx.textAlign='center';
    ctx.fillText('SPACE / ENTER: Retry Checkpoint   •   R: Restart Issue', VW/2, VH/2 + (CG.available ? 136 : 92));
  }
  if(state==='win'){
    const grade = calcGrade();
    if(ISSUE.id === 'issue3'){
      const s1 = bestRuns.issue1 ? bestRuns.issue1.stars : 0;
      const s2 = bestRuns.issue2 ? bestRuns.issue2.stars : 0;
      const s3 = bestRuns.issue3 ? bestRuns.issue3.stars : starCount;
      const totAll = (ISSUES[0].stars.length + ISSUES[1].stars.length + ISSUES[2].stars.length);
      coverScreen(
        'TRILOGY COMPLETE!',
        'Issue #3: '+grade+'  •  Anthology Stars: '+(s1+s2+s3)+'/'+totAll+'  •  Stamps: '+stampCount()+'/'+STAMP_DEFS.length,
        ISSUE.winSprites,
        '',
        'GRAPHITE BAY IS FREE! TEST YOUR METTLE IN THE BOSS RUSH ANNUAL SPECIAL!'
      );
      drawButton(VW/2 - 265, 452, 250, 50, 'PLAY BOSS RUSH ▶', '#ff6b57', ()=>{ if(lock<=0) selectIssue(3); });
      drawButton(VW/2 + 15,  452, 250, 50, 'COMIC RACK', '#7CFC9A', ()=>{ if(lock<=0) state='rack'; });
    } else if(ISSUE.isBossRush){
      coverScreen(
        'ANNUAL SPECIAL COMPLETE!',
        'Grade: '+grade+'  •  Time: '+fmtTime(time)+'  •  Hearts Left: '+lives+'/3  •  Stamps: '+stampCount()+'/'+STAMP_DEFS.length,
        ISSUE.winSprites,
        '',
        ISSUE.teaser
      );
      drawButton(VW/2 - 265, 452, 250, 50, 'REPLAY BOSS RUSH', '#7CFC9A', ()=>{ if(lock<=0) startPlay(); });
      drawButton(VW/2 + 15,  452, 250, 50, 'COMIC RACK', '#fffdf5', ()=>{ if(lock<=0) state='rack'; });
    } else {
      coverScreen(
        'THE END! (ISSUE #'+ISSUE.num+')',
        'Grade: '+grade+'  •  Stars: '+starCount+'/'+totalStars+'  •  KOs: '+koCount+'  •  Time: '+fmtTime(time),
        ISSUE.winSprites,
        '',
        ISSUE.teaser
      );
      const hasNext = curIssueIdx + 1 < ISSUES.length;
      if(hasNext){
        drawButton(VW/2 - 265, 452, 250, 50, 'PLAY ISSUE #'+(ISSUE.num+1)+' ▶', '#7CFC9A', ()=>{ if(lock<=0) selectIssue(curIssueIdx+1); });
        drawButton(VW/2 + 15,  452, 250, 50, 'COMIC RACK', '#fffdf5', ()=>{ if(lock<=0) state='rack'; });
      } else {
        drawButton(VW/2 - 265, 452, 250, 50, 'COMIC RACK', '#7CFC9A', ()=>{ if(lock<=0) state='rack'; });
        drawButton(VW/2 + 15,  452, 250, 50, 'REPLAY ISSUE (R)', '#fffdf5', ()=>{ if(lock<=0) startPlay(); });
      }
    }
  }
  drawStampToast();
}

// ---------- loop ----------
let last = 0, lock = 0, prevState = '';
function frame(t){
  const dt = Math.min(0.033, (t-last)/1000 || 0); last = t;
  if(adPlaying){ requestAnimationFrame(frame); return; }
  pollGamepad();
  if(state!==prevState){
    if(state==='over'||state==='win') lock = 0.7;
    CG.gameplay(state==='play');
    prevState = state;
  }
  if(lock>0){ lock -= dt; anyPressed = false; }
  if(state==='title' && anyPressed){ anyPressed=false; state='rack'; sfx.page(); }
  else if(state==='intro' && anyPressed){
    anyPressed=false;
    if(introStep < 4){ introStep++; sfx.page(); }
    else { startPlay(); }
  }
  else if(state==='winning'){ time+=dt; for(const f of fx) f.t+=dt; fx=fx.filter(f=>f.t<f.life); updateBoss(dt); shake=Math.max(0,shake-dt); }
  if(stampToast){ stampToast.t -= dt; if(stampToast.t <= 0) stampToast = null; }
  anyPressed = (state==='play' || state==='pause' || state==='over' || state==='rack' || state==='win' || state==='stamps') ? false : anyPressed;
  if(state==='play'){ const steps = 2; for(let i=0;i<steps;i++) update(dt/steps); }
  tickMusic(dt);
  render();
  requestAnimationFrame(frame);
}
resize();
// Kocka Studio card over the page while the game loads beneath it; skipped under automated tests.
if (typeof playKockaIntro === 'function' && !navigator.webdriver) {
  playKockaIntro().then(() => { anyPressed = false; });
}
(async () => {
  await CG.init();
  CG.loadingStart();
  await Promise.all([
    loadAll(),
    document.fonts
      ? Promise.race([Promise.all([document.fonts.load("40px Bangers"), document.fonts.load("17px 'Comic Neue'")]), new Promise(r=>setTimeout(r,1500))])
      : 0
  ]);
  CG.loadingStop();
  loadIssue(0); reset(true); state = 'title';
  window.__game = {
    get P(){return P}, get state(){return state}, set state(v){state=v},
    get boss(){return boss}, get enemies(){return enemies}, get checkpoint(){return checkpoint},
    get issue(){return ISSUE}, selectIssue, keys,
    step:(n,dt)=>{for(let i=0;i<n;i++){update(dt);} render();}, reset, retryCheckpoint
  };
  requestAnimationFrame(frame);
})();

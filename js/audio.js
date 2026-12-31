'use strict';
// ===== 晶片音樂與音效（WebAudio 即時合成，無音檔）=====
const AU = (() => {
  let ac, mus, sfx, noise, cur = null, timer = null, pos = 0, nextT = 0;
  const vol = { music:.5, sfx:.7 };
  const N = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 };
  const freq = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return 440 * Math.pow(2, (N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
  // 每首：bpm、和弦（每小節 8 個八分音符）、旋律（音名:長度，- 為休止）
  const SONGS = {
    title: { bpm:76, ch:['A2 C4 E4','F2 A3 C4','C3 E4 G4','G2 B3 D4','A2 C4 E4','F2 A3 C4','D3 F4 A4','E3 G#3 B3'], arp:'harp', mel:'E5:3 D5:1 C5:2 A4:2 C5:3 B4:1 A4:4 G4:2 C5:2 E5:4 D5:6 -:2 E5:3 D5:1 C5:2 E5:2 F5:3 E5:1 C5:4 D5:2 F5:2 A5:4 G#5:6 -:2', wave:'triangle' },
    town:  { bpm:104, ch:['D3 F4 A4','C3 E4 G4','Bb2 D4 F4','A2 C4 E4','D3 F4 A4','F2 A3 C4','G2 Bb3 D4','A2 C#4 E4'], arp:'lute', mel:'A4:2 D5:2 E5:1 F5:1 E5:2 C5:3 D5:1 G4:4 F4:2 Bb4:2 D5:2 C5:2 A4:6 -:2 D5:2 F5:2 E5:1 D5:1 A4:2 C5:3 A4:1 F4:4 G4:2 Bb4:2 D5:1 E5:1 F5:2 E5:6 -:2', wave:'triangle', drum:'soft' },
    forest:{ bpm:84, ch:['E3 G4 B4','E3 G4 C5','A2 C4 E4','B2 D#4 F#4'], arp:'harp', mel:'B4:4 -:2 G4:2 C5:3 B4:1 G4:4 A4:2 E5:2 C5:4 B4:6 -:2', wave:'sine' },
    battle:{ bpm:150, ch:['A2 C4 E4','A2 C4 E4','F2 A3 C4','G2 B3 D4','A2 C4 E4','C3 E4 G4','F2 A3 C4','E3 G#3 B3'], arp:'drive', mel:'A4:2 E5:2 D5:1 C5:1 B4:1 C5:1 A4:4 C5:2 E5:2 F5:3 E5:1 C5:2 A4:2 B4:2 D5:2 G5:4 E5:2 A5:2 G5:1 E5:1 D5:1 E5:1 G5:4 E5:2 C5:2 F5:2 E5:2 D5:2 C5:2 B4:4 G#4:4', wave:'square', drum:'rock' },
    boss:  { bpm:164, ch:['D3 F4 A4','D3 F4 G#4','Bb2 D4 F4','A2 C#4 E4','D3 F4 A4','G2 Bb3 D4','Eb3 G4 Bb4','A2 C#4 G4'], arp:'organ', mel:'D5:1 -:1 D5:1 F5:1 A5:4 G#5:2 F5:2 D5:2 G#4:2 Bb4:2 D5:2 F5:2 D5:2 E5:4 C#5:4 A5:3 G5:1 F5:2 D5:2 G5:3 F5:1 D5:2 Bb4:2 Eb5:2 G5:2 Bb5:4 A5:6 -:2', wave:'sawtooth', drum:'rock' },
    port:  { bpm:118, ch:['G2 B3 D4','E3 G4 B4','C3 E4 G4','D3 F#4 A4','G2 B3 D4','C3 E4 G4','A2 C4 E4','D3 F#4 A4'], arp:'lute', mel:'D5:2 B4:1 D5:1 G5:3 F#5:1 E5:3 D5:1 B4:4 C5:2 E5:2 G5:2 E5:2 F#5:2 E5:1 D5:1 A4:4 B4:2 D5:2 G5:2 A5:2 G5:3 E5:1 C5:4 E5:2 C5:2 A4:2 C5:2 D5:6 -:2', wave:'triangle', drum:'soft' },
    sewer: { bpm:78, ch:['D3 F4 A4','Bb2 D4 F4','G2 Bb3 D4','A2 C#4 E4'], arp:'harp', mel:'-:2 A4:2 F4:3 E4:1 D4:4 -:4 -:2 D5:2 Bb4:3 A4:1 C#5:4 E4:4', wave:'sine' },
    marsh: { bpm:72, ch:['E3 G4 B4','C3 E4 G4','A2 C4 E4','B2 D#4 F#4'], arp:'harp', mel:'-:2 E5:3 D5:1 B4:2 -:2 G4:2 A4:2 C5:2 E5:3 D5:1 C5:2 A4:2 F#4:6 -:2', wave:'sine' },
    abbey: { bpm:60, ch:['D3 F4 A4','G2 Bb3 D4','C3 E4 G4','A2 C#4 E4','Bb2 D4 F4','F2 A3 C4','G2 Bb3 D4','A2 C#4 E4'], arp:'organ', mel:'A4:4 D5:4 Bb4:6 A4:2 G4:4 C5:4 A4:6 -:2 D5:4 F5:4 C5:6 A4:2 Bb4:4 G4:4 A4:6 -:2', wave:'triangle' },
    mine:  { bpm:92, ch:['D3 A3 D4','C3 G3 C4','Bb2 F3 Bb3','A2 E3 A3','D3 A3 D4','F3 A3 C4','G2 D3 G3','A2 E3 A3'], arp:'lute', mel:'D4:3 E4:1 F4:2 A4:2 G4:3 E4:1 C4:4 D4:2 F4:2 Bb4:2 A4:2 E4:6 -:2 A4:3 G4:1 F4:2 D4:2 F4:2 A4:2 C5:4 Bb4:2 A4:2 G4:2 D4:2 E4:6 -:2', wave:'triangle', drum:'soft' },
    forge: { bpm:116, ch:['D3 F4 A4','D3 F4 A4','Bb2 D4 F4','C3 E4 G4','G2 Bb3 D4','D3 F4 A4','Eb3 G4 Bb4','A2 C#4 E4'], arp:'organ', mel:'D5:2 -:2 A4:1 D5:1 F5:2 E5:3 D5:1 A4:4 Bb4:2 D5:2 F5:3 D5:1 E5:2 G5:2 C5:4 Bb4:2 G4:2 D5:3 Bb4:1 A4:2 F4:2 D5:4 G5:2 Eb5:2 Bb4:4 A4:2 C#5:2 E5:4', wave:'square', drum:'soft' },
    hall:  { bpm:54, ch:['D3 F4 A4','Bb2 D4 F4','F2 A3 C4','C3 E4 G4','G2 Bb3 D4','D3 F4 A4','Bb2 D4 F4','A2 C#4 E4'], arp:'harp', mel:'A5:4 -:2 F5:2 D5:4 F5:4 C5:6 A4:2 G4:4 E5:4 D5:6 Bb4:2 A4:4 F5:4 D5:4 F5:2 A5:2 E5:6 -:2', wave:'sine' },
    ridge: { bpm:88, ch:['A2 C4 E4','F2 A3 C4','D3 F4 A4','E3 G#3 B3','A2 C4 E4','G2 B3 D4','F2 A3 C4','E3 G#3 B3'], arp:'harp', mel:'A4:3 B4:1 C5:2 E5:2 D5:3 C5:1 A4:4 F4:2 A4:2 D5:3 C5:1 B4:6 -:2 E5:3 D5:1 C5:2 A4:2 G4:2 B4:2 D5:4 C5:2 A4:2 F4:2 A4:2 G#4:6 -:2', wave:'triangle', drum:'soft' },
    fort:  { bpm:100, ch:['D3 F4 A4','D3 F4 A4','Bb2 D4 F4','Bb2 D4 F4','G2 Bb3 D4','G2 Bb3 D4','A2 C#4 E4','A2 C#4 G4'], arp:'organ', mel:'D4:4 A4:2 F4:2 E4:2 F4:2 D4:4 Bb4:4 A4:2 F4:2 G4:6 -:2 Bb4:3 A4:1 G4:2 D4:2 F4:4 E4:2 D4:2 C#4:4 E4:4 G4:4 A4:2 -:2', wave:'triangle', drum:'soft' },
    spire: { bpm:80, ch:['E3 G4 B4','F3 A4 C5','D3 F#4 A4','Eb3 G4 Bb4','C3 E4 G4','B2 D#4 F#4','A2 C4 E4','B2 D#4 A4'], arp:'harp', mel:'B5:3 G5:1 E5:4 C6:3 A5:1 F5:4 A5:2 F#5:2 D5:4 Bb5:2 G5:2 Eb5:4 E5:2 G5:2 C6:4 B5:6 -:2 A5:2 E5:2 C5:2 E5:2 D#5:6 -:2', wave:'sine' },
    apex:  { bpm:58, ch:['A2 C4 E4','F2 A3 C4','C3 E4 G4','E3 G#3 B3'], arp:'harp', mel:'E5:4 -:2 C5:2 A4:6 -:2 G4:4 E5:4 D5:2 B4:2 G#4:4', wave:'sine' },
    judge: { bpm:172, ch:['E3 G4 B4','E3 G4 B4','C3 E4 G4','D3 F#4 A4','E3 G4 B4','A2 C4 E4','F3 A4 C5','B2 D#4 F#4'], arp:'organ', mel:'E5:1 -:1 E5:1 G5:1 B5:4 A5:2 G5:2 F#5:2 E5:2 G5:3 E5:1 C5:2 E5:2 F#5:2 A5:2 D5:4 B5:2 E5:2 G5:2 B5:2 C6:3 B5:1 A5:2 E5:2 A5:2 F5:2 C5:2 F5:2 D#5:4 F#5:2 B4:2', wave:'sawtooth', drum:'rock' },
    capital:{ bpm:92, ch:['A2 C4 E4','F2 A3 C4','D3 F4 A4','E3 G#3 B3','C3 E4 G4','G2 B3 D4','F2 A3 C4','E3 G#3 B3'], arp:'lute', mel:'E5:3 D5:1 C5:4 A4:3 C5:1 F5:4 A5:2 F5:2 D5:4 B4:6 -:2 G5:3 E5:1 C5:4 D5:3 B4:1 G4:4 A4:2 C5:2 F5:2 E5:2 G#4:6 -:2', wave:'triangle', drum:'soft' },
    abyss: { bpm:64, ch:['D3 F#4 A4','Bb2 D4 F4','G2 Bb3 D4','F2 A3 C4','Eb3 G4 Bb4','C3 Eb4 G4','D3 F4 A4','A2 C#4 E4'], arp:'harp', mel:'A5:4 F#5:4 -:2 D5:2 F5:4 G5:4 D5:4 C5:6 -:2 Bb5:4 G5:2 Eb5:2 G5:4 C5:4 -:2 F5:2 A5:4 E5:6 -:2', wave:'sine' },
    edge:  { bpm:58, ch:['A2 C4 E4','F2 A3 C4','C3 E4 G4','G2 B3 D4','F2 A3 C4','C3 E4 G4','D3 F4 A4','E3 G#3 B3'], arp:'harp', mel:'E5:6 D5:2 C5:4 A4:4 G4:4 C5:4 D5:6 -:2 A4:4 C5:4 E5:4 G5:4 F5:4 D5:4 E5:6 -:2', wave:'sine', crackle:true },
    proxy: { bpm:168, ch:['C3 Eb4 G4','C3 Eb4 G4','Ab2 C4 Eb4','G2 B3 D4','C3 Eb4 G4','F3 Ab4 C5','Db3 F4 Ab4','G2 B3 F4'], arp:'organ', mel:'C5:1 -:1 C5:1 Eb5:1 G5:4 F5:2 Eb5:2 D5:2 C5:2 Eb5:3 C5:1 Ab4:2 C5:2 D5:2 G5:2 B4:4 G5:2 C5:2 Eb5:2 G5:2 Ab5:3 G5:1 F5:2 C5:2 F5:2 Db5:2 Ab4:2 Db5:2 D5:4 F5:2 B4:2', wave:'sawtooth', drum:'rock' },
    // 最終戰：標題主旋律的變奏，先以管風琴重現，再升高八度疾走
    final: { bpm:158, ch:['A2 C4 E4','F2 A3 C4','C3 E4 G4','G2 B3 D4','A2 C4 E4','F2 A3 C4','D3 F4 A4','E3 G#3 B3','A2 C4 E4','F2 A3 C4','C3 E4 G4','G2 B3 D4','D3 F4 A4','F2 A3 C4','E3 G#3 B3','E3 G#3 D4'], arp:'organ', mel:'E5:3 D5:1 C5:2 A4:2 C5:3 B4:1 A4:4 G4:2 C5:2 E5:4 D5:6 -:2 E5:3 D5:1 C5:2 E5:2 F5:3 E5:1 C5:4 D5:2 F5:2 A5:4 G#5:6 -:2 A5:1 E5:1 A5:1 G5:1 E5:2 C5:2 F5:1 C5:1 F5:1 E5:1 C5:2 A4:2 G5:1 E5:1 G5:1 C6:1 G5:4 B5:2 G5:2 D5:4 A5:3 F5:1 D5:2 F5:2 A5:2 C6:2 A5:4 B5:3 A5:1 G#5:2 E5:2 G#5:4 B5:4', wave:'sawtooth', drum:'rock' },
    dawn:  { bpm:80, ch:['C3 E4 G4','G2 B3 D4','A2 C4 E4','F2 A3 C4','C3 E4 G4','G2 B3 D4','F2 A3 C4','C3 E4 G4'], arp:'harp', mel:'G5:3 F5:1 E5:2 C5:2 D5:3 E5:1 D5:4 C5:2 E5:2 G5:4 A5:6 -:2 G5:3 F5:1 E5:2 G5:2 B5:3 A5:1 G5:4 A5:2 F5:2 D5:4 C5:6 -:2', wave:'triangle' },
    camp:  { bpm:66, ch:['C3 E4 G4','A2 C4 E4','F2 A3 C4','G2 B3 D4'], arp:'harp', mel:'G4:4 E5:4 D5:2 C5:2 A4:4 C5:4 A4:2 G4:2 D5:6 -:2', wave:'sine', crackle:true },
    win:   { bpm:140, once:true, ch:['C3 E4 G4','F2 A3 C4','G2 B3 D4','C3 E4 G4'], arp:'lute', mel:'G4:1 G4:1 G4:1 C5:5 A4:2 C5:2 F5:4 E5:2 D5:2 B4:2 D5:2 C5:8', wave:'square' }
  };
  for (const k in SONGS) { const s = SONGS[k]; s.steps = s.ch.length * 8; s.c = s.ch.map(c => c.split(' ').map(freq)); s.m = {}; let p = 0; s.mel.split(' ').forEach(x => { const [n, l] = x.split(':'); if (n !== '-') s.m[p] = [freq(n), +l]; p += +l; }); }
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); mus = ac.createGain(); sfx = ac.createGain(); mus.connect(ac.destination); sfx.connect(ac.destination); apply();
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (cur) { const c = cur; cur = null; play(c); }
  }
  const apply = () => { if (ac) { mus.gain.value = vol.music * .5; sfx.gain.value = vol.sfx * .7; } };
  function tone(f, t, len, wave, v, out, to) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = wave; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
  }
  function hiss(t, len, v, type, f, out, to) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * .5, len + .02);
  }
  function step(s, i, t, e) {
    const c = s.c[Math.floor(i / 8)], k = i % 8;
    if (s.arp === 'drive' || s.arp === 'organ') { tone(c[0] * (k % 4 === 3 ? 2 : 1), t, e * .9, 'triangle', .34, mus); if (s.arp === 'organ' && k % 4 === 0) c.slice(1).forEach(f => tone(f, t, e * 3.6, 'square', .05, mus)); if (s.arp === 'drive' && k % 2) tone(c[1 + (k >> 1) % 2], t, e * .6, 'square', .05, mus); }
    else { if (k % 4 === 0) tone(c[0], t, e * 3.6, 'triangle', .26, mus); const f = [c[1], c[2], c[1] * 2, c[2]][k % 4]; tone(f, t, e * (s.arp === 'harp' ? 3 : 1.3), 'triangle', .1, mus); }
    const m = s.m[i]; if (m) tone(m[0], t, m[1] * e * 1.05, s.wave, { square:.075, sawtooth:.07, triangle:.2, sine:.2 }[s.wave], mus);
    if (s.drum) { const q = s.drum === 'rock' ? 1 : .4; if (k % 4 === 0) tone(130, t, .13, 'sine', .5 * q, mus, 45); if (k % 4 === 2) hiss(t, .1, .22 * q, 'highpass', 1500, mus); if (s.drum === 'rock') hiss(t, .03, .06, 'highpass', 7000, mus); }
    if (s.crackle && Math.random() < .5) hiss(t + Math.random() * e, .03, .3, 'bandpass', 2500, mus);
  }
  function play(n) {
    if (cur === n) return; cur = n; clearInterval(timer); if (!ac || !n) return;
    const s = SONGS[n], e = 30 / s.bpm; pos = 0; nextT = ac.currentTime + .06;
    timer = setInterval(() => { if (nextT < ac.currentTime) nextT = ac.currentTime + .05;
      while (nextT < ac.currentTime + .25) { if (pos >= s.steps) { if (s.once) { clearInterval(timer); return; } pos = 0; } step(s, pos++, nextT, e); nextT += e; } }, 60);
  }
  const SFX = {
    move:t => tone(620, t, .04, 'square', .1, sfx), ok:t => { tone(660, t, .05, 'square', .13, sfx); tone(990, t + .05, .08, 'square', .13, sfx); }, no:t => tone(180, t, .12, 'square', .15, sfx),
    page:t => { hiss(t, .12, .3, 'bandpass', 1800, sfx, 5000); hiss(t + .1, .08, .2, 'bandpass', 3000, sfx); }, talk:t => tone(380 + Math.random() * 80, t, .025, 'square', .04, sfx),
    slash:t => hiss(t, .14, .7, 'bandpass', 5000, sfx, 900), hit:t => { hiss(t, .12, .6, 'lowpass', 1500, sfx, 200); tone(170, t, .14, 'square', .25, sfx, 50); },
    block:t => { tone(320, t, .25, 'square', .2, sfx, 240); tone(1270, t, .3, 'triangle', .2, sfx); tone(1810, t, .2, 'triangle', .13, sfx); },
    glass:t => { hiss(t, .3, .7, 'highpass', 3000, sfx); [2093, 2637, 3136, 3951, 4699].forEach((f, i) => tone(f, t + i * .035, .35, 'triangle', .22, sfx)); },
    火:t => { hiss(t, .6, .8, 'lowpass', 300, sfx, 3000); }, 冰:t => [1568, 2093, 2489, 3136].forEach((f, i) => tone(f, t + i * .06, .3, 'triangle', .2, sfx)), 雷:t => { hiss(t, .08, 1, 'highpass', 2000, sfx); hiss(t + .08, .5, .8, 'lowpass', 900, sfx, 80); },
    heal:t => [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * .07, .25, 'sine', .28, sfx)), ero:t => tone(300, t, .5, 'sawtooth', .14, sfx, 70), buff:t => tone(300, t, .35, 'square', .12, sfx, 900),
    burn:t => { hiss(t, 1.1, .7, 'lowpass', 500, sfx, 2500); for (let i = 0; i < 10; i++) hiss(t + Math.random(), .03, .4, 'bandpass', 2500, sfx); }, enc:t => { for (let i = 0; i < 5; i++) tone(220 * Math.pow(1.3, i), t + i * .06, .1, 'square', .17, sfx); },
    howl:t => { tone(260, t, .5, 'sawtooth', .2, sfx, 620); tone(620, t + .45, .8, 'sawtooth', .2, sfx, 300); }, item:t => [784, 988, 1175, 1568].forEach((f, i) => tone(f, t + i * .08, .16, 'square', .12, sfx)), die:t => { hiss(t, .4, .4, 'lowpass', 1200, sfx, 100); tone(300, t, .4, 'square', .14, sfx, 40); }
  };
  return { init, play, vol, apply, sfx:n => { if (ac && SFX[n]) SFX[n](ac.currentTime); }, get cur() { return cur; } };
})();

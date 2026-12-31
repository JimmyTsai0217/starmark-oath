'use strict';
// ===== 第 3 章地圖：霧鎖沼澤、修道院前庭、修道院內部、地下實驗室 =====
Object.assign(MAPS, {
  marsh() {
    const m = newMap('marsh', '霧鎖沼澤', 52, 34, 83); m.music = 'marsh'; m.bg = 'bg_marsh'; m.theme = 'marsh'; m.wx = 'rain'; m.tint = 'rgba(34,26,66,.34)'; m.glow = '170,90,230';
    m.open(2, 14, 12, 20); m.open(12, 16, 18, 17, 1); m.open(18, 12, 30, 21); m.open(30, 15, 36, 16, 1); m.open(22, 21, 23, 25, 1); m.open(17, 25, 29, 30); m.open(36, 11, 47, 20); m.open(41, 7, 42, 11, 1); m.open(30, 2, 47, 7); m.open(40, 20, 41, 23, 1); m.open(33, 23, 48, 30); m.open(20, 3, 30, 4, 1); m.open(8, 2, 20, 9); m.open(6, 20, 7, 24, 1); m.open(2, 24, 11, 30);
    for (const [x, y, w, h] of [[26,18,3,2],[4,16,2,2],[43,17,3,2],[36,4,3,2],[20,28,3,1],[38,26,4,2],[10,6,2,2]]) m.pool(x, y, w, h);
    const r = rngOf(29), wet = (x, y) => m.at(x, y) === 1; for (let y = 2; y < m.h; y++) for (let x = 1; x < m.w - 1; x++) if (wet(x, y) && r() < .34) { let near = 9, up = 9; for (let j = -3; j <= 3; j++) for (let i = -2; i <= 2; i++) if (!m.at(x + i, y + j)) near = Math.min(near, Math.max(Math.abs(i), Math.abs(j))); for (let j = 1; j <= 4; j++) for (let i = -1; i <= 1; i++) if (!m.at(x + i, y - j)) up = Math.min(up, j); if (near < 4 && near > 0 && up > 2) m.props.push({ img:'deadtree', x:x * T + 8, y:y * T + 15, flip:r() < .5, s:up < 5 ? .55 : .7 + r() * .4 }); }
    [[27,19],[5,17],[44,18],[37,5],[40,27],[11,7],[21,28]].forEach(([x, y]) => m.lights.push([x * T, y * T, 54]));
    m.exits.push({ x:13, y:2, w:2, h:1, to:'abbey', tx:19, ty:24, dir:3 });
    m.ents.push({ id:'fire', kind:'fire', x:45, y:13 }, { id:'hunter', kind:'npc', who:'hunter', x:38, y:13 }, { id:'sign3', kind:'sign', x:10, y:15, text:'往聖瑪麗亞修道院 →\n「凡受苦的，都可到我這裡來。」' }, { id:'sign4', kind:'sign', x:16, y:9, text:'聖瑪麗亞修道院\n下方有人用指甲刻了一行字：「進去的人，沒有出來。」' },
      { id:'vt1', kind:'look', img:'vent', x:27, y:28 }, { id:'vt2', kind:'look', img:'vent', x:35, y:28 },
      { id:'mm1', kind:'mist', x:31, y:15, w:5, h:2, vent:'vt1' }, { id:'mm2', kind:'mist', x:41, y:8, w:2, h:3, vent:'vt2' }, { id:'mm3', kind:'mist', x:6, y:21, w:2, h:3 },
      { id:'xm1', kind:'chest', x:18, y:30, item:'hipotion', n:2 }, { id:'xm2', kind:'chest', x:47, y:24, gold:300 }, { id:'xm3', kind:'chest', x:3, y:29, gold:380, lock:1 }, { id:'xm4', kind:'chest', x:10, y:29, item:'candle', n:2 }, { id:'xm5', kind:'chest', x:31, y:7, item:'ether', n:3 },
      { id:'elite3', kind:'foe', x:44, y:28, axis:'n', team:['marshking'], elite:1 },
      { id:'ma', kind:'foe', x:24, y:15, axis:'x', team:['toad','wisp'] }, { id:'mb', kind:'foe', x:23, y:27, axis:'x', team:['wisp','wisp'] }, { id:'mc', kind:'foe', x:36, y:25, axis:'y', team:['toad','toad'] }, { id:'md', kind:'foe', x:34, y:5, axis:'y', team:['toad','wisp','toad'] }, { id:'me', kind:'foe', x:15, y:6, axis:'x', team:['wisp','toad'] });
    return m;
  },
  abbey() {
    const m = newMap('abbey', '聖瑪麗亞修道院', 40, 30, 89); m.music = 'abbey'; m.bg = 'bg_marsh'; m.theme = 'abbey'; m.wx = 'rain'; m.tint = 'rgba(40,36,76,.15)';
    m.open(2, 10, 37, 26); m.open(18, 13, 21, 26, 1); m.open(2, 18, 37, 19, 1); m.open(5, 7, 6, 10, 1);
    m.prop('abbeyimg', 13, 9, 14, 4); m.prop('grave', 31, 11, 1, 1); m.prop('grave', 33, 11, 1, 1); m.prop('grave', 35, 11, 1, 1); m.prop('grave', 32, 13, 1, 1); m.prop('grave', 34, 13, 1, 1); m.prop('stall', 28, 22, 3, 1); m.prop('stallB', 33, 22, 3, 1); m.prop('crates', 3, 24, 2, 1); m.prop('barrel', 5, 24, 1, 1); m.prop('statue', 11, 15, 2, 1); m.prop('statue', 27, 15, 2, 1); m.prop('bed', 4, 14, 2, 1); m.prop('bed', 8, 14, 2, 1);
    [[12,14],[28,14],[17,17],[23,17],[6,9],[30,21],[35,21]].forEach(([x, y]) => m.lights.push([x * T, y * T, 50]));
    m.exits.push({ x:18, y:26, w:4, h:1, to:'marsh', tx:13, ty:4, dir:0 }, { x:5, y:7, w:2, h:1, to:'cloister', tx:5, ty:29, dir:2 });
    m.ents.push({ id:'fire', kind:'fire', x:25, y:22 }, { id:'gate3', kind:'look', img:null, x:19, y:13, w:2 }, { id:'d3', kind:'door', x:5, y:10, w:2 },
      { id:'nun3', kind:'npc', who:'nun', x:15, y:16 }, { id:'wife', kind:'npc', who:'woman', x:9, y:20 }, { id:'bell', kind:'npc', who:'elder', x:31, y:16 }, { id:'shop3', kind:'npc', who:'shop', x:29, y:23 }, { id:'smith3', kind:'npc', who:'smith', x:34, y:23 }, { id:'kid3', kind:'npc', who:'child', x:13, y:22 }, { id:'pat3', kind:'npc', who:'patient', x:7, y:15 },
      { id:'xa1', kind:'chest', x:36, y:12, item:'potion', n:5 }, { id:'xa2', kind:'chest', x:2, y:26, gold:220, lock:1 });
    return m;
  },
  cloister() {
    const m = newMap('cloister', '修道院・迴廊與書庫', 48, 36, 97); m.music = 'abbey'; m.bg = 'bg_abbey'; m.theme = 'cloister'; m.wx = 'dust'; m.tint = 'rgba(22,20,60,.36)';
    m.open(3, 26, 12, 32); m.open(12, 28, 18, 29, 1); m.open(18, 20, 32, 33); m.open(24, 20, 25, 33, 1); m.open(24, 14, 25, 20, 1); m.open(8, 4, 35, 14, 3); m.open(10, 14, 11, 19, 1); m.open(6, 19, 14, 24); m.open(35, 9, 38, 10, 3); m.open(38, 6, 45, 13); m.open(32, 26, 37, 27, 1); m.open(37, 20, 45, 30); m.open(41, 30, 42, 33, 1); m.open(39, 33, 44, 34);
    for (const y of [6, 11]) for (const x of [13, 18, 27, 31]) m.prop('shelf', x, y, 3, 1); for (const y of [24, 27]) for (const x of [20, 27]) m.prop('pew', x, y, 3, 1);
    m.prop('statue', 19, 20, 2, 1); m.prop('statue', 30, 20, 2, 1); for (const x of [38, 41, 44]) m.prop('bed', x, 21, 2, 1); m.prop('bed', 7, 20, 2, 1); m.prop('desk3', 9, 5, 2, 1);
    [[19,22],[31,22],[7,27],[23,15],[12,5],[24,5],[34,5],[9,20],[40,22],[44,28]].forEach(([x, y]) => m.lights.push([x * T, y * T, 52]));
    m.exits.push({ x:3, y:28, h:3, to:'abbey', tx:5, ty:9, dir:0 }, { x:41, y:7, w:2, h:1, to:'lab', tx:6, ty:6, dir:0 });
    m.ents.push({ id:'stairs3', kind:'stairs', x:41, y:7, w:2 }, { id:'hymn', kind:'look', img:'plaque', x:27, y:20 },
      { id:'cd_ice', kind:'look', img:'candle', x:21, y:22 }, { id:'cd_fire', kind:'look', img:'candle', x:29, y:22 }, { id:'cd_bolt', kind:'look', img:'candle', x:21, y:31 }, { id:'cd_wind', kind:'look', img:'candle', x:29, y:31 },
      { id:'d4', kind:'door', x:24, y:17, w:2 }, { id:'d5', kind:'door', x:10, y:16, w:2 }, { id:'il1', kind:'illu', x:36, y:9, w:2, h:2, veil:[38,3,9,11] }, { id:'il2', kind:'illu', x:41, y:31, w:2, h:1, veil:[38,31,8,5] },
      { id:'oldminer', kind:'npc', who:'miner2', x:40, y:24 }, { id:'pat1', kind:'npc', who:'patient', x:44, y:24 }, { id:'book3', kind:'look', img:'book', x:22, y:5 },
      { id:'sh1', kind:'look', img:'page', x:13, y:23 }, { id:'sh2', kind:'look', img:'page', x:38, y:29 },
      { id:'xc1', kind:'chest', x:4, y:32, item:'hipotion', n:2 }, { id:'xc2', kind:'chest', x:34, y:13, item:'ether', n:4 }, { id:'xc3', kind:'chest', x:40, y:34, gold:420 }, { id:'xc4', kind:'chest', x:43, y:34, item:'candle', n:2 }, { id:'xc5', kind:'chest', x:44, y:12, item:'herb', n:4 },
      { id:'ca', kind:'foe', x:9, y:29, axis:'x', team:['doctor','wisp'] }, { id:'cb', kind:'foe', x:25, y:25, axis:'y', team:['zealot','doctor'] }, { id:'cc', kind:'foe', x:20, y:9, axis:'x', team:['wisp','doctor','wisp'] }, { id:'cd', kind:'foe', x:31, y:9, axis:'x', team:['doctor','zealot'] }, { id:'ce', kind:'foe', x:41, y:27, axis:'x', team:['doctor','doctor'] });
    return m;
  },
  lab() {
    const m = newMap('lab', '修道院・地下實驗室', 50, 41, 101); m.music = 'sewer'; m.bg = 'bg_lab'; m.theme = 'lab'; m.wx = 'bubble'; m.tint = 'rgba(28,8,54,.4)'; m.glow = '190,90,255';
    m.open(3, 3, 12, 9); m.open(12, 6, 18, 7, 1); m.open(18, 3, 31, 12); m.open(24, 12, 25, 17, 1); m.open(17, 17, 32, 25); m.open(11, 20, 17, 21, 1); m.open(3, 15, 11, 28); m.open(32, 20, 38, 21, 1); m.open(38, 14, 46, 27); m.open(31, 6, 36, 7, 1); m.open(36, 3, 46, 10); m.open(24, 25, 25, 30, 1); m.open(13, 30, 36, 38); m.open(24, 30, 25, 38, 1); m.open(42, 27, 43, 30, 1); m.open(40, 30, 46, 33);
    for (const [x, y, w, h] of [[18,18,2,7],[31,18,1,2],[31,23,1,2],[14,32,2,6],[34,32,2,6]]) m.pool(x, y, w, h);
    for (const x of [19, 22, 27, 30]) m.prop('tank', x, 4, 1, 1); for (const x of [4, 10]) m.prop('tank', x, 16, 1, 1); for (const x of [39, 45]) m.prop('tank', x, 15, 1, 1); m.prop('tank', 45, 4, 1, 1); m.prop('tank', 17, 31, 1, 1); m.prop('tank', 32, 31, 1, 1); m.prop('desk3', 9, 4, 2, 1); m.prop('desk3', 28, 18, 2, 1); m.prop('crates', 4, 27, 2, 1); m.prop('barrel', 11, 4, 1, 1);
    [[20,5],[29,5],[7,4],[5,17],[40,16],[41,4],[24,18],[18,32],[32,32],[25,37]].forEach(([x, y]) => m.lights.push([x * T, y * T, 56]));
    m.exits.push({ x:5, y:4, w:2, h:1, to:'cloister', tx:41, ty:9, dir:0 });
    m.ents.push({ id:'stairs', kind:'stairs', x:5, y:4, w:2, up:1 }, { id:'fire', kind:'fire', x:22, y:19 }, { id:'mm4', kind:'mist', x:14, y:6, w:3, h:2 }, { id:'mm5', kind:'mist', x:13, y:20, w:3, h:2 }, { id:'mm6', kind:'mist', x:32, y:6, w:4, h:2 },
      { id:'pd1', kind:'look', img:'pod', x:24, y:6 }, { id:'pd2', kind:'look', img:'pod', x:42, y:17 }, { id:'pd3', kind:'look', img:'pod', x:6, y:18 },
      { id:'vl1', kind:'look', img:'valve', x:7, y:26 }, { id:'vl2', kind:'look', img:'valve', x:44, y:22 }, { id:'vl3', kind:'look', img:'valve', x:42, y:5 }, { id:'d6', kind:'door', x:24, y:27, w:2 }, { id:'il3', kind:'illu', x:42, y:28, w:2, h:2, veil:[39,28,9,7] },
      { id:'sh3', kind:'look', img:'page', x:37, y:9 }, { id:'whistle', kind:'look', img:'whistle', x:41, y:32 },
      { id:'tl1', kind:'trap', x:24, y:14 }, { id:'tl2', kind:'trap', x:35, y:20 }, { id:'tl3', kind:'trap', x:12, y:21 },
      { id:'xl1', kind:'chest', x:3, y:24, item:'hipotion', n:3 }, { id:'xl2', kind:'chest', x:46, y:9, item:'ether', n:4 }, { id:'xl3', kind:'chest', x:45, y:32, gold:500, lock:1 }, { id:'xl4', kind:'chest', x:32, y:25, item:'ration', n:2 },
      { id:'la', kind:'foe', x:27, y:22, axis:'x', team:['vessel','doctor'] }, { id:'lb', kind:'foe', x:7, y:22, axis:'x', team:['vessel','vessel'] }, { id:'lc', kind:'foe', x:41, y:24, axis:'x', team:['zealot','doctor','zealot'] }, { id:'ld', kind:'foe', x:39, y:7, axis:'y', team:['doctor','vessel'] },
      { id:'boss3', kind:'boss', x:24, y:34, img:'marg', flag:'boss3' }, { id:'altar3', kind:'look', img:'altar3', x:24, y:37, w:2 });
    return m;
  }
});
Object.assign(THEME, {
  marsh:   { 0:['mud', '#4b5344', '#5a634f', '#373e38'], 1:['plank', '#6a5a4a', '#7a6856', '#3a302c'], 3:['mud', '#4b5344', '#5a634f', '#373e38'], wall:['#2a3438', '#34424a', '#1d262c', '#1b2430'] },
  abbey:   { 0:['cob', '#7f8290', '#9195a2', '#686b7a'], 1:['slab', '#a3a4ae', '#b1b2bb', '#83849a'], 3:['cob', '#7f8290', '#9195a2', '#686b7a'], wall:['#8e90a4', '#a4a6b6', '#666a80', '#28303a'] },
  cloister:{ 0:['slab', '#77788c', '#84859a', '#5a5a70'], 1:['rug', '#58356e', '#6a4482', '#d0b060'], 3:['plank', '#5e4450', '#6c505a', '#3a2836'], wall:['#8a88a2', '#9c9ab2', '#5c5a76', '#15131f'] },
  lab:     { 0:['slab', '#46485a', '#515468', '#30313f'], 1:['grate', '#5c5a70', '#706e86', '#221c30'], 3:['slab', '#46485a', '#515468', '#30313f'], wall:['#4a465c', '#5a566e', '#2e2a3e', '#100d18'] }
});
// ----- 第 3 章物件（程式繪製）-----
function drawProps3() {
  const art = (w, h, fn) => { const c = mk(w + 2, h + 2), g = c.getContext('2d'); fn((x, y, a, b, col) => { g.fillStyle = col; g.fillRect(x + 1, y + 1, a, b); }, g); return outline(c); };
  IMG.grave = art(16, 22, R => { R(2, 3, 12, 19, '#8a8d9c'); R(4, 1, 8, 3, '#8a8d9c'); R(2, 3, 2, 19, '#b0b3c0'); R(12, 3, 2, 19, '#5e6174'); R(7, 6, 2, 9, '#4c4f62'); R(5, 8, 6, 2, '#4c4f62'); R(0, 20, 16, 2, '#4a5a44'); });
  IMG.statue = art(26, 46, R => { R(2, 36, 22, 10, '#74778a'); R(2, 36, 22, 2, '#a2a5b6'); R(8, 14, 10, 22, '#a8abba'); R(6, 20, 14, 16, '#9a9dae'); R(8, 14, 2, 22, '#c6c9d6'); R(17, 18, 2, 18, '#70738a'); R(9, 5, 8, 9, '#b8bbc8'); R(8, 4, 10, 5, '#8c8fa2'); R(8, 8, 2, 8, '#8c8fa2'); R(16, 8, 2, 8, '#8c8fa2'); R(11, 9, 1, 1, '#4a4c60'); R(14, 9, 1, 1, '#4a4c60'); R(12, 11, 1, 7, '#5a5c70'); R(10, 20, 6, 3, '#c6c9d6'); });
  IMG.bed = art(32, 24, R => { R(0, 4, 32, 18, '#5a4030'); R(0, 0, 4, 24, '#6e4e38'); R(29, 6, 3, 18, '#6e4e38'); R(4, 5, 25, 12, '#d8dae4'); R(4, 5, 8, 9, '#f4f4f8'); R(13, 6, 16, 12, '#8a86a8'); R(13, 6, 16, 2, '#a8a4c4'); });
  IMG.shelf = art(48, 44, R => { R(0, 0, 48, 44, '#4a3028'); R(0, 0, 48, 3, '#7a5240'); R(0, 3, 2, 41, '#6a4636'); const c = ['#8a3a40', '#3a5a8a', '#a8843a', '#4a7a5a', '#6a4a8a', '#b0a890']; for (let j = 0; j < 3; j++) { R(3, 5 + j * 13, 42, 10, '#241820'); for (let i = 0; i < 13; i++) { const h = 7 + (i * 7 + j * 3) % 3; if ((i * 5 + j * 7) % 11) { R(3 + i * 3, 15 + j * 13 - h, 3, h, c[(i * 3 + j * 5) % 6]); R(3 + i * 3, 15 + j * 13 - h, 1, h, 'rgba(255,255,255,.25)'); } } R(2, 15 + j * 13, 44, 2, '#7a5240'); } });
  IMG.pew = art(48, 20, R => { R(0, 0, 48, 10, '#6a4636'); R(0, 0, 48, 2, '#96684c'); R(0, 10, 48, 5, '#83583f'); R(0, 14, 48, 2, '#442a22'); R(2, 15, 3, 5, '#442a22'); R(43, 15, 3, 5, '#442a22'); });
  IMG.desk3 = art(34, 26, R => { R(0, 9, 34, 17, '#5c4038'); R(0, 9, 34, 2, '#94684e'); R(4, 14, 11, 9, '#46302a'); R(19, 14, 11, 9, '#46302a'); R(5, 5, 9, 5, '#ecdcb8'); R(17, 1, 4, 8, '#b070f0'); R(18, 2, 1, 6, '#f0d8ff'); R(24, 3, 5, 6, '#70c0a0'); R(25, 4, 1, 4, '#d8fff0'); });
  const tank = (a, b, body) => art(20, 48, R => { R(1, 40, 18, 8, '#565c6c'); R(1, 40, 18, 2, '#8a92a4'); R(1, 0, 18, 6, '#565c6c'); R(1, 0, 18, 2, '#8a92a4'); R(2, 6, 16, 34, a); R(3, 6, 3, 34, b); if (body) { R(8, 13, 6, 6, '#c8b4d8'); R(7, 19, 8, 12, '#a894c4'); R(8, 31, 2, 6, '#9080b0'); R(12, 31, 2, 6, '#9080b0'); } R(15, 9, 1, 26, 'rgba(255,255,255,.35)'); R(6, 11, 2, 2, '#f0d8ff'); R(13, 25, 2, 2, '#f0d8ff'); });
  IMG.tank = tank('#6a34a0', '#a060e0', 1); MISC.pod = tank('#5a3088', '#9058d0', 1); MISC.podOpen = tank('#262433', '#3a384c');
  MISC.vent = art(22, 14, R => { R(1, 4, 20, 10, '#3a3440'); R(3, 2, 16, 10, '#5a5060'); R(5, 4, 12, 6, '#2a1838'); R(7, 5, 8, 4, '#8a40c0'); R(9, 6, 3, 2, '#d890ff'); });
  MISC.ventIce = art(22, 16, R => { R(1, 6, 20, 10, '#3a3440'); R(3, 2, 16, 12, '#8ac8f0'); R(5, 0, 5, 8, '#c8ecff'); R(12, 1, 4, 9, '#b0dcfa'); R(6, 1, 1, 6, '#fff'); });
  const cand = l => art(16, 36, R => { R(7, 12, 2, 22, '#b08a40'); R(7, 12, 1, 22, '#e8c878'); R(3, 33, 10, 3, '#8a6830'); R(2, 14, 12, 2, '#b08a40'); for (const x of [2, 7, 12]) { R(x, 8, 2, 6, '#f0ead8'); if (l) { R(x, 4, 2, 4, '#ffb64a'); R(x, 5, 1, 2, '#fff6c8'); } } });
  MISC.candle = cand(0); MISC.candleOn = cand(1);
  MISC.plaque = art(24, 24, R => { R(0, 0, 24, 18, '#b8a468'); R(1, 1, 22, 16, '#d8c484'); for (let i = 0; i < 4; i++) R(4, 4 + i * 3, 16 - i % 2 * 4, 1, '#6a5428'); R(10, 18, 4, 6, '#6e4e38'); });
  MISC.book = art(20, 26, R => { R(7, 12, 6, 14, '#5c3c2c'); R(2, 23, 16, 3, '#46302a'); R(0, 5, 20, 8, '#7a2a3a'); R(1, 3, 9, 8, '#f0e6cc'); R(11, 3, 8, 8, '#e0d4b4'); R(10, 3, 1, 9, '#7a5a3a'); for (let i = 0; i < 3; i++) { R(2, 5 + i * 2, 6, 1, '#7a6a88'); R(12, 5 + i * 2, 5, 1, '#7a6a88'); } });
  MISC.page = art(12, 12, R => { R(1, 1, 10, 10, '#f0e6cc'); R(2, 3, 8, 1, '#8a7a98'); R(2, 6, 8, 1, '#8a7a98'); R(4, 2, 1, 2, '#3a2a48'); R(7, 5, 1, 2, '#3a2a48'); });
  MISC.whistle = art(12, 10, R => { R(0, 3, 9, 4, '#c8a050'); R(5, 2, 6, 7, '#e0bc68'); R(7, 4, 2, 2, '#4a3018'); R(0, 3, 9, 1, '#fff0b8'); });
  const valve = on => art(24, 32, R => { R(9, 12, 6, 20, '#4c525e'); R(9, 12, 2, 20, '#8a92a4'); R(5, 28, 14, 4, '#3a404c'); const c = on ? '#b84838' : '#5a8a9a', l = on ? '#f08060' : '#9ad0e0'; R(4, 2, 16, 3, c); R(4, 15, 16, 3, c); R(2, 4, 3, 12, c); R(19, 4, 3, 12, c); R(4, 2, 16, 1, l); R(11, 4, 2, 12, c); R(4, 9, 16, 2, c); R(10, 8, 4, 4, '#e8bd55'); });
  MISC.valve = valve(1); MISC.valveOff = valve(0);
  MISC.altar3 = art(44, 34, R => { R(0, 12, 44, 22, '#8a88a2'); R(0, 12, 44, 3, '#c8c6da'); R(3, 18, 38, 13, '#6a6884'); R(18, 19, 8, 11, '#58356e'); R(20, 0, 4, 12, '#d8b050'); R(16, 3, 12, 3, '#d8b050'); R(20, 0, 1, 12, '#fff0b0'); for (const x of [4, 9, 33, 38]) { R(x, 6, 2, 6, '#f0ead8'); R(x, 3, 2, 3, '#ffb64a'); } });
}

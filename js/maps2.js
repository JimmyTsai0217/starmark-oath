'use strict';
// ===== 第 2 章地圖：新月灣、下水道、黑市、黑潮號 =====
Object.assign(MAPS, {
  port() {
    const m = newMap('port', '自由港・新月灣', 46, 34, 53); m.music = 'port'; m.bg = 'bg_port'; m.theme = 'port'; m.daynight = true; m.cliff = 7; m.wx = 'gull';
    m.open(2, 9, 43, 22); m.open(20, 22, 23, 31, 1); m.open(2, 14, 43, 16, 3); m.open(20, 16, 23, 22, 3);
    m.prop('houseC', 4, 7, 6, 3); m.prop('houseD', 13, 7, 7, 3); m.prop('houseC', 26, 7, 6, 3, { flip:true }); m.prop('houseC', 35, 7, 6, 3);
    m.prop('houseD', 4, 18, 7, 3, { flip:true }); m.prop('stall', 30, 18, 3, 1); m.prop('stallB', 25, 18, 3, 1);
    m.prop('crates', 13, 20, 2, 1); m.prop('barrel', 15, 20, 1, 1); m.prop('crates', 41, 13, 2, 1); m.prop('barrel', 24, 11, 1, 1); m.prop('barrel', 12, 10, 1, 1); m.prop('crates', 17, 21, 2, 1);
    m.props.push({ img:'shipimg', x:31.5 * T, y:31.5 * T });
    [[24,10],[33,10],[11,14],[24,20],[34,21]].forEach(([x, y]) => m.lights.push([x * T, y * T, 52]));
    m.exits.push({ x:38, y:20, w:2, h:1, to:'sewer', tx:6, ty:6, dir:0 }, { x:23, y:28, h:3, to:'ship', tx:4, ty:9, dir:2 });
    m.ents.push(
      { id:'stairs', kind:'stairs', x:38, y:20, w:2 }, { id:'fire', kind:'fire', x:22, y:12 }, { id:'sign2', kind:'sign', x:3, y:13, text:'新月灣\n「本港不問來處，只問價錢。」' },
      { id:'smith2', kind:'npc', who:'dockman', x:9, y:11 }, { id:'shop2', kind:'npc', who:'shop', x:18, y:11 }, { id:'inn2', kind:'npc', who:'inn', x:28, y:11 }, { id:'tavern', kind:'npc', who:'martha2', x:37, y:11 },
      { id:'lampman', kind:'npc', who:'elder', x:13, y:17 }, { id:'sailor', kind:'npc', who:'sailor', x:27, y:20 }, { id:'girl', kind:'npc', who:'girl', x:35, y:17 }, { id:'dock', kind:'npc', who:'knight', x:18, y:19, when:'day' },
      { id:'lp1', kind:'lamp', x:3, y:21 }, { id:'lp2', kind:'lamp', x:26, y:22 }, { id:'lp3', kind:'lamp', x:42, y:17 },
      { id:'pier', kind:'door', x:20, y:23, w:4 }, { id:'p1', kind:'chest', x:42, y:10, gold:180, lock:1 }, { id:'p2', kind:'chest', x:2, y:17, item:'potion', n:3 });
    return m;
  },
  sewer() {
    const m = newMap('sewer', '鏽鐵地下水道', 46, 35, 61); m.music = 'sewer'; m.bg = 'bg_sewer'; m.theme = 'sewer'; m.wx = 'drip'; m.tint = 'rgba(8,22,40,.42)';
    m.open(3, 4, 11, 10); m.open(11, 7, 18, 8, 1); m.open(18, 4, 30, 12); m.open(27, 12, 28, 18, 1); m.open(18, 18, 32, 26); m.open(10, 21, 18, 22, 1); m.open(3, 18, 10, 26); m.open(32, 21, 38, 22, 1); m.open(38, 17, 43, 26); m.open(24, 26, 25, 30, 1); m.open(17, 30, 32, 33);
    for (let y = 1; y <= 12; y++) for (let x = 22; x <= 23; x++) { const k = y * m.w + x; m.terr[k] = 4; m.solid[k] = 4; }
    [[12,7],[29,17],[17,21],[33,21],[4,18],[42,17],[7,4]].forEach(([x, y]) => m.lights.push([x * T, y * T, 48]));
    m.prop('barrel', 3, 9, 1, 1); m.prop('crates', 29, 25, 2, 1); m.prop('pipe', 9, 4, 1, 1); m.prop('pipe', 19, 18, 1, 1); m.prop('barrel', 32, 18, 1, 1);
    m.exits.push({ x:5, y:4, w:2, h:1, to:'port', tx:39, ty:22, dir:0 }, { x:43, y:20, h:3, to:'market', tx:4, ty:13, dir:2 });
    m.ents.push({ id:'stairs', kind:'stairs', x:5, y:4, w:2, up:1 }, { id:'fire', kind:'fire', x:40, y:18 }, { id:'w2', kind:'water', x:22, y:7, h:2 },
      { id:'t1', kind:'trap', x:14, y:7 }, { id:'t2', kind:'trap', x:28, y:15 }, { id:'t3', kind:'trap', x:23, y:22 }, { id:'t4', kind:'trap', x:13, y:22 }, { id:'t5', kind:'trap', x:35, y:21 },
      { id:'s1', kind:'chest', x:4, y:25, item:'ether', n:3 }, { id:'s2', kind:'chest', x:29, y:5, gold:140 }, { id:'s3', kind:'chest', x:31, y:32, item:'dice', n:1, lock:1 },
      { id:'d1', kind:'door', x:24, y:27, w:2 }, { id:'elite2', kind:'foe', x:22, y:32, axis:'n', team:['sludge'], elite:1 },
      { id:'sa', kind:'foe', x:18, y:10, axis:'y', team:['rat','rat'] }, { id:'sb', kind:'foe', x:27, y:7, axis:'y', team:['slime','rat'] }, { id:'sc', kind:'foe', x:22, y:20, axis:'x', team:['slime','slime'] }, { id:'sd', kind:'foe', x:7, y:22, axis:'y', team:['rat','slime','rat'] });
    return m;
  },
  market() {
    const m = newMap('market', '地下黑市', 38, 25, 67); m.music = 'port'; m.bg = 'bg_sewer'; m.theme = 'market'; m.wx = 'mote'; m.tint = 'rgba(40,16,50,.34)';
    m.open(3, 5, 34, 20); m.open(14, 8, 22, 14, 1);
    m.prop('stall', 5, 7, 3, 1); m.prop('stallB', 10, 7, 3, 1); m.prop('stall', 26, 7, 3, 1); m.prop('crates', 31, 6, 2, 1); m.prop('crates', 33, 8, 2, 1); m.prop('crates', 30, 16, 2, 1); m.prop('crates', 32, 18, 2, 1); m.prop('crates', 28, 19, 2, 1); m.prop('barrel', 24, 19, 1, 1); m.prop('barrel', 13, 6, 1, 1); m.prop('table', 17, 10, 3, 1);
    [[7,6],[12,6],[18,8],[27,6],[31,14],[8,18]].forEach(([x, y]) => m.lights.push([x * T, y * T, 56]));
    m.exits.push({ x:3, y:12, h:3, to:'sewer', tx:42, ty:21, dir:1 });
    m.ents.push({ id:'fire', kind:'fire', x:9, y:17 }, { id:'martha', kind:'npc', who:'martha', x:18, y:8 }, { id:'dealer', kind:'npc', who:'dockman', x:27, y:9 }, { id:'kid2', kind:'npc', who:'child', x:13, y:17 }, { id:'gambler', kind:'npc', who:'sailor', x:22, y:12 },
      { id:'m1', kind:'chest', x:34, y:20, item:'ration', n:2, lock:1 });
    return m;
  },
  ship() {
    const m = newMap('ship', '走私船・黑潮號', 48, 30, 71); m.music = 'sewer'; m.bg = 'bg_ship'; m.theme = 'ship'; m.wx = 'mote'; m.tint = 'rgba(14,14,46,.38)'; m.sway = 1;
    m.open(3, 5, 13, 13); m.open(13, 8, 18, 9, 1); m.open(18, 4, 29, 12); m.open(22, 12, 23, 17, 1); m.open(14, 17, 31, 25); m.open(8, 19, 14, 20, 1); m.open(3, 17, 8, 25); m.open(31, 20, 35, 21, 1); m.open(35, 17, 43, 25); m.open(38, 12, 39, 17, 1); m.open(33, 3, 45, 12);
    [[8,5],[20,4],[28,4],[17,17],[29,17],[4,17],[42,17],[35,4],[43,4]].forEach(([x, y]) => m.lights.push([x * T, y * T, 54]));
    m.prop('crates', 10, 5, 2, 1); m.prop('crates', 4, 12, 2, 1); m.prop('barrel', 19, 5, 1, 1); m.prop('crates', 18, 11, 2, 1); m.prop('crates', 26, 19, 2, 1); m.prop('barrel', 19, 23, 1, 1); m.prop('crates', 42, 24, 2, 1); m.prop('barrel', 36, 18, 1, 1); m.prop('crates', 34, 4, 2, 1); m.prop('crates', 43, 10, 2, 1);
    m.exits.push({ x:3, y:8, h:3, to:'port', tx:21, ty:29, dir:1 });
    m.ents.push({ id:'fire', kind:'fire', x:41, y:19 }, { id:'cg1', kind:'cage', x:27, y:5, w:2 }, { id:'cg2', kind:'cage', x:15, y:24, w:2 }, { id:'cg3', kind:'cage', x:4, y:24, w:2 },
      { id:'t6', kind:'trap', x:16, y:8 }, { id:'t7', kind:'trap', x:11, y:19 }, { id:'t8', kind:'trap', x:33, y:20 }, { id:'d2', kind:'door', x:38, y:15, w:2 },
      { id:'h1', kind:'chest', x:12, y:12, item:'potion', n:4 }, { id:'h2', kind:'chest', x:30, y:24, gold:260, lock:1 }, { id:'h3', kind:'chest', x:42, y:18, item:'ether', n:3 },
      { id:'ha', kind:'foe', x:10, y:9, axis:'y', team:['thug','rat'] }, { id:'hb', kind:'foe', x:24, y:8, axis:'x', team:['drone','drone'] }, { id:'hc', kind:'foe', x:22, y:21, axis:'x', team:['knight2','drone'] }, { id:'hd', kind:'foe', x:6, y:21, axis:'y', team:['thug','knight2'] },
      { id:'boss2', kind:'boss', x:39, y:6, img:'ix', flag:'boss2' }, { id:'desk', kind:'desk', x:39, y:4, w:2, h:1 });
    return m;
  }
});

// ----- 室內與港口的地形繪製 -----
const THEME = {
  port:  { 0:['cob', '#8f8272', '#a2937f', '#7a6d62'], 1:['plank', '#8a6240', '#9c7450', '#5a3c28'], 3:['cob', '#a89878', '#baa988', '#8d7d62'], wall:['#b09a78', '#c4af8c', '#7e6a54', '#5b6478'] },
  sewer: { 0:['slab', '#4c5654', '#59645f', '#38413f'], 1:['grate', '#6a4a34', '#80583a', '#33261f'], 3:['slab', '#565f5c', '#66706b', '#3c4543'], wall:['#5a4a44', '#6c5a50', '#3a2e2c', '#191a22'] },
  market:{ 0:['slab', '#5a4c46', '#685850', '#40352f'], 1:['rug', '#7c2c38', '#8f3a44', '#d0a04e'], 3:['slab', '#5a4c46', '#685850', '#40352f'], wall:['#574452', '#6a5462', '#38293a', '#17131f'] },
  ship:  { 0:['plank', '#6e4c34', '#7e5a3e', '#432c1e'], 1:['plank', '#865f40', '#97704e', '#54382a'], 3:['plank', '#6e4c34', '#7e5a3e', '#432c1e'], wall:['#5c3e2c', '#704e38', '#38241a', '#140f16'] }
};
function drawTheme(m, g, r) {
  const P = THEME[m.theme], R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const sea = (X, Y) => { R(X, Y, T, T, '#1f4a78'); for (let i = 0; i < 5; i++) R(X + (r() * 12 | 0), Y + (r() * 16 | 0), 3 + r() * 4 | 0, 1, r() < .5 ? '#2c6294' : '#183c66'); };
  const tile = (t, X, Y, x, y) => { const [k, a, b, c] = t; R(X, Y, T, T, a);
    if (k === 'cob') { R(X, Y, T, T, c); for (let j = 0; j < 3; j++) { const o = (y * 3 + j) % 2 * 3; for (let i = -1; i < 3; i++) { const q = X + i * 6 + o, w = 5, x0 = Math.max(X, q), x1 = Math.min(X + T, q + w); if (x1 <= x0) continue; const v = r(); R(x0, Y + j * 5 + (j ? 1 : 0), x1 - x0, 4, v > .72 ? b : a); if (v > .45) R(x0, Y + j * 5 + (j ? 1 : 0), x1 - x0, 1, b); } } }
    else if (k === 'snow') { for (let i = 0; i < 4; i++) R(X + (r() * 11 | 0), Y + (r() * 15 | 0), 3 + r() * 5 | 0, 1, r() < .6 ? b : c); if (r() < .16) { const q = X + (r() * 9 | 0), v = Y + 3 + (r() * 9 | 0); R(q, v, 6, 3, b); R(q + 1, v - 1, 4, 1, '#f4f8ff'); R(q, v + 3, 6, 1, c); } if (r() < .07) { const q = X + 3 + (r() * 8 | 0), v = Y + 5 + (r() * 8 | 0); R(q, v, 4, 3, '#6a749c'); R(q, v, 4, 1, '#eef4ff'); } }
    else if (k === 'star5') { if ((x + y) % 2) R(X, Y, T, T, b); R(X, Y + 15, T, 1, c); R(X + 15, Y, 1, T, c); if ((x * 3 + y * 5) % 7 === 0) { R(X + 7, Y + 3, 1, 9, '#a9b8f0'); R(X + 3, Y + 7, 9, 1, '#a9b8f0'); R(X + 6, Y + 6, 3, 3, '#e4ecff'); } }
    else if (k === 'mud') { R(X, Y, T, T, a); for (let i = 0; i < 5; i++) R(X + (r() * 12 | 0), Y + (r() * 15 | 0), 2 + r() * 4 | 0, 1, r() < .5 ? b : c); if (r() < .3) { const q = X + (r() * 11 | 0), v = Y + 4 + (r() * 9 | 0); R(q, v, 1, 3, '#6e7c52'); R(q + 2, v - 1, 1, 4, '#7c8a5a'); R(q + 4, v + 1, 1, 2, '#5c6a46'); } }
    else if (k === 'rock' || k === 'rail') { for (let i = 0; i < 5; i++) R(X + (r() * 12 | 0), Y + (r() * 15 | 0), 2 + r() * 4 | 0, 1, r() < .5 ? b : c); if (r() < .18) { const q = X + (r() * 10 | 0), v = Y + (r() * 10 | 0); R(q, v, 4, 3, b); R(q, v + 3, 4, 1, c); }
      if (k === 'rail') { for (const q of [1, 9]) { R(X + q, Y + 1, 5, 14, '#6a4a34'); R(X + q, Y + 1, 1, 14, '#8a6446'); } for (const v of [3, 11]) { R(X, Y + v, T, 2, '#8e8a98'); R(X, Y + v, T, 1, '#c0bcc8'); } } }
    else if (k === 'plank') { for (let j = 0; j < 2; j++) { const v = r(); if (v > .6) R(X, Y + j * 8, T, 7, b); R(X, Y + j * 8 + 7, T, 1, c); R(X, Y + j * 8, T, 1, b); if ((x + j * 2 + y) % 4 === 0) { R(X + 7, Y + j * 8, 1, 8, c); R(X + 5, Y + j * 8 + 3, 1, 1, c); R(X + 9, Y + j * 8 + 3, 1, 1, c); } if (v < .3) R(X + (r() * 9 | 0), Y + j * 8 + 3, 5, 1, c); } }
    else if (k === 'slab') { if ((x + y) % 2) R(X, Y, T, T, b); R(X, Y + 15, T, 1, c); R(X + 15, Y, 1, T, c); if (r() < .25) { R(X + 3 + r() * 6 | 0, Y + 4 + r() * 6 | 0, 5, 1, c); R(X + 6, Y + 8, 1, 3, c); } if (r() < .16 && m.theme === 'sewer') R(X + (r() * 9 | 0), Y + (r() * 11 | 0), 5, 3, '#4c6a48'); }
    else if (k === 'grate') { R(X, Y, T, T, c); for (let i = 0; i < 4; i++) { R(X + i * 4, Y, 2, T, a); R(X + i * 4, Y, 1, T, b); } R(X, Y, T, 1, b); }
    else if (k === 'rug') { const E = (i, j) => m.terr[(y + j) * m.w + x + i] !== 1; if ((x * 3 + y * 5) % 4 === 0) { R(X + 7, Y + 5, 2, 6, c); R(X + 5, Y + 7, 6, 2, c); } if ((x + y) % 2) R(X + 2, Y + 2, 2, 2, b); if (E(-1, 0)) R(X, Y, 2, T, c); if (E(1, 0)) R(X + 14, Y, 2, T, c); if (E(0, -1)) R(X, Y, T, 2, c); if (E(0, 1)) R(X, Y + 14, T, 2, c); } };
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const X = x * T, Y = y * T, k = m.terr[y * m.w + x];
    if (k === 4 && m.lava) { // 岩漿：暗紅底、橙色流紋、浮在上面的岩殼與焦黑的岸邊
      const L = (i, j) => m.terr[(y + j) * m.w + x + i] === 4; R(X, Y, T, T, '#b8360f'); for (let i = 0; i < 5; i++) { const a = r() * 10 | 0, b = r() * 14 | 0, w = 4 + (r() * 5 | 0); R(X + a, Y + b, Math.min(w, T - a), 2, '#e8621a'); if (r() < .6) R(X + a + 1, Y + b, Math.min(w - 2, T - a - 1), 1, '#ffa03c'); } if (r() < .45) { const a = r() * 10 | 0, b = 3 + r() * 9 | 0; R(X + a, Y + b, 5, 3, '#4a2624'); R(X + a, Y + b, 5, 1, '#6e3a30'); R(X + a - 1, Y + b + 3, 6, 1, '#ffc850'); } if (r() < .3) R(X + (r() * 12 | 0), Y + (r() * 13 | 0), 2, 1, '#ffe89a');
      if (!L(0, -1)) { R(X, Y, T, 4, '#2a181c'); R(X, Y + 4, T, 1, '#6a2a1c'); for (let i = 0; i < 4; i++) R(X + i * 4 + (r() * 2 | 0), Y + 4, 2, 1 + (r() * 2 | 0), '#2a181c'); } if (!L(0, 1)) { R(X, Y + 14, T, 2, '#3a2024'); R(X, Y + 13, T, 1, '#ffb048'); } if (!L(-1, 0)) { R(X, Y, 2, T, '#3a2024'); R(X + 2, Y + (r() * 9 | 0), 1, 5, '#ffb048'); } if (!L(1, 0)) { R(X + 14, Y, 2, T, '#3a2024'); R(X + 13, Y + (r() * 9 | 0), 1, 5, '#ffb048'); } continue; }
    if (k === 4 && m.glow) { R(X, Y, T, T, '#4a2470'); for (let i = 0; i < 6; i++) R(X + (r() * 12 | 0), Y + (r() * 16 | 0), 4, 1, r() < .5 ? '#7a44b0' : '#361a56'); if (r() < .4) R(X + (r() * 12 | 0), Y + (r() * 12 | 0), 2, 2, '#c088f0'); if (m.terr[(y - 1) * m.w + x] !== 4) R(X, Y, T, 3, '#2a1a38'); continue; }
    if (k === 4) { R(X, Y, T, T, '#2c4a3c'); for (let i = 0; i < 6; i++) R(X + (r() * 12 | 0), Y + (r() * 16 | 0), 4, 1, r() < .5 ? '#3f6a4c' : '#213a34'); continue; }
    if (k !== 2) { tile(P[k] || P[0], X, Y, x, y); continue; }
    if (m.theme === 'port' && y >= m.cliff + 2) { sea(X, Y); continue; }
    if (m.theme === 'marsh') { R(X, Y, T, T, '#232f38'); for (let i = 0; i < 5; i++) R(X + (r() * 12 | 0), Y + (r() * 16 | 0), 3 + r() * 4 | 0, 1, r() < .5 ? '#2e3d47' : '#1b252e'); if (r() < .12) R(X + 3, Y + 5, 7, 3, '#3c5442'); if (y > 0 && m.terr[(y - 1) * m.w + x] !== 2) { R(X, Y, T, 3, '#2c322c'); R(X, Y + 3, T, 1, '#141c22'); } if (y < m.h - 1 && m.terr[(y + 1) * m.w + x] !== 2) R(X, Y + 13, T, 3, '#3f4a3c'); continue; }
    const up = j => y - j >= 0 && m.terr[(y - j) * m.w + x] !== 2;
    if (m.theme === 'spire' || m.theme === 'abyss') { // 懸空平台：下緣是倒掛的岩層，越往下越碎
      const W = P.wall, n = up(1) ? 1 : up(2) ? 2 : up(3) ? 3 : 0; R(X, Y, T, T, y % 2 ? '#0b0e2a' : '#0a0c26'); if (r() < .3) R(X + (r() * 10 | 0), Y + (r() * 14 | 0), 6, 1, '#11153a'); if (!n) continue;
      if (n === 1) { R(X, Y, T, T, W[0]); R(X, Y, T, 2, W[1]); R(X, Y + 2, T, 1, W[2]); for (let j = 0; j < 2; j++) { const o = (x + j) % 2 * 5; R(X + o, Y + 4 + j * 6, 7, 5, W[1]); R(X + o, Y + 9 + j * 6 - j, 7, 1, W[2]); } }
      else for (let i = 0; i < 4; i++) { const h = n === 2 ? 9 + (r() * 7 | 0) : r() * 11 | 0; R(X + i * 4, Y, 4, h, n === 2 ? (r() < .4 ? W[0] : '#2e3560') : W[2]); R(X + i * 4, Y, 1, h, n === 2 ? W[1] : '#2e3560'); } continue; }
    if (m.theme === 'ridge') { // 雪山岩壁：向南的面露出岩石，其餘覆雪
      const W = P.wall, dn = j => y + j < m.h && m.terr[(y + j) * m.w + x] !== 2, n = dn(1) ? 1 : dn(2) ? 2 : dn(3) ? 3 : 0;
      if (n) { R(X, Y, T, T, W[n > 2 ? 1 : 0]); for (let i = 0; i < 4; i++) { const h = 5 + (r() * 11 | 0); R(X + i * 4, Y, 4, h, r() < .5 ? W[1] : W[0]); R(X + i * 4 + 3, Y + (r() * 5 | 0), 1, 9, W[2]); if (r() < .3) R(X + i * 4, Y + (r() * 11 | 0), 4, 2, '#c4d0ee'); } if (n === 3) for (let i = 0; i < 8; i++) R(X + i * 2, Y, 2, 4 + (r() * 7 | 0), '#e4ecfc'); if (n === 1) { R(X, Y + 13, T, 3, W[2]); g.fillStyle = 'rgba(20,24,70,.25)'; g.fillRect(X, Y + T, T, 5); } }
      else { R(X, Y, T, T, '#8c9ac8'); for (let i = 0; i < 5; i++) R(X + (r() * 10 | 0), Y + (r() * 15 | 0), 4 + r() * 3 | 0, 2, r() < .5 ? '#9dabd6' : '#7a88b8'); if (r() < .25) { const q = X + (r() * 7 | 0), v = Y + (r() * 8 | 0); R(q, v, 8, 6, W[0]); R(q + 2, v - 2, 5, 2, W[1]); R(q, v, 8, 2, '#dfe8fa'); R(q + 6, v + 2, 2, 4, W[2]); } } continue; }
    const W = P.wall, below = j => y + j < m.h && m.terr[(y + j) * m.w + x] !== 2, f = below(1) ? 1 : below(2) ? 2 : 0;
    if (!f) { R(X, Y, T, T, W[3]); if (m.theme === 'port') { R(X, Y + 15, T, 1, '#4b5366'); if ((x + y) % 2) R(X, Y, 1, T, '#4b5366'); } else if (below(3)) R(X, Y + 13, T, 3, W[1]); continue; }
    R(X, Y, T, T, W[0]); if (m.theme === 'ship') { for (let i = 0; i < 2; i++) { R(X + i * 8, Y, 7, T, r() < .4 ? W[1] : W[0]); R(X + i * 8 + 7, Y, 1, T, W[2]); } } else for (let j = 0; j < 4; j++) { const o = (y * 4 + j) % 2 * 4; for (let i = 0; i < 3; i++) { const q = Math.max(X, X + i * 8 - o), e = Math.min(X + T, X + i * 8 - o + 7); if (e > q) R(q, Y + j * 4, e - q, 3, r() < .3 ? W[1] : W[0]); if (e < X + T && e > X) R(e, Y + j * 4, 1, 4, W[2]); } R(X, Y + j * 4 + 3, T, 1, W[2]); }
    if (f === 1) { R(X, Y + 13, T, 3, W[2]); g.fillStyle = 'rgba(8,6,20,.32)'; g.fillRect(X, Y + T, T, 5); } }
  if (m.theme === 'ridge') for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { // 雪地邊緣堆起不規則的雪堆
    if (m.terr[y * m.w + x] === 2) continue; const X = x * T, Y = y * T, V = (i, j) => x + i < 0 || y + j < 0 || x + i >= m.w || y + j >= m.h || m.terr[(y + j) * m.w + x + i] === 2, bump = (a, b, w, h) => { R(a, b, w, h, '#8c9ac8'); R(a, b, w, 1, '#eef4ff'); };
    for (let i = 0; i < 4; i++) { const h = 2 + (r() * 6 | 0); if (V(0, 1)) { R(X + i * 4, Y + T - h, 4, h, '#8c9ac8'); R(X + i * 4, Y + T - h, 4, 2, '#eef4ff'); R(X + i * 4, Y + T - h - 1, 4, 1, '#a9b8dc'); } if (V(-1, 0)) { R(X, Y + i * 4, h, 4, '#8c9ac8'); R(X + h - 1, Y + i * 4, 2, 4, '#eef4ff'); } if (V(1, 0)) { R(X + T - h, Y + i * 4, h, 4, '#8c9ac8'); R(X + T - h - 1, Y + i * 4, 2, 4, '#eef4ff'); } } }
  // 陰影與碼頭邊緣
  for (let y = 0; y < m.h - 1; y++) for (let x = 0; x < m.w; x++) { const X = x * T, Y = y * T, k = y * m.w + x; if (m.terr[k] === 2 && y > 0 && m.terr[k - m.w] !== 2 && m.theme === 'port') { R(X, Y, T, 7, m.terr[k - m.w] === 1 ? '#5a3c28' : '#6a5d50'); R(X, Y, T, 1, '#c4b290'); R(X, Y + 7, T, 2, '#122e52'); if (x % 3 === 0) R(X + 6, Y, 4, 10, '#4a3222'); }
    if (m.theme !== 'port' && m.theme !== 'spire' && m.theme !== 'abyss' && m.terr[k] !== 2 && x && m.terr[k - 1] === 2) { g.fillStyle = 'rgba(8,6,20,.28)'; g.fillRect(X, Y, 3, T); } }
}
// ----- 物件繪製 -----
function drawProps2() {
  const art = (w, h, fn) => { const c = mk(w + 2, h + 2), g = c.getContext('2d'); fn((x, y, a, b, col) => { g.fillStyle = col; g.fillRect(x + 1, y + 1, a, b); }, g); return outline(c); };
  const crate = (R, x, y, w, h) => { R(x, y, w, h, '#8a5f3a'); R(x, y, w, 2, '#b98a58'); R(x, y, 2, h, '#a87848'); R(x + w - 2, y, 2, h, '#5c3c26'); R(x, y + h - 2, w, 2, '#5c3c26'); for (let i = 0; i < Math.min(w, h) - 4; i++) R(x + 2 + i * (w - 4) / (Math.min(w, h) - 4) | 0, y + 2 + i, 2, 1, '#6e4a2e'); R(x + 2, y + (h >> 1), w - 4, 1, '#6e4a2e'); };
  IMG.crates = art(32, 34, R => { crate(R, 0, 16, 17, 18); crate(R, 17, 19, 15, 15); crate(R, 6, 0, 17, 16); R(12, 5, 5, 5, '#d8d0c0'); R(13, 6, 3, 3, '#7a2a30'); });
  IMG.barrel = art(15, 20, R => { R(1, 0, 13, 20, '#7a5030'); R(0, 3, 15, 14, '#8a5c38'); R(3, 1, 3, 18, '#a8764a'); R(11, 2, 3, 16, '#5a3a24'); R(0, 4, 15, 2, '#8c929e'); R(0, 14, 15, 2, '#6a707c'); R(2, 0, 11, 2, '#4a3020'); });
  IMG.pipe = art(16, 40, R => { R(4, 0, 9, 40, '#7a4a2c'); R(5, 0, 3, 40, '#a8683c'); R(11, 0, 2, 40, '#4c2c1e'); R(2, 12, 13, 5, '#8c5836'); R(2, 30, 13, 5, '#8c5836'); R(6, 20, 4, 7, '#5a6a48'); });
  const stall = (a, b, goods) => art(48, 42, R => { R(2, 10, 3, 32, '#5c3c26'); R(43, 10, 3, 32, '#5c3c26'); R(3, 26, 42, 14, '#7a5030'); R(3, 26, 42, 2, '#b98a58'); R(3, 36, 42, 4, '#5a3a24'); for (let i = 0; i < 8; i++) { R(i * 6, 0, 6, 12, i % 2 ? a : b); R(i * 6 + 1, 12, 4, 3, i % 2 ? a : b); } R(0, 0, 48, 2, 'rgba(255,255,255,.35)'); goods.forEach((c, i) => { R(6 + i * 6, 21, 5, 5, c); R(7 + i * 6, 21, 2, 1, '#fff'); }); });
  IMG.stall = stall('#b8433a', '#ecdcb8', ['#d8a03a', '#c85a3a', '#7aa04a', '#d8a03a', '#8a5ab0', '#4a90b0']); IMG.stallB = stall('#2f6f8a', '#e4e0cc', ['#9ab8c8', '#8aa8c0', '#c8d4dc', '#c87a5a', '#9ab8c8', '#c8d4dc']);
  IMG.table = art(48, 22, R => { R(0, 2, 48, 12, '#6e4630'); R(1, 3, 46, 9, '#2f6a4a'); R(1, 3, 46, 1, '#4a8a64'); R(3, 14, 4, 8, '#4a2e20'); R(41, 14, 4, 8, '#4a2e20'); R(12, 5, 4, 4, '#e8bd55'); R(30, 6, 5, 4, '#ecdcb8'); R(22, 5, 4, 5, '#c8a878'); });
  MISC.door = art(16, 30, R => { R(0, 0, 16, 3, '#6a707c'); R(0, 14, 16, 3, '#6a707c'); R(0, 27, 16, 3, '#4c525e'); for (let i = 0; i < 4; i++) { R(1 + i * 4, 0, 2, 30, '#8c929e'); R(2 + i * 4, 0, 1, 30, '#4c525e'); } });
  MISC.lock = art(10, 12, R => { R(2, 0, 6, 5, '#c8ccd8'); R(4, 2, 2, 3, '#2c2434'); R(0, 5, 10, 7, '#e0ac3c'); R(0, 5, 10, 1, '#ffe08a'); R(4, 7, 2, 3, '#4a2e18'); });
  MISC.cage = art(34, 34, (R, g) => { R(0, 28, 34, 6, '#5c3c26'); g.drawImage(walker('captive')[0][0], 0, 4, 26, 26, 5, 3, 26, 26); R(0, 0, 34, 4, '#5a606c'); for (let i = 0; i < 7; i++) { R(i * 5 + 1, 2, 2, 28, '#9aa0ac'); R(i * 5 + 2, 2, 1, 28, '#4c525e'); } });
  MISC.cageOpen = art(34, 34, R => { R(0, 28, 34, 6, '#5c3c26'); R(0, 0, 34, 4, '#5a606c'); for (const i of [0, 6]) R(i * 5 + 1, 2, 2, 28, '#9aa0ac'); R(4, 6, 2, 26, '#9aa0ac'); R(8, 8, 2, 25, '#9aa0ac'); });
  MISC.lamp = art(14, 38, R => { R(6, 12, 3, 26, '#4c525e'); R(6, 12, 1, 26, '#8c929e'); R(3, 35, 9, 3, '#3a404c'); R(2, 1, 11, 12, '#3a404c'); R(4, 3, 7, 8, '#28304c'); R(4, 0, 7, 1, '#6a707c'); });
  MISC.lampOn = art(14, 38, (R, g) => { g.drawImage(MISC.lamp, 1, 1, 14, 38, 1, 1, 14, 38); R(4, 3, 7, 8, '#ffb64a'); R(5, 4, 5, 6, '#fff0b0'); });
  MISC.stairs = art(32, 18, R => { R(0, 0, 32, 18, '#15121e'); for (let i = 0; i < 4; i++) { R(2, 1 + i * 4, 28, 3, ['#8d8578', '#6e675e', '#4e4944', '#322e30'][i]); R(2, 1 + i * 4, 28, 1, ['#b0a694', '#8a8174', '#645d56', '#443f40'][i]); } });
  MISC.desk = art(34, 24, R => { R(0, 6, 34, 18, '#6e4630'); R(0, 6, 34, 2, '#a87848'); R(3, 11, 12, 10, '#54341f'); R(19, 11, 12, 10, '#54341f'); R(8, 15, 2, 2, '#e8bd55'); R(24, 15, 2, 2, '#e8bd55'); R(9, 1, 14, 6, '#ecdcb8'); R(16, 1, 1, 6, '#a88a5a'); R(11, 3, 4, 1, '#6a5a78'); R(18, 3, 4, 1, '#6a5a78'); R(27, 0, 3, 6, '#7fd6ff'); });
  MISC.trap = art(16, 12, R => { R(0, 0, 16, 12, '#4a4e5a'); R(1, 1, 14, 10, '#2a2c38'); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { R(2 + i * 4, 2 + j * 5, 1, 3, '#d8dce8'); R(3 + i * 4, 3 + j * 5, 1, 2, '#8c929e'); } });
}

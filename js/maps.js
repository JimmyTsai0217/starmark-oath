'use strict';
// ===== 地圖資料與地形預繪。座標單位為 16×16 圖塊 =====
const T = 16;
function rngOf(seed) { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; }
function newMap(id, name, w, h, seed) {
  const m = { id, name, w, h, seed, solid:new Uint8Array(w * h).fill(1), terr:new Uint8Array(w * h).fill(2), props:[], ents:[], exits:[], lights:[] };
  m.at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 1 : m.solid[y * w + x];
  m.open = (x0, y0, x1, y1, t = 0) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { m.solid[y * w + x] = 0; if (t || m.terr[y * w + x] === 2) m.terr[y * w + x] = t; } };
  m.path = (x0, y0, x1, y1) => { const s = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= s; i++) { const x = Math.round(x0 + (x1 - x0) * i / s), y = Math.round(y0 + (y1 - y0) * i / s); for (const [a, b] of [[0,0],[1,0],[0,1],[1,1]]) { const k = (y + b) * w + x + a; if (m.terr[k] !== 3) m.terr[k] = 1; m.solid[k] = 0; } } };
  m.block = (x, y, bw, bh, v = 1) => { for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) m.solid[(y + j) * w + x + i] = v; };
  m.pool = (x, y, pw, ph) => { for (let j = 0; j < ph; j++) for (let i = 0; i < pw; i++) { const k = (y + j) * w + x + i; m.terr[k] = 4; m.solid[k] = 4; } };
  // 建築：bx,by,bw,bh 為底座圖塊
  m.prop = (img, bx, by, bw, bh, o = {}) => { m.block(bx, by, bw, bh, 3); m.props.push({ img, x:(bx + bw / 2) * T, y:(by + bh) * T, ...o }); };
  return m;
}
const MAPS = {
  village() {
    const m = newMap('village', '灰燼村', 42, 30, 11); m.music = 'town'; m.bg = 'bg_village';
    m.open(3, 5, 38, 26);
    m.path(0, 15, 41, 15); m.path(8, 9, 8, 15); m.path(19, 9, 19, 15); m.path(31, 9, 31, 15); m.path(10, 15, 10, 23); m.path(30, 15, 30, 23);
    m.open(17, 13, 25, 19, 1);
    m.prop('house1', 4, 6, 7, 3); m.prop('house5', 16, 6, 6, 3); m.prop('house4', 28, 6, 7, 3, { flip:true });
    m.prop('house5', 6, 20, 6, 3, { flip:true }); m.prop('house4', 27, 20, 7, 3); m.prop('well1', 23, 17, 3, 2);
    m.lights.push([112, 118, 46], [320, 118, 44], [500, 118, 46], [140, 342, 44], [505, 342, 46], [336, 262, 60]);
    [[3,5],[13,6],[24,6],[37,6],[37,10],[3,19],[14,24],[19,24],[23,25],[37,22],[37,25],[36,18],[4,25]].forEach(([x, y]) => { m.solid[y * m.w + x] = 1; });
    m.exits.push({ x:41, y:14, h:4, to:'forest1', tx:2, ty:15, dir:2 });
    m.ents.push(
      { id:'elder', kind:'npc', who:'elder', x:12, y:12 }, { id:'smith', kind:'npc', who:'smith', x:29, y:11 }, { id:'shop', kind:'npc', who:'shop', x:22, y:11 },
      { id:'inn', kind:'npc', who:'inn', x:17, y:11 }, { id:'child', kind:'npc', who:'child', x:14, y:20 }, { id:'miner', kind:'npc', who:'man', x:33, y:18 },
      { id:'widow', kind:'npc', who:'woman', x:20, y:22 }, { id:'fire', kind:'fire', x:20, y:16 }, { id:'sign', kind:'sign', x:37, y:13, text:'東方：迷霧松林。\n「聖堂封鎖中，擅入者視同散播瘟疫。」' },
      { id:'c1', kind:'chest', x:35, y:24, item:'herb', n:2 });
    return m;
  },
  forest1() {
    const m = newMap('forest1', '迷霧松林・外緣', 50, 32, 23); m.music = 'forest'; m.bg = 'bg_forest'; m.fog = true;
    m.path(0, 15, 8, 15); m.open(6, 11, 15, 19); m.path(8, 15, 14, 12);
    m.open(9, 4, 13, 10); m.open(16, 14, 19, 16); m.path(14, 15, 22, 15);
    m.open(20, 11, 29, 20); m.path(22, 15, 27, 23); m.open(24, 21, 28, 28); m.path(27, 25, 36, 25); m.open(35, 21, 44, 28); m.path(37, 25, 41, 14); m.open(37, 9, 45, 17); m.path(41, 14, 49, 13);
    m.open(30, 12, 33, 13); m.open(31, 5, 35, 13);
    m.exits.push({ x:0, y:14, h:4, to:'village', tx:39, ty:15, dir:1 }, { x:49, y:12, h:4, to:'forest2', tx:2, ty:22, dir:2 });
    m.ents.push(
      { id:'v1', kind:'vine', x:17, y:14, h:3 }, { id:'v2', kind:'vine', x:30, y:12, h:2 }, { id:'v3', kind:'vine', x:32, y:25, h:2 },
      { id:'sign', kind:'sign', x:7, y:13, text:'枯藤怕火。\n——冰之女巫（別笑）' },
      { id:'f1c1', kind:'chest', x:11, y:5, item:'potion', n:3 }, { id:'f1c2', kind:'chest', x:33, y:6, gold:120 }, { id:'f1c3', kind:'chest', x:43, y:22, item:'ether', n:2 },
      { id:'fl1', kind:'flower', x:12, y:7 }, { id:'fl2', kind:'flower', x:25, y:27 }, { id:'fl3', kind:'flower', x:36, y:27 },
      { id:'f1a', kind:'foe', x:11, y:9, axis:'x', team:['wolf','wolf'] }, { id:'f1b', kind:'foe', x:25, y:16, axis:'x', team:['treant'] },
      { id:'f1c', kind:'foe', x:39, y:24, axis:'y', team:['golem','wolf'] }, { id:'f1d', kind:'foe', x:41, y:11, axis:'x', team:['treant','wolf'] });
    return m;
  },
  forest2() {
    const m = newMap('forest2', '迷霧松林・魔女祭壇', 44, 34, 37); m.music = 'forest'; m.bg = 'bg_altar'; m.fog = true;
    m.path(0, 22, 8, 22); m.open(5, 18, 13, 26); m.path(8, 22, 20, 25); m.open(17, 21, 26, 29); m.path(22, 25, 34, 24); m.open(31, 19, 39, 27);
    m.path(35, 22, 34, 16); m.open(29, 13, 38, 18); m.path(33, 15, 22, 13); m.open(13, 4, 26, 15); m.open(16, 6, 23, 12, 3);
    m.open(18, 28, 20, 31); m.open(33, 28, 38, 31); m.open(35, 26, 36, 28); m.open(26, 23, 31, 26);
    // 溪流：只有冰封後才能通過
    for (let y = 19; y <= 32; y++) for (let x = 28; x <= 29; x++) { const k = y * m.w + x; m.terr[k] = 4; m.solid[k] = 4; }
    m.prop('arch1', 18, 6, 4, 2); m.props.push({ img:'cry1', x:290, y:129 }, { img:'cry1', x:351, y:129, flip:true }); m.lights.push([320, 104, 60]);
    m.exits.push({ x:0, y:21, h:4, to:'forest1', tx:47, ty:13, dir:1 });
    m.ents.push(
      { id:'fire', kind:'fire', x:9, y:19 }, { id:'fire2', kind:'fire', x:36, y:14 }, { id:'altar', kind:'altar', x:19, y:7, hidden:true, w:2 },
      { id:'f2c1', kind:'chest', x:19, y:30, item:'herb', n:3 }, { id:'f2c2', kind:'chest', x:38, y:26, item:'potion', n:3 },
      { id:'w1', kind:'water', x:28, y:24, h:2 }, { id:'elite', kind:'foe', x:35, y:30, axis:'n', team:['colossus'], elite:1 },
      { id:'f2a', kind:'foe', x:22, y:25, axis:'y', team:['golem','golem'] }, { id:'f2b', kind:'foe', x:35, y:22, axis:'x', team:['wolf','wolf','treant'] },
      { id:'boss', kind:'boss', x:20, y:10 });
    return m;
  }
};
const RUNES = { forest2:['15,3', '24,3', '12,6', '27,6', '12,11', '27,11'], forest1:['8,5', '30,6', '45,10'] }; // 祭壇周圍的符文石柱（立在原本就不能走的格子）
const TREEKEEP = (x, y, r) => (x + (y % 2)) % 2 === 0 && r > .08;
function buildMap(id, flags) {
  const m = MAPS[id](), r = rngOf(m.seed), w = m.w * T, h = m.h * T, c = mk(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  // 帶雜訊的地形邊緣
  const N = 64, ns = Array.from({ length:N * N }, r), nz = (x, y) => { const X = x | 0, Y = y | 0, a = x - X, b = y - Y, q = (i, j) => ns[((j % N + N) % N) * N + (i % N + N) % N]; return (q(X, Y) * (1 - a) + q(X + 1, Y) * a) * (1 - b) + (q(X, Y + 1) * (1 - a) + q(X + 1, Y + 1) * a) * b; };
  const PAL = [[[222,230,244],[204,214,235],[186,198,226],[170,183,216]], [[150,126,112],[133,109,98],[117,95,88],[171,150,138]], [[128,142,182],[112,126,168],[98,112,154],[86,99,140]], [[140,146,166],[120,126,148],[102,107,130],[160,167,186]], [[96,150,206],[70,122,186],[54,100,166],[150,196,232]]];
  if (m.theme) drawTheme(m, g, r); else for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const jx = x + (nz(x / 9, y / 9) - .5) * 18, jy = y + (nz(x / 9 + 30, y / 9 + 17) - .5) * 18;
    const tx = Math.max(0, Math.min(m.w - 1, Math.floor(jx / T))), ty = Math.max(0, Math.min(m.h - 1, Math.floor(jy / T))), k = m.terr[ty * m.w + tx];
    let n = nz(x / 26, y / 11) * .65 + nz(x / 7 + 9, y / 4) * .35, v = n > .66 ? 0 : n > .47 ? 1 : n > .33 ? 2 : 3;
    if (k === 1) v = n > .7 ? 3 : n > .5 ? 0 : n > .33 ? 1 : 2;
    let col = PAL[k][v];
    if (k === 3) { const bx = x % 24 + (((y / 12) | 0) % 2) * 12; if (y % 12 === 0 || bx % 24 === 0) col = [78, 82, 104]; }
    if (k === 1 && ns[(y % N) * N + x % N] > .985) col = PAL[0][1];
    const i = (y * w + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
  }
  if (!m.theme) g.putImageData(im, 0, 0); m.ground = c;
  if (!m.theme) for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.solid[y * m.w + x] === 1) {
    let near = false; for (let j = -3; j <= 3 && !near; j++) for (let i = -3; i <= 3; i++) if (x + i >= 0 && y + j >= 0 && x + i < m.w && y + j < m.h && !m.at(x + i, y + j)) { near = true; break; }
    const edge = !m.at(x, y + 1) || !m.at(x - 1, y) || !m.at(x + 1, y) || !m.at(x, y - 1);
    // 通道下緣的樹縮小，避免遮住路與機關
    let up = 9; for (let j = 1; j <= 4 && up === 9; j++) for (let i = -1; i <= 1; i++) if (y - j >= 0 && x + i >= 0 && x + i < m.w && !m.at(x + i, y - j)) { up = j; break; }
    const cap = [0, .36, .58, .8, .95][up] || 1.1;
    if (edge || TREEKEEP(x, y, r())) { const p = { img:'tree1', x:x * T + 8 + Math.round((r() - .5) * 5), y:y * T + 15 + Math.round((r() - .5) * 3), flip:r() < .5, s:Math.min(cap, .85 + r() * .25) }, q = (x * 73 + y * 151 + m.seed) % 97; m.props.push(p); // 純裝飾：緊貼路旁的矮樹改成灌木、石頭與倒木，不影響通行
      if (RUNES[id] && RUNES[id].includes(x + ',' + y)) { p.img = ['rune1', 'rune3', 'rune4'][q % 3]; p.s = 1; } else if (up <= 2) { p.img = q % 7 === 0 ? 'log1' : q % 5 < 2 ? 'rockC1' : 'bush1'; p.s = up === 1 && p.img !== 'rockC1' ? .8 : 1; p.y -= up === 1 ? 0 : 1; } else p.img = q % 2 ? 'tree1' : 'tree2'; }
  }
  m.ents = m.ents.map(e => ({ ...e, px:e.x * T + 8, py:e.y * T + 14, dir:0, f:0, t:r() * 9, hx:e.x * T + 8, hy:e.y * T + 14 }));
  for (const e of m.ents) {
    if (e.kind === 'water') { e.gone = !!flags[e.id]; m.block(e.x, e.y, 2, e.h, e.gone ? 0 : 4); }
    else if (e.kind === 'flower') e.gone = !!flags[e.id];
    else if (e.kind === 'foe' && e.elite && flags[e.id]) e.gone = true;
    else if (e.kind === 'sbr') m.block(e.x, e.y, e.w, e.h, e.an.every(k => flags[k]) ? 0 : 5);
    else if (e.kind === 'door') { e.gone = !!flags[e.id]; if (!e.gone) m.block(e.x, e.y, e.w, 1, 2); }
    else if (e.kind === 'cage') { e.opened = !!flags[e.id]; m.block(e.x, e.y, e.w, 1, 2); }
    else if (e.kind === 'trap') e.gone = !!flags[e.id];
    else if (e.kind === 'stairs') continue;
    else if (e.kind === 'mist') e.gone = !!(flags[e.id] || e.vent && flags[e.vent]);
    else if (e.kind === 'illu') { e.gone = !!flags[e.id]; if (!e.gone) m.block(e.x, e.y, e.w, e.h, 2); }
    else if (e.kind === 'look') { e.gone = ['page', 'whistle', 'tag', 'bp', 'toy', 'diary', 'pup', 'letter6'].includes(e.img) && !!flags[e.id]; if (!e.gone) m.block(e.x, e.y, e.w || 1, 1, 2); }
    else if (e.kind === 'stone') { if (flags[e.pz]) { [e.x, e.y] = e.goal; e.px = e.x * T + 8; e.py = e.y * T + 14; } m.block(e.x, e.y, 1, 1, 2); }
    else if (e.kind === 'flow') { e.cold = !!flags[e.pipe]; m.block(e.x, e.y, e.w, e.h, e.cold ? 0 : 4); }
    else if (e.kind === 'plate') continue;
    else if (e.kind === 'crack') { e.gone = !!flags[e.id]; if (!e.gone) m.block(e.x, e.y, e.w, e.h, 2); }
    else if (e.kind === 'gbr') m.block(e.x, e.y, e.w, e.h, e.g === (flags.grav ? 1 : 0) ? 0 : 5);
    else if (e.kind === 'desk') m.block(e.x, e.y, e.w, 1, 2);
    else if (e.kind === 'vine') { e.gone = !!flags[e.id]; if (!e.gone) m.block(e.x, e.y, 2, e.h, 2); }
    else if (e.kind === 'chest') { e.opened = !!flags[e.id]; m.block(e.x, e.y, 1, 1, 2); }
    else if (e.kind === 'boss') e.gone = !!flags[e.flag || 'boss'];
    else if (e.kind !== 'foe' && e.kind !== 'altar') m.block(e.x, e.y, 1, 1, 2);
  }
  return m;
}

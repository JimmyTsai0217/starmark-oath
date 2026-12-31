'use strict';
// ===== 終章地圖：半毀的王城、王座廳、星核深淵、深淵之緣、星核 =====
// 星橋：sbr 為星光橋，an 列出必須先斬斷的鎖鏈錨點；全部斬斷後橋才會浮現
Object.assign(MAPS, {
  capital() {
    const m = newMap('capital', '王城索拉里斯・崩毀的街道', 56, 44, 211); m.ch6 = 1; m.music = 'capital'; m.bg = 'bg_capital'; m.theme = 'capital'; m.wx = 'ash6'; m.tint = 'rgba(20,16,72,.3)'; m.glow = '255,180,90';
    m.open(16, 32, 39, 41); m.open(26, 20, 29, 33, 1); m.open(20, 27, 26, 28, 1); m.open(29, 27, 35, 28, 1); m.open(3, 23, 20, 31); m.open(35, 23, 52, 31); m.open(13, 8, 42, 19); m.open(26, 8, 29, 21, 1); m.open(24, 10, 31, 15, 3);
    m.prop('palace6', 21, 5, 14, 3); m.block(27, 5, 2, 3, 0); m.open(27, 7, 28, 8, 1);
    m.prop('ruinA6', 5, 20, 6, 4); m.prop('ruinB6', 13, 20, 5, 4); m.prop('ruinB6', 37, 20, 5, 4, { flip:true }); m.prop('ruinA6', 45, 20, 6, 4, { flip:true }); m.prop('ruinB6', 14, 5, 5, 4); m.prop('ruinA6', 36, 5, 6, 4, { flip:true });
    m.prop('ruinB6', 21, 22, 5, 4); m.prop('ruinB6', 30, 22, 5, 4, { flip:true }); m.prop('ruinA6', 6, 5, 6, 4); m.prop('ruinB6', 45, 5, 5, 4, { flip:true });
    for (const [x, y] of [[18,33],[36,33]]) m.prop('barricade6', x, y, 2, 1); m.prop('statue6', 19, 12, 2, 1); m.prop('statue6', 35, 12, 2, 1); m.prop('tent5', 17, 37, 3, 2); m.prop('tent5', 36, 37, 3, 2); m.prop('crates', 33, 33, 2, 1); m.prop('barrel', 32, 33, 1, 1);
    for (const [x, y] of [[4,29],[17,30],[38,30],[51,26],[14,17],[40,17]]) m.prop('debris6', x, y, 2, 1); for (const [x, y] of [[10,31],[45,31],[22,8],[33,8]]) m.prop('shard6', x, y, 1, 1);
    [[9,24],[40,24],[28,8],[20,36],[36,36]].forEach(([x, y]) => m.lights.push([x * T, y * T, 70]));
    m.exits.push({ x:27, y:7, w:2, h:1, to:'throne', tx:14, ty:21, dir:3 });
    m.ents.push({ id:'fire', kind:'fire', x:28, y:36 }, { id:'rub6', kind:'crack', big:1, x:26, y:22, w:4, h:2 }, { id:'gp1', kind:'look', img:'heap6', x:12, y:27, w:2 }, { id:'gp2', kind:'look', img:'blaze6', x:43, y:27, w:2 },
      { id:'elder6', kind:'npc', who:'elder', x:22, y:35 }, { id:'martha6', kind:'npc', who:'martha', x:33, y:36 }, { id:'balin6', kind:'npc', who:'balin', x:25, y:39 }, { id:'smith6', kind:'npc', who:'dwarfsmith', x:22, y:39 }, { id:'cap6', kind:'npc', who:'captain5', x:31, y:34 }, { id:'boy6', kind:'npc', who:'child', x:34, y:40 }, { id:'folk6', kind:'npc', who:'woman', x:19, y:36 },
      { id:'lm1', kind:'look', img:'lamp6', x:7, y:26 }, { id:'lm2', kind:'look', img:'lamp6', x:48, y:26 }, { id:'lm3', kind:'look', img:'lamp6', x:23, y:18 }, { id:'lm4', kind:'look', img:'lamp6', x:32, y:18 },
      { id:'le1', kind:'look', img:'letter6', x:4, y:26 }, { id:'le2', kind:'look', img:'letter6', x:51, y:29 }, { id:'le3', kind:'look', img:'letter6', x:41, y:10 },
      { id:'xc61', kind:'chest', x:19, y:25, item:'hipotion', n:5 }, { id:'xc62', kind:'chest', x:36, y:30, item:'megaether', n:3 }, { id:'xc63', kind:'chest', x:14, y:11, gold:2000, lock:1 }, { id:'xc64', kind:'chest', x:41, y:14, item:'phoenix', n:3 },
      { id:'ua', kind:'foe', x:9, y:29, axis:'x', team:['husk','hound6'] }, { id:'ub', kind:'foe', x:47, y:29, axis:'x', team:['hound6','hound6'] }, { id:'uc', kind:'foe', x:18, y:16, axis:'x', team:['husk','shade'] }, { id:'ud', kind:'foe', x:37, y:16, axis:'x', team:['husk','husk'] });
    return m;
  },
  throne() {
    const m = newMap('throne', '王座廳', 30, 26, 223); m.ch6 = 1; m.music = 'edge'; m.bg = 'bg_capital'; m.theme = 'throne'; m.wx = 'dust'; m.tint = 'rgba(16,14,66,.3)'; m.glow = '255,190,100';
    m.open(6, 7, 23, 22); m.open(14, 7, 15, 24, 1); m.open(14, 3, 15, 7, 1); m.open(10, 7, 19, 10, 3); m.open(14, 7, 15, 24, 1);
    for (const y of [11, 16]) for (const x of [8, 21]) m.prop('pillar5', x, y, 1, 1); for (const x of [11, 18]) m.prop('banner5', x, 7, 1, 1); m.prop('throne6', 18, 9, 2, 1); m.prop('debris6', 6, 20, 2, 1); m.prop('shard6', 22, 20, 1, 1); m.prop('shard6', 6, 8, 1, 1);
    [[8,11],[21,11],[8,16],[21,16],[15,5]].forEach(([x, y]) => m.lights.push([x * T + 8, y * T, 78]));
    m.exits.push({ x:14, y:24, w:2, h:1, to:'capital', tx:27, ty:9, dir:0 }, { x:14, y:3, w:2, h:1, to:'abyss', tx:28, ty:47, dir:3 });
    m.ents.push({ id:'dk6', kind:'door', x:14, y:6, w:2, stone:1 }, { id:'king6', kind:'npc', who:'king6', x:12, y:10 }, { id:'gd6', kind:'npc', who:'soldier6', x:10, y:11 }, { id:'gd7', kind:'npc', who:'soldier6', x:19, y:13 }, { id:'xk6', kind:'chest', x:22, y:14, item:'phoenix', n:2 });
    return m;
  },
  abyss() {
    const m = newMap('abyss', '星核深淵', 58, 52, 227); m.ch6 = 1; m.music = 'abyss'; m.bg = 'bg_abyss'; m.theme = 'abyss'; m.wx = 'cosmos'; m.tint = 'rgba(22,8,66,.22)'; m.glow = '255,205,120';
    m.open(22, 39, 35, 47); m.open(28, 45, 29, 49, 1); m.open(4, 35, 15, 44); m.open(42, 36, 53, 45); m.open(4, 19, 15, 28); m.open(42, 19, 53, 28); m.open(22, 19, 35, 30); m.open(36, 23, 41, 24, 1); m.open(22, 4, 35, 12); m.open(28, 2, 29, 6, 1);
    m.open(26, 41, 31, 45, 3); m.open(26, 22, 31, 27, 3); m.open(26, 6, 31, 10, 3); m.open(8, 38, 11, 41, 3); m.open(46, 22, 49, 25, 3); m.open(8, 22, 11, 25, 3);
    for (const [x, y] of [[22,39],[35,39],[4,35],[15,44],[42,45],[53,36],[4,19],[15,28],[42,28],[53,19],[22,30],[35,19],[22,4],[35,4]]) m.prop('shard6', x, y, 1, 1);
    for (const [x, y] of [[24,39],[33,39],[24,4],[33,4],[24,19],[33,30]]) m.prop('starlamp6', x, y, 1, 1); m.prop('statue6', 5, 35, 2, 1); m.prop('statue6', 51, 28, 2, 1);
    [[28,43],[10,39],[48,40],[10,23],[48,23],[28,24],[28,8]].forEach(([x, y]) => m.lights.push([x * T + 8, y * T, 96]));
    const B = (id, an, x, y, w, h) => m.ents.push({ id, kind:'sbr', an, x, y, w, h });
    B('sb1', ['an1'], 16, 41, 6, 2); B('sb2', ['an1'], 36, 41, 6, 2); B('sb3', ['an2'], 9, 29, 2, 6); B('sb4', ['an2'], 47, 29, 2, 7); B('sb5', ['an3'], 16, 23, 6, 2); B('sb6', ['an1', 'an2', 'an3', 'an4'], 28, 13, 2, 6);
    m.exits.push({ x:28, y:49, w:2, h:1, to:'throne', tx:14, ty:8, dir:0 }, { x:28, y:2, w:2, h:1, to:'edge', tx:17, ty:23, dir:3 });
    m.ents.push({ id:'fire', kind:'fire', x:24, y:45 }, { id:'fire2', kind:'fire', x:33, y:22 },
      { id:'an1', kind:'look', img:'anchor6', x:28, y:40, w:2 }, { id:'an2', kind:'look', img:'anchor6', x:9, y:36, w:2 }, { id:'an3', kind:'look', img:'anchor6', x:9, y:20, w:2 }, { id:'an4', kind:'look', img:'anchor6', x:47, y:20, w:2 },
      { id:'xb1', kind:'chest', x:5, y:43, item:'hipotion', n:6 }, { id:'xb2', kind:'chest', x:52, y:43, gold:2400, lock:1 }, { id:'xb3', kind:'chest', x:43, y:37, item:'megaether', n:4 }, { id:'xb4', kind:'chest', x:5, y:27, item:'phoenix', n:3 }, { id:'xb5', kind:'chest', x:52, y:20, item:'ration', n:3 }, { id:'xb6', kind:'chest', x:34, y:28, item:'megaether', n:3 },
      { id:'elite6', kind:'foe', x:24, y:23, axis:'n', team:['chainward'], elite:1 },
      { id:'va', kind:'foe', x:10, y:42, axis:'x', team:['shade','hound6'] }, { id:'vb', kind:'foe', x:48, y:41, axis:'x', team:['prism','shade'] }, { id:'vc', kind:'foe', x:9, y:26, axis:'x', team:['prism','prism'] }, { id:'vd', kind:'foe', x:47, y:26, axis:'x', team:['husk','shade','husk'] }, { id:'ve', kind:'foe', x:28, y:10, axis:'x', team:['prism','hound6','shade'] });
    return m;
  },
  edge() {
    const m = newMap('edge', '深淵之緣・最後的營火', 36, 28, 229); m.ch6 = 1; m.solo = 1; m.music = 'edge'; m.bg = 'bg_abyss'; m.theme = 'abyss'; m.wx = 'cosmos'; m.tint = 'rgba(22,8,66,.2)'; m.glow = '255,205,120';
    m.open(7, 8, 28, 20); m.open(17, 20, 18, 25, 1); m.open(17, 2, 18, 8, 1); m.open(13, 11, 22, 17, 3);
    for (const [x, y] of [[7,8],[28,8],[7,20],[28,20]]) m.prop('shard6', x, y, 1, 1); for (const x of [14, 21]) m.prop('starlamp6', x, 8, 1, 1);
    [[14,8],[21,8],[18,4]].forEach(([x, y]) => m.lights.push([x * T + 8, y * T, 80]));
    m.exits.push({ x:17, y:25, w:2, h:1, to:'abyss', tx:28, ty:4, dir:0 }, { x:17, y:2, w:2, h:1, to:'core', tx:19, ty:29, dir:3 });
    m.ents.push({ id:'fire', kind:'fire', x:18, y:14 }, { id:'dg6', kind:'door', x:17, y:6, w:2, stone:1 }, { id:'e_garren', kind:'npc', who:'garren', x:13, y:13 }, { id:'e_liya', kind:'npc', who:'liya', x:15, y:17 }, { id:'e_silas', kind:'npc', who:'silas', x:21, y:17 }, { id:'e_sophia', kind:'npc', who:'sophia', x:23, y:13 }, { id:'e_alice', kind:'npc', who:'alice', x:20, y:10 }, { id:'xe6', kind:'chest', x:26, y:18, item:'hipotion', n:6 });
    return m;
  },
  core() {
    const m = newMap('core', '星核', 40, 34, 233); m.ch6 = 1; m.music = 'edge'; m.bg = 'bg_core'; m.theme = 'abyss'; m.wx = 'cosmos'; m.tint = 'rgba(30,8,70,.16)'; m.glow = '255,215,130';
    m.open(8, 7, 31, 26); m.open(13, 9, 26, 22, 3); m.open(18, 22, 21, 31, 1);
    for (const [x, y] of [[8,7],[31,7],[8,26],[31,26],[8,16],[31,16]]) m.prop('shard6', x, y, 1, 1);
    [[20,10],[10,14],[30,14],[20,24]].forEach(([x, y]) => m.lights.push([x * T, y * T, 110]));
    m.exits.push({ x:18, y:31, w:4, h:1, to:'edge', tx:17, ty:8, dir:0 });
    m.ents.push({ id:'star6', kind:'look', img:'star6', x:19, y:11, w:2 });
    return m;
  }
});
Object.assign(THEME, {
  capital:{ 0:['cob', '#575a80', '#666a92', '#3c3e60'], 1:['cob', '#74708e', '#8884a4', '#504c6c'], 3:['slab', '#66688e', '#7678a0', '#484a6c'], wall:['#4a4a72', '#5c5c86', '#2c2c4c', '#0e0e22'] },
  throne: { 0:['slab', '#484c78', '#545888', '#2e3156'], 1:['rug', '#6a1c34', '#802c44', '#d8b46a'], 3:['star5', '#585c8a', '#64689a', '#3a3e66'], wall:['#4e5284', '#60659a', '#2e3158', '#0c0e24'] },
  abyss:  { 0:['slab', '#3c3872', '#484482', '#262350'], 1:['slab', '#6a5a72', '#7c6a7e', '#473a58'], 3:['star5', '#4c4488', '#584f98', '#322c62'], wall:['#423c7a', '#584f98', '#1e1a42', '#080a1e'] }
});
// ----- 終章物件：簡易版備用，讀到 pic/o6_*.png 後換成精緻版 -----
const PROP6 = ['ruinA6','ruinB6','palace6','barricade6','statue6','debris6','shard6','starlamp6','throne6'], MISC6 = ['anchor6','anchor6Off','lamp6','lamp6On','heap6','heap6Off','rubble6','door6'];
function useArt6() { for (const k of PROP6) if (IMG['o6_' + k]) IMG[k] = IMG['o6_' + k]; for (const k of MISC6) if (IMG['o6_' + k]) MISC[k] = IMG['o6_' + k]; }
function drawProps6() {
  const art = (w, h, fn) => { const c = mk(w + 2, h + 2), g = c.getContext('2d'); fn((x, y, a, b, col) => { g.fillStyle = col; g.fillRect(x + 1, y + 1, a, b); }, g); return outline(c); };
  const blk = (w, h, a, b) => art(w, h, R => { R(0, 0, w, h, a); R(0, 0, w, 2, b); R(0, 0, 2, h, b); });
  for (const [k, w, h] of [['ruinA6',96,96],['ruinB6',84,112],['palace6',226,150],['barricade6',34,26],['statue6',30,46],['debris6',34,20],['shard6',22,40],['starlamp6',18,46],['throne6',34,54]]) IMG[k] = blk(w, h, '#4c4c80', '#8c88c0');
  for (const [k, w, h] of [['anchor6',40,48],['anchor6Off',40,48],['lamp6',18,46],['lamp6On',18,46],['heap6',40,28],['heap6Off',40,14],['rubble6',66,42],['door6',34,34]]) MISC[k] = blk(w, h, '#5a4a7a', '#a898d0');
  MISC.letter6 = art(13, 10, R => { R(0, 1, 13, 8, '#f0e6cc'); R(0, 1, 13, 1, '#fffaf0'); for (let i = 0; i < 6; i++) { R(i, 2 + (i * .7 | 0), 1, 1, '#b8a88a'); R(12 - i, 2 + (i * .7 | 0), 1, 1, '#b8a88a'); } R(5, 4, 3, 3, '#3a5ab0'); R(6, 4, 1, 1, '#a8c4ff'); });
}

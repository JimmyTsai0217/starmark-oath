'use strict';
// ===== 第 4 章地圖：沉沒礦坑、矮人聚落、星紋鍛造廠、初代碑文廳 =====
// 推石機關：stone 可推動，plate 為壓力板；zone 是石塊可移動的範圍；goal 是解開後的位置
Object.assign(MAPS, {
  mine() {
    const m = newMap('mine', '沉沒的矮人礦坑', 56, 36, 113); m.ch4 = 1; m.music = 'mine'; m.bg = 'bg_mine'; m.theme = 'mine'; m.wx = 'ash'; m.tint = 'rgba(20,18,48,.34)'; m.glow = '255,150,70'; m.lava = 1;
    m.open(2, 26, 12, 32); m.open(12, 28, 18, 29, 1); m.open(18, 22, 30, 32); m.open(6, 22, 7, 26, 1); m.open(3, 13, 13, 22); m.open(23, 15, 24, 22, 1); m.open(18, 7, 29, 14); m.open(23, 3, 24, 7, 1); m.open(23, 3, 36, 4, 1); m.open(36, 3, 46, 13); m.open(46, 7, 54, 8, 1); m.open(30, 26, 36, 27, 1); m.open(36, 18, 50, 32); m.open(14, 17, 19, 18);
    m.open(2, 30, 12, 30, 3); m.open(18, 30, 30, 30, 3); m.open(36, 10, 46, 10, 3);
    for (const [x, y, w, h] of [[3,14,2,3],[37,5,2,2],[27,31,3,2],[36,22,2,4],[48,29,3,4]]) m.pool(x, y, w, h);
    m.prop('cart', 10, 29, 2, 1); m.prop('cart', 25, 29, 2, 1); m.prop('crates', 3, 26, 2, 1); m.prop('barrel', 5, 26, 1, 1); m.prop('crates', 44, 12, 2, 1); m.prop('barrel', 12, 21, 1, 1);
    for (const [x, y] of [[12,26],[20,22],[13,13],[46,4],[43,18],[50,22],[19,32]]) m.prop('crystal4', x, y, 1, 1);
    for (const [x, y] of [[2,26],[18,22],[30,22],[3,13],[36,3],[36,18]]) m.prop('beam', x, y, 1, 1);
    [[4,16],[38,6],[28,32],[37,24],[49,31]].forEach(([x, y]) => m.lights.push([x * T, y * T, 74])); [[2,26],[18,22],[30,22],[36,3]].forEach(([x, y]) => m.lights.push([x * T + 8, y * T - 6, 56]));
    m.pipes = [[2,24.6,12.9,24.6],[18,5.4,22.9,5.4],[25,5.4,30,5.4],[37,16.6,51,16.6]];
    m.exits.push({ x:54, y:7, h:2, to:'hold', tx:4, ty:16, dir:2 }); m.open(54, 7, 54, 8, 1);
    m.ents.push({ id:'fire', kind:'fire', x:21, y:24 }, { id:'sign5', kind:'sign', x:7, y:27, text:'矮人文字已經斑駁，只看得出後半句：\n「……凡向地底取火者，須記得火的名字。」' }, { id:'foreman', kind:'npc', who:'foreman', x:28, y:24 },
      { id:'pp1', kind:'look', img:'lpipe', x:9, y:13 }, { id:'fl1', kind:'flow', x:23, y:18, w:2, h:2, pipe:'pp1' }, { id:'pp2', kind:'look', img:'lpipe', x:46, y:18 }, { id:'fl2', kind:'flow', x:49, y:7, w:2, h:2, pipe:'pp2' },
      { id:'sa1', kind:'stone', pz:'pz1', x:21, y:10, goal:[20,8], zone:[18,7,29,12] }, { id:'sa2', kind:'stone', pz:'pz1', x:26, y:11, goal:[27,9], zone:[18,7,29,12] }, { id:'pa1', kind:'plate', pz:'pz1', x:20, y:8 }, { id:'pa2', kind:'plate', pz:'pz1', x:27, y:9 }, { id:'lv1', kind:'look', img:'lever', pz:'pz1', x:18, y:14 }, { id:'dm1', kind:'door', x:23, y:5, w:2, stone:1 },
      { id:'il4', kind:'illu', x:14, y:17, w:2, h:2, veil:[16,15,5,5] }, { id:'tg1', kind:'look', img:'tag', x:12, y:16 }, { id:'tg2', kind:'look', img:'tag', x:39, y:31 }, { id:'bp1', kind:'look', img:'bp', x:19, y:17 },
      { id:'xn1', kind:'chest', x:10, y:26, item:'hipotion', n:3 }, { id:'xn2', kind:'chest', x:18, y:18, gold:600 }, { id:'xn3', kind:'chest', x:45, y:3, item:'megaether', n:2 }, { id:'xn4', kind:'chest', x:49, y:18, item:'phoenix', n:2, lock:1 }, { id:'xn5', kind:'chest', x:29, y:14, item:'ration', n:2 },
      { id:'elite4', kind:'foe', x:44, y:29, axis:'n', team:['worm'], elite:1 },
      { id:'na', kind:'foe', x:25, y:26, axis:'x', team:['beetle','ghost'] }, { id:'nb', kind:'foe', x:8, y:18, axis:'x', team:['ghost','ghost'] }, { id:'nc', kind:'foe', x:42, y:7, axis:'x', team:['beetle','imp'] }, { id:'nd', kind:'foe', x:42, y:22, axis:'x', team:['imp','beetle','ghost'] });
    return m;
  },
  hold() {
    const m = newMap('hold', '矮人聚落・鎚火庭', 40, 28, 127); m.ch4 = 1; m.music = 'mine'; m.bg = 'bg_mine'; m.theme = 'mine'; m.wx = 'ash'; m.tint = 'rgba(60,34,40,.16)'; m.glow = '255,160,80'; m.lava = 1;
    m.open(3, 11, 36, 25); m.open(3, 16, 36, 17, 1); m.open(17, 14, 18, 17, 1); m.open(30, 5, 31, 11, 1); m.open(30, 11, 31, 16, 1);
    m.prop('dwarfhouse', 13, 10, 9, 4); m.prop('stall', 24, 12, 3, 1); m.prop('stallB', 6, 13, 3, 1); m.prop('crates', 3, 11, 2, 1); m.prop('barrel', 5, 11, 1, 1); m.prop('barrel', 11, 13, 1, 1); m.prop('cart', 33, 22, 2, 1); m.prop('bed', 5, 21, 2, 1); m.prop('bed', 5, 24, 2, 1); m.prop('statue', 28, 12, 2, 1); m.prop('statue', 32, 12, 2, 1); for (const [x, y] of [[3,19],[36,11],[36,25],[22,25]]) m.prop('crystal4', x, y, 1, 1);
    m.pool(11, 22, 4, 3); m.pool(26, 22, 4, 2);
    [[17,13],[13,24],[28,23],[25,12],[7,13]].forEach(([x, y]) => m.lights.push([x * T, y * T, 70])); m.pipes = [[4,9.6,12.5,9.6],[22.6,9.6,29.4,9.6],[32.6,9.6,36.4,9.6]];
    m.exits.push({ x:2, y:15, h:3, to:'mine', tx:52, ty:8, dir:1 }, { x:30, y:5, w:2, h:1, to:'forge', tx:7, ty:36, dir:3 }); m.open(2, 15, 2, 17, 1);
    m.ents.push({ id:'fire', kind:'fire', x:19, y:20 }, { id:'dh1', kind:'door', x:30, y:8, w:2, stone:1 }, { id:'balin', kind:'npc', who:'balin', x:19, y:15 }, { id:'smith4', kind:'npc', who:'dwarfsmith', x:7, y:14 }, { id:'shop4', kind:'npc', who:'dwarfshop', x:25, y:13 }, { id:'inn4', kind:'npc', who:'dwarfwoman', x:8, y:21 }, { id:'nori', kind:'npc', who:'dwarfkid', x:23, y:20 }, { id:'guard4', kind:'npc', who:'dwarfguard', x:32, y:15 },
      { id:'xh1', kind:'chest', x:35, y:24, item:'herb', n:5 }, { id:'xh2', kind:'chest', x:10, y:11, gold:450, lock:1 });
    return m;
  },
  forge() {
    const m = newMap('forge', '古代星紋鍛造廠', 54, 42, 131); m.ch4 = 1; m.music = 'forge'; m.bg = 'bg_forge'; m.theme = 'forge'; m.wx = 'ember'; m.tint = 'rgba(60,18,30,.26)'; m.glow = '255,120,40'; m.lava = 1;
    m.open(3, 31, 13, 37); m.open(7, 37, 8, 39, 1); m.open(13, 34, 24, 35, 1); m.open(7, 25, 8, 31, 1); m.open(3, 14, 14, 24); m.open(8, 8, 9, 14, 1); m.open(3, 3, 16, 8); m.open(17, 5, 18, 6); m.open(19, 4, 22, 6); m.open(23, 27, 24, 34, 1); m.open(20, 14, 36, 27); m.open(27, 7, 28, 14, 1); m.open(36, 19, 40, 20, 1); m.open(40, 12, 51, 24); m.open(45, 24, 46, 29, 1); m.open(38, 29, 51, 38);
    m.open(24, 18, 31, 22, 3);
    for (const [x, y, w, h] of [[20,14,3,2],[34,14,3,2],[11,32,2,1],[41,13,2,3],[49,21,3,3],[38,36,3,3],[3,7,2,2]]) m.pool(x, y, w, h);
    m.prop('anvil', 22, 22, 1, 1); m.prop('anvil', 33, 22, 1, 1); m.prop('crates', 12, 36, 2, 1); m.prop('barrel', 3, 31, 1, 1); m.prop('cart', 47, 37, 2, 1); m.prop('statue', 25, 14, 2, 1); m.prop('statue', 29, 14, 2, 1); m.prop('barrel', 36, 26, 1, 1); m.prop('anvil', 43, 22, 1, 1);
    [[21,15],[35,15],[28,18],[42,14],[50,22],[39,37],[4,8],[12,32],[27,19]].forEach(([x, y]) => m.lights.push([x * T, y * T, 80])); m.pipes = [[20,12.6,24.6,12.6],[31,12.6,36.9,12.6],[40,10.6,51.9,10.6],[3,12.6,7.6,12.6],[10,12.6,14.9,12.6],[3,29.6,6.7,29.6],[9,29.6,13.9,29.6],[38,27.6,44.6,27.6],[47,27.6,51.9,27.6]];
    m.exits.push({ x:7, y:39, w:2, h:1, to:'hold', tx:30, ty:7, dir:0 }, { x:27, y:7, w:2, h:1, to:'hall', tx:19, ty:35, dir:3 });
    m.ents.push({ id:'fire', kind:'fire', x:22, y:25 }, { id:'furn4', kind:'look', img:'bigfurn', x:26, y:18, w:4 }, { id:'gate4', kind:'door', x:27, y:11, w:2, stone:1 },
      { id:'pp3', kind:'look', img:'lpipe', x:6, y:3 }, { id:'fl3', kind:'flow', x:23, y:30, w:2, h:2, pipe:'pp3' }, { id:'pp4', kind:'look', img:'lpipe', x:46, y:12 }, { id:'pp5', kind:'look', img:'lpipe', x:42, y:29 }, { id:'df2', kind:'door', x:45, y:27, w:2 },
      { id:'sb1', kind:'stone', pz:'pz2', x:6, y:18, goal:[4,16], zone:[3,14,14,22] }, { id:'sb2', kind:'stone', pz:'pz2', x:9, y:19, goal:[12,16], zone:[3,14,14,22] }, { id:'sb3', kind:'stone', pz:'pz2', x:11, y:18, goal:[8,20], zone:[3,14,14,22] },
      { id:'pb1', kind:'plate', pz:'pz2', x:4, y:16 }, { id:'pb2', kind:'plate', pz:'pz2', x:12, y:16 }, { id:'pb3', kind:'plate', pz:'pz2', x:8, y:20 }, { id:'lv2', kind:'look', img:'lever', pz:'pz2', x:4, y:24 }, { id:'df1', kind:'door', x:8, y:11, w:2, stone:1 },
      { id:'il5', kind:'illu', x:17, y:5, w:2, h:2, veil:[19,2,5,6] }, { id:'toy', kind:'look', img:'toy', x:21, y:5 }, { id:'tg3', kind:'look', img:'tag', x:51, y:16 }, { id:'bp2', kind:'look', img:'bp', x:50, y:34 },
      { id:'tf1', kind:'trap', x:38, y:19 }, { id:'tf2', kind:'trap', x:23, y:33 }, { id:'tf3', kind:'trap', x:45, y:25 },
      { id:'xf1', kind:'chest', x:15, y:3, item:'megaether', n:2 }, { id:'xf2', kind:'chest', x:20, y:4, gold:900 }, { id:'xf3', kind:'chest', x:51, y:13, item:'phoenix', n:2 }, { id:'xf4', kind:'chest', x:38, y:33, gold:800, lock:1 }, { id:'xf5', kind:'chest', x:36, y:17, item:'hipotion', n:4 }, { id:'xf6', kind:'chest', x:13, y:31, item:'ration', n:2 },
      { id:'oa', kind:'foe', x:8, y:33, axis:'x', team:['imp','spider'] }, { id:'ob', kind:'foe', x:11, y:6, axis:'x', team:['imp','imp','spider'] }, { id:'oc', kind:'foe', x:32, y:25, axis:'x', team:['sentry','spider'] }, { id:'od', kind:'foe', x:46, y:18, axis:'x', team:['sentry','imp'] }, { id:'oe', kind:'foe', x:45, y:33, axis:'x', team:['spider','sentry','imp'] });
    return m;
  },
  hall() {
    const m = newMap('hall', '初代碑文廳', 44, 40, 137); m.ch4 = 1; m.music = 'hall'; m.bg = 'bg_hall'; m.theme = 'hall'; m.wx = 'rune'; m.tint = 'rgba(8,16,60,.32)'; m.glow = '90,190,255';
    m.open(6, 18, 33, 32); m.open(18, 32, 21, 37, 1); m.open(18, 18, 21, 32, 1); m.open(19, 12, 20, 18, 1); m.open(8, 3, 31, 12); m.open(16, 3, 23, 12, 3); m.open(33, 23, 37, 24, 1); m.open(37, 19, 42, 28);
    for (const y of [22, 28]) for (const x of [9, 15, 24, 30]) m.prop('pillar', x, y, 1, 1); for (const x of [10, 14, 25, 29]) m.prop('pillar', x, 5, 1, 1); for (const x of [10, 29]) m.prop('pillar', x, 10, 1, 1);
    [[9,18],[14,18],[26,18],[31,18],[20,4],[12,8],[28,8],[19,25],[40,21]].forEach(([x, y]) => m.lights.push([x * T, y * T, 76])); m.pipes = [[6,16.6,18.6,16.6],[21,16.6,33.9,16.6],[8,1.6,31.9,1.6]];
    m.exits.push({ x:18, y:37, w:4, h:1, to:'forge', tx:27, ty:9, dir:0 });
    m.ents.push({ id:'fire', kind:'fire', x:23, y:20 }, { id:'mu1', kind:'look', img:'mural', x:8, y:18, w:3 }, { id:'mu2', kind:'look', img:'mural', x:13, y:18, w:3 }, { id:'mu3', kind:'look', img:'mural', x:27, y:18, w:3 }, { id:'dstar', kind:'door', x:19, y:15, w:2, stone:1 },
      { id:'bp3', kind:'look', img:'bp', x:41, y:20 }, { id:'xk1', kind:'chest', x:38, y:28, item:'phoenix', n:2 }, { id:'xk2', kind:'chest', x:42, y:28, gold:1000, lock:1 }, { id:'xk3', kind:'chest', x:6, y:32, item:'megaether', n:3 },
      { id:'ka', kind:'foe', x:12, y:25, axis:'x', team:['sentry','sentry'] }, { id:'kb', kind:'foe', x:27, y:25, axis:'x', team:['sentry','ghost','sentry'] }, { id:'kc', kind:'foe', x:40, y:24, axis:'y', team:['spider','sentry'] },
      { id:'boss4', kind:'boss', x:20, y:7, img:'aurox', flag:'boss4' }, { id:'stele', kind:'look', img:'stele', x:19, y:3, w:2 });
    return m;
  }
});
Object.assign(THEME, {
  mine: { 0:['rock', '#5c5860', '#6b666c', '#444049'], 1:['plank', '#7a5a42', '#8e6c50', '#44301f'], 3:['rail', '#5c5860', '#6b666c', '#444049'], wall:['#5e545a', '#70646a', '#3a333c', '#17141c'] },
  forge:{ 0:['slab', '#6a4e48', '#775a50', '#432e30'], 1:['grate', '#8a6040', '#a87a50', '#2c1a1e'], 3:['slab', '#8a6248', '#9a7054', '#50362c'], wall:['#7c5642', '#936a4e', '#4a3030', '#180e14'] },
  hall: { 0:['slab', '#4a5478', '#545f86', '#323a5a'], 1:['rug', '#28407a', '#34508e', '#c8a860'], 3:['slab', '#5e6a92', '#6a779f', '#3a4468'], wall:['#5c688e', '#6c799f', '#38426a', '#0c1026'] }
});
// ----- 第 4 章物件：先畫簡易版備用，讀到 pic/o4_*.png 後換成精緻版 -----
function useArt4() { for (const k of ['cart','crystal4','beam','anvil','pillar']) if (IMG['o4_' + k]) IMG[k] = IMG['o4_' + k]; for (const k of ['stone','lever','lpipe','lpipeIce','toy','mural','mural1','mural2','mural3','stele','bigfurn','bigfurnOn','door4']) if (IMG['o4_' + k]) MISC[k] = IMG['o4_' + k]; }
function drawProps4() {
  const art = (w, h, fn) => { const c = mk(w + 2, h + 2), g = c.getContext('2d'); fn((x, y, a, b, col) => { g.fillStyle = col; g.fillRect(x + 1, y + 1, a, b); }, g); return outline(c); };
  IMG.cart = art(30, 22, R => { R(1, 2, 28, 13, '#6e6a74'); R(0, 0, 30, 3, '#9a96a2'); R(3, 15, 24, 2, '#4a4650'); R(1, 3, 2, 12, '#8a8692'); R(26, 3, 3, 12, '#4e4a56'); for (const x of [4, 20]) { R(x, 15, 6, 7, '#3a3640'); R(x + 2, 17, 2, 2, '#a09ca8'); } for (const [x, c] of [[4,'#4ab8e8'],[9,'#7a7078'],[14,'#5a90b0'],[19,'#8a8088'],[23,'#4ab8e8']]) R(x, -1 + x % 2, 4, 3, c); });
  IMG.crystal4 = art(18, 22, R => { for (const [x, h, w] of [[1, 10, 4], [6, 20, 5], [12, 14, 4]]) { R(x, 21 - h, w, h, '#3aa0d8'); R(x, 21 - h, 2, h, '#8ae4ff'); R(x + 1, 19 - h, w - 2, 2, '#d8faff'); } R(0, 19, 18, 3, '#4c4852'); });
  IMG.beam = art(14, 46, R => { R(4, 6, 7, 40, '#7a5236'); R(4, 6, 2, 40, '#a87850'); R(9, 6, 2, 40, '#4e3222'); R(0, 0, 14, 7, '#8a6040'); R(0, 0, 14, 2, '#b88a5c'); R(3, 12, 8, 7, '#4a4650'); R(5, 13, 4, 5, '#ffd070'); });
  IMG.anvil = art(18, 16, R => { R(0, 1, 18, 5, '#7a7e8c'); R(0, 1, 18, 1, '#c0c6d4'); R(5, 6, 8, 5, '#5a5e6c'); R(2, 11, 14, 5, '#4a3a34'); R(10, -1, 5, 2, '#ff8a3a'); });
  IMG.pillar = art(20, 62, R => { R(3, 6, 14, 50, '#7c88b0'); R(3, 6, 4, 50, '#a4b0d4'); R(14, 6, 3, 50, '#4c5680'); R(0, 0, 20, 7, '#8c98c0'); R(0, 0, 20, 2, '#c0cae8'); R(0, 54, 20, 8, '#6a769e'); R(0, 54, 20, 2, '#a4b0d4'); for (let i = 0; i < 4; i++) R(9, 13 + i * 10, 2, 5, '#6ae0ff'); });
  MISC.stone = art(16, 18, R => { R(0, 3, 16, 15, '#8a7c74'); R(0, 0, 16, 5, '#b0a296'); R(0, 0, 16, 1, '#d4c8b8'); R(13, 5, 3, 13, '#5e524e'); R(0, 16, 16, 2, '#4c4240'); R(5, 8, 6, 1, '#d89a4a'); R(7, 6, 2, 7, '#d89a4a'); });
  const plate = on => art(16, 14, R => { R(0, 0, 16, 14, '#3a3540'); R(1, 1, 14, 12, on ? '#5a8aa8' : '#8a6a48'); R(1, 1, 14, 1, on ? '#a8e8ff' : '#c89a68'); R(5, 6, 6, 1, on ? '#e0fbff' : '#4a3424'); R(7, 4, 2, 6, on ? '#e0fbff' : '#4a3424'); }); MISC.plate = plate(0); MISC.plateOn = plate(1);
  MISC.lever = art(16, 24, R => { R(2, 16, 12, 8, '#5a5662'); R(2, 16, 12, 2, '#8e8a98'); R(7, 4, 2, 13, '#a87850'); R(5, 0, 6, 5, '#d85a3a'); R(5, 0, 6, 1, '#ff9a78'); });
  const pipe = ice => art(30, 34, R => { const a = ice ? '#7ab8e0' : '#a06a40', b = ice ? '#d0f0ff' : '#d8a068', c = ice ? '#4a80b0' : '#5e3a26'; R(0, 12, 30, 11, a); R(0, 12, 30, 3, b); R(0, 20, 30, 3, c); R(9, 6, 12, 22, a); R(9, 6, 3, 22, b); R(18, 6, 3, 22, c); R(12, 28, 6, 6, '#4a4048'); R(12, 13, 6, 8, ice ? '#eafaff' : '#ff8a30'); R(13, 14, 4, 5, ice ? '#ffffff' : '#ffe080'); R(6, 0, 18, 3, ice ? '#d0f0ff' : '#c04a34'); R(14, 3, 2, 4, '#6a6470'); if (ice) for (const x of [2, 6, 23, 27]) R(x, 23, 2, 5 + x % 4, '#c8ecff'); }); MISC.lpipe = pipe(0); MISC.lpipeIce = pipe(1);
  MISC.tag = art(12, 14, R => { R(2, 3, 8, 10, '#c8a050'); R(2, 3, 8, 1, '#fff0b0'); R(5, 0, 2, 3, '#8a8690'); R(4, 6, 4, 1, '#5a4020'); R(4, 9, 4, 1, '#5a4020'); });
  MISC.bp = art(18, 14, R => { R(0, 1, 18, 12, '#2a5a98'); R(0, 1, 3, 12, '#5a8ac8'); R(15, 1, 3, 12, '#1a3a68'); R(6, 4, 6, 6, '#d8f0ff'); R(7, 5, 4, 4, '#2a5a98'); R(9, 2, 1, 10, '#d8f0ff'); });
  MISC.toy = art(18, 14, R => { R(3, 3, 12, 8, '#c88a48'); R(3, 3, 12, 2, '#f0c080'); R(13, 1, 4, 5, '#c88a48'); R(15, 5, 2, 1, '#2a1a18'); R(0, 5, 3, 1, '#8a8690'); R(5, 10, 3, 4, '#6a6470'); R(11, 10, 3, 4, '#6a6470'); R(7, 0, 3, 3, '#e8d070'); });
  MISC.mural = art(48, 34, R => { R(0, 0, 48, 34, '#8c98c0'); R(2, 2, 44, 30, '#a88a64'); R(4, 4, 40, 26, '#8a6e50'); R(21, 9, 8, 8, '#5ac0f0'); R(23, 11, 4, 4, '#e0faff'); for (const [x, y] of [[8,20],[13,21],[36,20],[40,21]]) { R(x, y, 3, 7, '#7a3a34'); R(x, y - 2, 3, 2, '#e0b890'); } for (let i = 0; i < 5; i++) { R(16 - i * 2, 11 + i, 2, 1, '#e8bd55'); R(31 + i * 2, 11 + i, 2, 1, '#e8bd55'); } R(4, 28, 40, 2, '#5a4434'); });
  MISC.stele = art(32, 46, R => { R(2, 2, 28, 44, '#4c5680'); R(5, 0, 22, 3, '#7c88b0'); R(2, 2, 3, 44, '#8c98c0'); R(27, 2, 3, 44, '#323a5e'); for (let i = 0; i < 9; i++) R(8, 7 + i * 4, 16 - i * 5 % 7, 2, '#6ae0ff'); R(0, 42, 32, 4, '#6a769e'); });
  const furn = hot => art(66, 74, R => { R(4, 20, 58, 54, '#7a5240'); R(0, 14, 66, 8, '#a87450'); R(0, 14, 66, 2, '#d8a474'); R(18, 0, 30, 14, '#8a5e46'); R(18, 0, 30, 2, '#c08a60'); R(4, 22, 4, 52, '#a87450'); R(56, 22, 6, 52, '#4e302a'); R(16, 32, 34, 34, '#4e302a'); R(18, 34, 30, 30, hot ? '#3aa0e8' : '#e8601c'); R(22, 40, 22, 24, hot ? '#9ae8ff' : '#ffa838'); R(28, 48, 10, 16, hot ? '#ffffff' : '#fff0a0'); for (let i = 0; i < 4; i++) R(20 + i * 8, 34, 2, 30, '#3a2222'); R(0, 68, 66, 6, '#5c3c32'); for (const y of [28, 46, 60]) { R(10, y, 3, 3, '#e0b070'); R(53, y, 3, 3, '#e0b070'); } }); MISC.bigfurn = furn(0); MISC.bigfurnOn = furn(1);
  MISC.door4 = art(34, 32, R => { R(0, 0, 34, 32, '#8a6448'); R(0, 0, 34, 3, '#c89a68'); R(16, 0, 2, 32, '#3a2620'); R(0, 28, 34, 4, '#5a3c2e'); for (const x of [4, 21]) { R(x, 7, 9, 17, '#6e4c38'); R(x + 3, 10, 3, 11, '#6ae0ff'); R(x + 1, 14, 7, 2, '#6ae0ff'); } });
}

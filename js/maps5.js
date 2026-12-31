'use strict';
// ===== 第 5 章地圖：雪山防線、灰燼聖堂要塞、逆星高塔、塔頂祭壇 =====
// 重力機關：gbr 為浮石橋，g 是它現身的重力狀態（0 正常、1 反轉）；gsw 為重力核心，調查後切換 S.flags.grav
Object.assign(MAPS, {
  ridge() {
    const m = newMap('ridge', '灰燼聖堂・雪山防線', 54, 38, 151); m.ch5 = 1; m.music = 'ridge'; m.bg = 'bg_fort'; m.theme = 'ridge'; m.wx = 'blizzard'; m.tint = 'rgba(24,28,84,.26)'; m.glow = '255,150,70';
    m.open(2, 26, 17, 35); m.open(2, 31, 17, 32, 1); m.open(17, 30, 23, 31, 1); m.open(23, 24, 36, 34); m.open(36, 28, 42, 29, 1); m.open(42, 22, 51, 34); m.open(29, 17, 30, 24, 1); m.open(20, 8, 40, 17); m.open(29, 5, 30, 17, 1); m.open(8, 11, 20, 12, 1); m.open(2, 7, 10, 18); m.open(46, 14, 47, 22, 1); m.open(43, 6, 51, 14);
    m.prop('fortgate', 23, 5, 14, 3); m.block(29, 5, 2, 3, 0); Object.defineProperty(m.props[m.props.length - 1], 'img', { get:() => F('dr1') ? 'fortgateOpen' : 'fortgate' });
    for (const [x, y] of [[2,26],[6,26],[17,26],[2,35],[13,35],[23,24],[36,24],[23,34],[34,34],[42,22],[51,24],[42,34],[2,7],[10,7],[2,18],[51,6],[43,14]]) m.prop('tree', x, y, 1, 1);
    m.prop('tent5', 12, 27, 3, 2); m.prop('tent5', 3, 28, 3, 2); m.prop('crates', 9, 27, 2, 1); m.prop('barrel', 11, 27, 1, 1); m.prop('crates', 26, 25, 2, 1); m.prop('banner5', 27, 9, 1, 1); m.prop('banner5', 32, 9, 1, 1); m.prop('banner5', 28, 21, 1, 1); m.prop('banner5', 31, 21, 1, 1);
    for (const [x, y] of [[21,14],[38,14],[49,28],[5,15]]) m.prop('ballista5', x, y, 2, 1);
    [[14,28],[4,29],[27,9],[32,9],[28,21],[31,21]].forEach(([x, y]) => m.lights.push([x * T + 8, y * T, 58]));
    m.exits.push({ x:29, y:7, w:2, h:1, to:'fort', tx:24, ty:36, dir:3 });
    m.ents.push({ id:'fire', kind:'fire', x:9, y:30 }, { id:'sign6', kind:'sign', x:17, y:29, text:'灰燼聖堂防線。\n「越過此牌者，視為自願獻身聖火。」' },
      { id:'martha5', kind:'npc', who:'martha', x:12, y:30 }, { id:'smith5', kind:'npc', who:'dwarfsmith', x:5, y:31 }, { id:'cap5', kind:'npc', who:'captain5', x:15, y:33 }, { id:'monk5', kind:'npc', who:'monk5', x:6, y:34 }, { id:'boy5', kind:'npc', who:'boy5', x:11, y:34 },
      { id:'vr1', kind:'vine', x:29, y:19, h:2 }, { id:'dr1', kind:'door', x:29, y:7, w:2, stone:1 }, { id:'wn5', kind:'look', img:'winch', x:47, y:8 },
      { id:'dy1', kind:'look', img:'diary', x:4, y:9 }, { id:'kr1', kind:'crack', x:13, y:11, w:1, h:2 },
      { id:'xr1', kind:'chest', x:35, y:33, item:'hipotion', n:4 }, { id:'xr2', kind:'chest', x:50, y:33, item:'megaether', n:2 }, { id:'xr3', kind:'chest', x:3, y:16, gold:1200, lock:1 }, { id:'xr4', kind:'chest', x:50, y:7, item:'ration', n:3 }, { id:'xr5', kind:'chest', x:39, y:9, item:'phoenix', n:2 },
      { id:'tr1', kind:'trap', x:39, y:28 }, { id:'tr2', kind:'trap', x:46, y:18 },
      { id:'ra', kind:'foe', x:30, y:29, axis:'x', team:['warden','judge'] }, { id:'rb', kind:'foe', x:46, y:28, axis:'y', team:['gargoyle','warden'] }, { id:'rc', kind:'foe', x:30, y:14, axis:'x', team:['warden','judge','warden'] }, { id:'rd', kind:'foe', x:6, y:12, axis:'y', team:['gargoyle','gargoyle'] });
    return m;
  },
  fort() {
    const m = newMap('fort', '灰燼聖堂・要塞內部', 52, 40, 157); m.ch5 = 1; m.music = 'fort'; m.bg = 'bg_keep'; m.theme = 'fort'; m.wx = 'dust'; m.tint = 'rgba(14,16,60,.3)'; m.glow = '255,120,90';
    m.open(16, 26, 33, 37); m.open(24, 26, 25, 38, 1); m.open(12, 30, 16, 31, 1); m.open(2, 24, 12, 36); m.open(33, 30, 38, 31, 1); m.open(38, 24, 49, 36); m.open(24, 20, 25, 26, 1); m.open(15, 11, 35, 20); m.open(2, 9, 11, 17); m.open(42, 18, 43, 24, 1); m.open(39, 9, 49, 18); m.open(24, 4, 25, 11, 1); m.open(11, 13, 15, 14, 1); m.open(24, 2, 25, 4, 1);
    for (const y of [28, 34]) for (const x of [19, 30]) m.prop('pillar5', x, y, 1, 1); for (const [x, y] of [[17,12],[21,12],[28,12],[32,12]]) m.prop('pillar5', x, y, 1, 1); for (const x of [23, 26]) m.prop('banner5', x, 11, 1, 1);
    for (const y of [15, 17]) { m.prop('pew', 18, y, 3, 1); m.prop('pew', 29, y, 3, 1); } m.prop('shelf', 3, 9, 3, 1); m.prop('shelf', 7, 9, 3, 1); m.prop('desk3', 5, 13, 2, 1); m.prop('bed', 47, 26, 2, 1); m.prop('bed', 47, 29, 2, 1); m.prop('crates', 39, 35, 2, 1); m.prop('barrel', 41, 35, 1, 1); m.prop('statue5', 21, 26, 2, 1); m.prop('statue5', 27, 26, 2, 1);
    [[19,27],[30,27],[23,11],[26,11],[5,12],[44,11],[7,26],[44,26],[24,22]].forEach(([x, y]) => m.lights.push([x * T + 8, y * T, 66]));
    m.exits.push({ x:24, y:38, w:2, h:1, to:'ridge', tx:29, ty:9, dir:0 }, { x:24, y:2, w:2, h:1, to:'spire', tx:28, ty:44, dir:3 });
    m.ents.push({ id:'fire', kind:'fire', x:21, y:31 }, { id:'df3', kind:'door', x:24, y:23, w:2, stone:1 }, { id:'df4', kind:'door', x:24, y:7, w:2, stone:1 }, { id:'df5', kind:'door', x:42, y:21, w:2 },
      { id:'sd1', kind:'stone', pz:'pz3', x:5, y:28, goal:[4,26], zone:[2,25,12,33] }, { id:'sd2', kind:'stone', pz:'pz3', x:8, y:30, goal:[10,27], zone:[2,25,12,33] }, { id:'sd3', kind:'stone', pz:'pz3', x:5, y:32, goal:[7,33], zone:[2,25,12,33] },
      { id:'pd4', kind:'plate', pz:'pz3', x:4, y:26 }, { id:'pd5', kind:'plate', pz:'pz3', x:10, y:27 }, { id:'pd6', kind:'plate', pz:'pz3', x:7, y:33 }, { id:'lv3', kind:'look', img:'lever', pz:'pz3', x:8, y:24 },
      { id:'pr1', kind:'look', img:'cell5', x:40, y:24, w:2 }, { id:'pr2', kind:'look', img:'cell5', x:45, y:24, w:2 }, { id:'pr3', kind:'look', img:'cell5', x:40, y:9, w:2 },
      { id:'seal5', kind:'look', img:'seal5', x:45, y:10 }, { id:'dy2', kind:'look', img:'diary', x:3, y:15 }, { id:'altar5f', kind:'look', img:'relief5', x:21, y:20, w:1 },
      { id:'il6', kind:'illu', x:12, y:13, w:2, h:2, veil:[2,7,10,11] },
      { id:'xt1', kind:'chest', x:17, y:36, item:'hipotion', n:4 }, { id:'xt2', kind:'chest', x:48, y:35, gold:1400, lock:1 }, { id:'xt3', kind:'chest', x:10, y:10, item:'megaether', n:3 }, { id:'xt4', kind:'chest', x:48, y:17, item:'phoenix', n:2 }, { id:'xt5', kind:'chest', x:35, y:13, item:'ration', n:2 }, { id:'xt6', kind:'chest', x:3, y:24, item:'ether', n:5 },
      { id:'tt1', kind:'trap', x:14, y:30 }, { id:'tt2', kind:'trap', x:35, y:31 }, { id:'tt3', kind:'trap', x:43, y:20 }, { id:'tt4', kind:'trap', x:24, y:18 },
      { id:'sa', kind:'foe', x:28, y:33, axis:'x', team:['warden','judge'] }, { id:'sb', kind:'foe', x:44, y:31, axis:'x', team:['judge','judge'] }, { id:'sc', kind:'foe', x:25, y:14, axis:'x', team:['armor','judge'] }, { id:'sd', kind:'foe', x:44, y:14, axis:'x', team:['warden','armor'] }, { id:'se', kind:'foe', x:7, y:15, axis:'x', team:['armor','armor'] });
    return m;
  },
  spire() {
    const m = newMap('spire', '逆星高塔', 58, 48, 163); m.ch5 = 1; m.grav = 1; m.music = 'spire'; m.bg = 'bg_tower'; m.theme = 'spire'; m.wx = 'reverse'; m.tint = 'rgba(12,10,62,.3)'; m.glow = '150,180,255';
    // 十一座懸空平台，以浮石橋相連
    m.open(22, 38, 35, 45); m.open(28, 44, 29, 46, 1);               // A 入口
    m.open(4, 36, 15, 45); m.open(42, 36, 49, 45); m.open(50, 41, 51, 42); m.open(52, 39, 55, 44);                   // B 西下、C 東下
    m.open(4, 24, 15, 31); m.open(9, 22, 10, 23); m.open(22, 22, 35, 31); m.open(42, 22, 53, 31); // D 西中、E 中央、F 東中
    m.open(4, 6, 15, 17); m.open(42, 13, 53, 17); m.open(44, 6, 51, 10); m.open(46, 11, 49, 12);                     // G 西上、H 東上
    m.open(22, 8, 35, 16); m.open(28, 2, 29, 8, 1);                  // I 塔心、出口
    m.open(26, 24, 31, 29, 3); m.open(26, 10, 31, 14, 3);
    for (const [x, y] of [[22,38],[35,38],[22,45],[35,45],[4,36],[15,45],[42,45],[49,36],[4,24],[53,22],[4,6],[15,6],[44,6],[51,6],[22,8],[35,8]]) m.prop('pillar5', x, y, 1, 1);
    for (const [x, y] of [[24,22],[33,22],[24,8],[33,8]]) m.prop('banner5', x, y, 1, 1); m.prop('statue5', 9, 6, 2, 1); m.prop('statue5', 47, 6, 2, 1); m.prop('shelf', 45, 22, 3, 1); m.prop('desk3', 49, 24, 2, 1); m.prop('tank', 6, 24, 1, 1); m.prop('tank', 13, 24, 1, 1);
    [[28,42],[10,40],[48,40],[10,26],[28,26],[48,26],[10,12],[48,12],[28,12]].forEach(([x, y]) => m.lights.push([x * T + 8, y * T, 92]));
    const B = (id, g, x, y, w, h) => m.ents.push({ id, kind:'gbr', g, x, y, w, h }), W = (id, x, y) => m.ents.push({ id, kind:'look', img:'gsw', x, y });
    B('ga1', 0, 16, 41, 6, 2); B('ga2', 1, 36, 41, 6, 2); B('gb1', 1, 9, 32, 2, 4); B('gc1', 0, 47, 32, 2, 4); B('gd1', 0, 16, 26, 6, 2); B('gf1', 1, 36, 26, 6, 2); B('gd2', 1, 9, 18, 2, 4); B('gf2', 0, 47, 18, 2, 4); B('gg1', 0, 16, 12, 6, 2); B('gh1', 1, 36, 13, 6, 2);
    W('gs1', 32, 40); W('gs3', 44, 38); W('gs4', 6, 28); W('gs5', 50, 28); W('gs6', 13, 9); W('gs7', 44, 15); W('gs8', 32, 28);
    m.exits.push({ x:28, y:46, w:2, h:1, to:'fort', tx:24, ty:5, dir:0 }, { x:28, y:2, w:2, h:1, to:'apex', tx:19, ty:31, dir:3 });
    m.ents.push({ id:'fire', kind:'fire', x:25, y:41 }, { id:'fire2', kind:'fire', x:25, y:14 }, { id:'dt5', kind:'door', x:28, y:6, w:2, stone:1 },
      { id:'cd1', kind:'look', img:'conduit', x:28, y:25, w:2 }, { id:'cd2', kind:'look', img:'conduit', x:9, y:38, w:2 }, { id:'cd3', kind:'look', img:'conduit', x:9, y:9, w:2 }, { id:'cd4', kind:'look', img:'conduit', x:47, y:9, w:2 },
      { id:'fl5', kind:'flow', x:9, y:22, w:2, h:2, pipe:'vt5' }, { id:'vt5', kind:'look', img:'vent5', x:13, y:30 }, { id:'kr2', kind:'crack', x:46, y:11, w:4, h:2 }, { id:'il7', kind:'illu', x:50, y:41, w:2, h:2, veil:[52,37,5,9] },
      { id:'dy3', kind:'look', img:'diary', x:52, y:25 }, { id:'pup5', kind:'look', img:'pup', x:54, y:42 },
      { id:'xp1', kind:'chest', x:5, y:43, item:'megaether', n:3 }, { id:'xp2', kind:'chest', x:43, y:43, item:'hipotion', n:5 }, { id:'xp3', kind:'chest', x:5, y:30, gold:1500, lock:1 }, { id:'xp4', kind:'chest', x:43, y:30, item:'phoenix', n:3 }, { id:'xp5', kind:'chest', x:5, y:15, item:'ration', n:3 }, { id:'xp6', kind:'chest', x:52, y:15, gold:1800, lock:1 },
      { id:'elite5', kind:'foe', x:23, y:29, axis:'n', team:['colossus5'], elite:1 },
      { id:'ta', kind:'foe', x:12, y:43, axis:'x', team:['gargoyle','gargoyle'] }, { id:'tb', kind:'foe', x:46, y:40, axis:'y', team:['armor','gargoyle'] }, { id:'tc', kind:'foe', x:9, y:27, axis:'x', team:['armor','judge','armor'] }, { id:'td', kind:'foe', x:47, y:28, axis:'x', team:['gargoyle','judge','gargoyle'] }, { id:'te', kind:'foe', x:9, y:13, axis:'x', team:['armor','gargoyle'] }, { id:'tf', kind:'foe', x:47, y:16, axis:'x', team:['warden','judge','warden'] });
    return m;
  },
  apex() {
    const m = newMap('apex', '塔頂祭壇', 40, 36, 167); m.ch5 = 1; m.music = 'apex'; m.bg = 'bg_altar5'; m.theme = 'spire'; m.wx = 'storm5'; m.tint = 'rgba(20,8,54,.26)'; m.glow = '255,90,90';
    m.open(18, 24, 21, 33, 1); m.open(14, 27, 25, 31); m.open(18, 24, 21, 31, 1); m.open(6, 5, 33, 24); m.open(14, 8, 25, 19, 3); m.open(18, 19, 21, 33, 1);
    for (const [x, y] of [[8,7],[31,7],[8,13],[31,13],[8,20],[31,20]]) m.prop('pillar5', x, y, 1, 1); for (const x of [12, 27]) m.prop('banner5', x, 6, 1, 1);
    [[20,10],[8,14],[31,14],[20,28]].forEach(([x, y]) => m.lights.push([x * T, y * T, 96]));
    m.exits.push({ x:18, y:33, w:4, h:1, to:'spire', tx:28, ty:4, dir:0 });
    m.ents.push({ id:'fire', kind:'fire', x:16, y:29 }, { id:'altar5', kind:'look', img:'altar5', x:19, y:7, w:2 }, { id:'boss5', kind:'boss', x:20, y:12, img:'victor', flag:'boss5' }, { id:'xq1', kind:'chest', x:24, y:29, item:'phoenix', n:3 });
    return m;
  }
});
Object.assign(THEME, {
  ridge:{ 0:['snow', '#c8d4ee', '#dfe8f8', '#a9b8dc'], 1:['cob', '#8088a8', '#949cba', '#646c8e'], 3:['slab', '#8088a8', '#949cba', '#646c8e'], wall:['#46527e', '#5a6694', '#2c3560', '#141a3a'] },
  fort: { 0:['slab', '#424c74', '#4d5882', '#2c3458'], 1:['rug', '#6a1c30', '#7e2a3e', '#c8ccdc'], 3:['slab', '#525e8a', '#5e6a96', '#363f68'], wall:['#4a5686', '#5c689a', '#2c3460', '#0c1026'] },
  spire:{ 0:['slab', '#3e4672', '#4a5380', '#272d52'], 1:['rug', '#5e1a34', '#722742', '#c8ccdc'], 3:['star5', '#54609a', '#6470aa', '#363e6e'], wall:['#3e4672', '#525c8e', '#1e2344', '#080a1e'] }
});
// ----- 第 5 章物件：簡易版備用，讀到 pic/o5_*.png 後換成精緻版 -----
const PROP5 = ['pillar5','banner5','statue5','tent5','ballista5','fortgate','fortgateOpen'], MISC5 = ['winch','crack5','cell5','cell5Open','seal5','seal5Off','relief5','conduit','conduitOff','gsw','gswOn','vent5','vent5Ice','altar5','door5','rock5'];
function useArt5() { for (const k of PROP5) if (IMG['o5_' + k]) IMG[k] = IMG['o5_' + k]; for (const k of MISC5) if (IMG['o5_' + k]) MISC[k] = IMG['o5_' + k]; }
function drawProps5() {
  const art = (w, h, fn) => { const c = mk(w + 2, h + 2), g = c.getContext('2d'); fn((x, y, a, b, col) => { g.fillStyle = col; g.fillRect(x + 1, y + 1, a, b); }, g); return outline(c); };
  const blk = (w, h, a, b) => art(w, h, R => { R(0, 0, w, h, a); R(0, 0, w, 2, b); R(0, 0, 2, h, b); });
  for (const [k, w, h] of [['pillar5',20,62],['banner5',16,44],['statue5',28,48],['tent5',52,42],['ballista5',34,26],['fortgate',228,150],['fortgateOpen',228,150]]) IMG[k] = blk(w, h, '#525e8a', '#8c98c0');
  for (const [k, w, h] of [['winch',26,28],['crack5',34,34],['cell5',34,36],['cell5Open',34,36],['seal5',22,30],['seal5Off',22,30],['relief5',18,28],['conduit',34,52],['conduitOff',34,52],['gsw',18,30],['gswOn',18,30],['vent5',24,18],['vent5Ice',24,18],['altar5',48,40],['door5',34,32],['rock5',16,12]]) MISC[k] = blk(w, h, '#5a4a7a', '#a898d0');
  MISC.diary = art(13, 12, R => { R(0, 1, 13, 10, '#7a2434'); R(1, 2, 5, 8, '#f0e6cc'); R(7, 2, 5, 8, '#e0d4b4'); for (let i = 0; i < 3; i++) { R(2, 3 + i * 2, 3, 1, '#8a7a88'); R(8, 3 + i * 2, 3, 1, '#8a7a88'); } });
  MISC.pup = art(18, 15, R => { R(3, 6, 10, 6, '#c8ccdc'); R(3, 6, 10, 2, '#eef0fa'); R(10, 2, 7, 7, '#dfe3f0'); R(10, 0, 2, 4, '#7a7f98'); R(15, 0, 2, 4, '#7a7f98'); R(15, 6, 3, 2, '#fff'); R(17, 6, 1, 1, '#241722'); R(13, 4, 1, 2, '#241722'); R(4, 11, 2, 4, '#a8adc4'); R(10, 11, 2, 4, '#a8adc4'); R(0, 3, 3, 5, '#dfe3f0'); R(10, 9, 5, 1, '#a02a3a'); });
}

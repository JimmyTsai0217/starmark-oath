'use strict';
// ===== 高解析美術：圖檔為邏輯尺寸的 3 倍，載入後把 width/height 改報邏輯尺寸，其餘程式照舊使用 =====
const HD_HERO = ['ryan', 'garren', 'liya', 'silas', 'sophia', 'alice'], HD_MON = ['wolf', 'golem', 'treant', 'boss', 'knight', 'colossus', 'rat', 'slime', 'thug', 'drone', 'knight2', 'sludge', 'ix', 'toad', 'wisp', 'doctor', 'vessel', 'zealot', 'marshking', 'marg', 'beetle', 'ghost', 'imp', 'spider', 'sentry', 'worm', 'aurox', 'warden', 'judge', 'gargoyle', 'armor', 'colossus5', 'victor', 'husk', 'hound6', 'shade', 'prism', 'chainward', 'victor6', 'astra'];
const HD_BG = ['village', 'forest', 'altar', 'port', 'sewer', 'ship', 'marsh', 'abbey', 'lab', 'mine', 'forge', 'hall', 'fort', 'keep', 'tower', 'altar5', 'capital', 'abyss', 'core'];
const HD_PROPS = ['tree1', 'tree2', 'house1', 'house4', 'house5', 'well1', 'arch1', 'rune1', 'rune3', 'rune4', 'rockC1', 'log1', 'bush1', 'cry1', 'thorn1', 'firering', 'chest1', 'chest1o', 'sign1', 'flower1'];
// 幻影牆：[圖左上角的格子 x, y]
const HD_IL = { il1:[35, 2], il2:[37, 28], il3:[38, 25], il4:[13, 14], il5:[16, 1], il6:[1, 6], il7:[49, 36] };
const O2_PROP = ['crates', 'barrel', 'pipe', 'stall', 'stallB', 'table', 'grave', 'statue', 'bed', 'shelf', 'pew', 'desk3', 'tank'];
const O2_MISC = ['door', 'lock', 'cage', 'cageOpen', 'lamp', 'lampOn', 'stairs', 'desk', 'trap', 'pod', 'podOpen', 'vent', 'ventIce', 'candle', 'candleOn', 'plaque', 'book', 'page', 'whistle', 'valve', 'valveOff', 'altar3', 'plate', 'plateOn', 'tag', 'bp', 'diary', 'pup', 'letter6', 'crystal'];
const HD_FX = ['fx_lava', 'fx_lavac', 'fx_star', 'fx_starc', 'fx_pipe', 'fx_sbr'], HD_SCENE = ['houseC', 'houseD', 'shipimg', 'abbeyimg', 'deadtree', 'dwarfhouse', 'mural1', 'mural2', 'mural3', 'end_rain', 'end_guard', 'end_harbor', 'end_village', 'p_martha', 'p_balin', 'p_king'];
const HD_GROUND = ['village', 'forest1', 'forest2', 'port', 'sewer', 'market', 'ship', 'marsh', 'abbey', 'cloister', 'lab', 'mine', 'hold', 'forge', 'hall', 'ridge', 'fort', 'spire', 'apex', 'capital', 'throne', 'abyss', 'edge', 'core'].map(k => 'gr_' + k);
const HD_ASSETS = [...HD_PROPS, ...HD_GROUND, ...Object.keys(HD_IL).map(k => 'il_' + k), ...HD_FX, ...[...O2_PROP, ...O2_MISC].map(k => 'o2_' + k), 'm_knight', 'hand', ...HD_HERO.map(h => `b_${h}_dead`)];
const HD = new Set([...HD_PROPS, ...HD_MON, ...HD_MON.map(k => 'm_' + k), 'title', 'hammerarm', 'furnacearm', ...HD_BG.map(k => 'bg_' + k), ...HD_HERO.flatMap(h => ['', '_atk', '_low', '_dead'].map(s => `b_${h}${s}`)), ...HD_HERO.flatMap(h => ['', '_smile', '_shock', '_angry'].map(s => `p_${h}${s}`)), 'p_elder', 'p_smith', 'p_captain', 'p_marg', 'p_victor', ...HD_SCENE]);
const setSize = (i, w, h) => { Object.defineProperty(i, 'width', { value:w }); Object.defineProperty(i, 'height', { value:h }); i.hd = true; return i; };
const hdWrap = (n, i) => HD.has(n) || /^o[2456]_/.test(n) ? setSize(i, i.naturalWidth / 3, i.naturalHeight / 3) : i;
// 人偶：每張 4 格步伐 × 4 方向，單格 156×138；腳底中心在 (78,135)
function drawWalker(g, id, d, f, x, y) {
  const s = IMG['w_' + id]; if (!s) return g.drawImage(walker(id)[d][f], Math.round(x - 13), Math.round(y - 32));
  g.drawImage(s, f * 156, d * 138, 156, 138, Math.round(x) - 26, Math.round(y) - 44, 52, 46);
}
// 第 2～6 章的道具與機關：o2_* 取代程式畫的備用圖（o4／o5／o6 由 useArt4～6 接手）
function useHD() {
  for (const k of O2_PROP) if (IMG['o2_' + k]) IMG[k] = IMG['o2_' + k]; for (const k of O2_MISC) if (IMG['o2_' + k]) MISC[k] = IMG['o2_' + k];
  if (IMG.tree2) IMG.tree = IMG.tree2; if (IMG.chest1) { MISC.chest = IMG.chest1; MISC.chestOpen = IMG.chest1o; } if (IMG.sign1) MISC.sign = IMG.sign1;
}
// 流動的地面（岩漿、星塵）：以可接續的貼圖橫向捲動；沒讀到圖時回傳 false，改用原本的畫法
function drawFlow(g, img, x, y, w, h, off) {
  const s = IMG[img]; if (!s || !s.naturalWidth) return false; const W = s.naturalWidth / 1.5, H = s.naturalHeight / 1.5; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.imageSmoothingEnabled = true;
  for (let i = x + off % W - W; i < x + w; i += W) for (let j = y; j < y + h; j += H) g.drawImage(s, i, j, W, H); const q = g.createLinearGradient(0, y, 0, y + 6); q.addColorStop(0, 'rgba(10,6,14,.6)'); q.addColorStop(1, 'rgba(10,6,14,0)'); g.fillStyle = q; g.fillRect(x, y, w, 6); g.restore(); return true;
}

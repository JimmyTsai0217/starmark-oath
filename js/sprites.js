'use strict';
// ===== 程式繪製的小物件（行走圖在 walkers.js） =====
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function outline(c, col = '#241722') {
  const g = c.getContext('2d'), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h), a = d.data, o = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!a[(y * w + x) * 4 + 3]) for (const [i, j] of [[1,0],[-1,0],[0,1],[0,-1]]) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < w && Y < h && a[(Y * w + X) * 4 + 3]) { o.push([x, y]); break; } }
  g.fillStyle = col; o.forEach(([x, y]) => g.fillRect(x, y, 1, 1)); return c;
}
// 地圖上的敵人：把戰鬥圖縮小
const tintCache = new Map();
function tint(img, col) { let m = tintCache.get(img); if (!m) tintCache.set(img, m = {}); if (m[col]) return m[col]; const c = mk(img.hd ? img.naturalWidth || img.width * 3 : img.width, img.hd ? img.naturalHeight || img.height * 3 : img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return m[col] = img.hd ? setSize(c, img.width, img.height) : c; }
function px(rows, pal) { const c = mk(rows[0].length, rows.length), g = c.getContext('2d'); rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } })); return c; }
const MISC = {
  chest:px(['.bbbbbbbbbbbb.','bwwwwwwwwwwwwb','bwllllyyllllwb','bwllllyyllllwb','bbbbbbyybbbbbb','bwwwwwyywwwwwb','bwllllllllllwb','bwllllllllllwb','bwllllllllllwb','bbbbbbbbbbbbbb'], { b:'#2c1a14', w:'#a5713c', l:'#7d4f2a', y:'#f0c75a' }),
  chestOpen:px(['.bbbbbbbbbbbb.','bwwwwwwwwwwwwb','bddddddddddddb','bddddddddddddb','bbbbbbyybbbbbb','bwwwwwyywwwwwb','bwllllllllllwb','bwllllllllllwb','bwllllllllllwb','bbbbbbbbbbbbbb'], { b:'#2c1a14', w:'#a5713c', l:'#7d4f2a', y:'#f0c75a', d:'#1a1016' }),
  sign:px(['bbbbbbbbbbbb','bwwwwwwwwwwb','bwddwdddwdwb','bwwwwwwwwwwb','bwdddwddwwwb','bbbbbbbbbbbb','....bwwb....','....bwwb....','....bwwb....','....bwwb....'], { b:'#2c1a14', w:'#a5713c', d:'#5a3820' })
};
MISC.flower = px(['..w.w...','.wbwbw..','..wyw...','.wbwbw..','..wgw...','...g....','.g.g.g..','..ggg...'], { w:'#ffffff', b:'#a8c8ff', y:'#ffe27a', g:'#5a9a78' });
(() => { // 荊棘藤蔓 16×16
  const c = mk(26, 28), g = c.getContext('2d'); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 6; i++) { const x0 = 3 + r() * 18, amp = 3 + r() * 5, ph = r() * 6, top = 2 + r() * 9; for (let y = 26; y > top; y -= .5) { const x = Math.max(1, Math.min(23, x0 + Math.sin(ph + y * .28) * amp)); g.fillStyle = ['#5e4630', '#7a5c3a', '#4c5a34'][i % 3]; g.fillRect(x | 0, y | 0, 2, 1); if (y % 1 === 0 && r() < .16) { g.fillStyle = '#b89a6a'; g.fillRect((x | 0) + (r() < .5 ? -1 : 2), y | 0, 1, 1); } } }
  MISC.vine = outline(c);
  const k = mk(26, 34), q = k.getContext('2d'); [[8,2,9,30,'#7fd6ff'],[2,14,7,18,'#5aa8e8'],[17,11,7,21,'#a8e8ff']].forEach(([x, y, w, h, col]) => { for (let j = 0; j < h; j++) { const m = Math.min(1, (j + 1) / 7) * w; q.fillStyle = col; q.fillRect(Math.round(x + (w - m) / 2), y + j, Math.round(m), 1); q.fillStyle = 'rgba(255,255,255,.55)'; q.fillRect(Math.round(x + (w - m) / 2) + 1, y + j, 1, 1); q.fillStyle = 'rgba(70,50,150,.4)'; q.fillRect(Math.round(x + (w + m) / 2) - 2, y + j, 2, 1); } });
  MISC.crystal = outline(k);
})();
function drawFire(g, x, y, t, lit = true) { // 星火篝火，(x,y) 為底部中心
  const R = IMG.firering; if (R) spr(R, x, y + 3); else { g.fillStyle = '#4b4850'; for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; g.fillRect(Math.round(x - 9 + i * 2.7), Math.round(y - 3 + Math.sin(a) * 3), 4, 3); }
  g.fillStyle = '#5c3a22'; g.fillRect(x - 6, y - 4, 12, 3); } if (!lit) return; const P = 2 / 3;
  const cols = ['#d8421e', '#ff8a2c', '#ffd35a', '#fff3c0'];
  cols.forEach((c, k) => { g.fillStyle = c; const w = 14 - k * 3.4, h = 19 - k * 4.4; for (let j = 0; j < h; j += P) { const ww = Math.max(P, Math.round(w * (1 - j / h) * (.8 + .2 * Math.sin(t * 9 + j + k)) / P) * P); g.fillRect(Math.round((x - ww / 2 + Math.sin(t * 7 + j * .5) * j * .09) / P) * P, y - 4 - j, ww, P + .02); } });
}

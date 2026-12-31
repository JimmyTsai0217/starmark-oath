'use strict';
// ===== 地圖人物：24×32 像素、四方向 × 4 幀，程式繪製 =====
// style：short 短髮 / slick 後梳 / hood 兜帽 / scarf 頭巾 / helm 頭盔
const WALK = {
  ryan:   { style:'short', hair:'#4e2f22', skin:'#efbd95', top:'#8a5a34', arm:'#c9ccd4', glove:'#5e3a24', leg:'#46536e', boot:'#6a4228', cape:'#9c2636', neck:'#b8323f', strap:'#54301c', pad:'#aab2c0', sword:1 },
  garren: { style:'slick', hair:'#6b3d22', skin:'#f0c29a', top:'#a4acb9', arm:'#a4acb9', glove:'#7f8794', leg:'#8a92a0', boot:'#5e3a24', beard:'#7d4626', strap:'#7a4a28', pad:'#c5ccd8', shield:1, wide:1 },
  liya:   { style:'hood', hair:'#c48a58', skin:'#f6cba8', top:'#35798a', arm:'#35798a', glove:'#f6cba8', leg:'#2f6b7b', boot:'#4c3226', hood:'#2b6474', trim:'#9ccfd8', robe:1, staff:1, clasp:'#f2c84c' },
  elder:  { style:'hood', hair:'#cfcac0', skin:'#dca883', top:'#4a5a48', arm:'#3a4868', glove:'#dca883', leg:'#4a5a48', boot:'#4a3222', hood:'#2f3c5c', beard:'#d8d4ca', robe:1, cane:1 },
  smith:  { style:'scarf', hair:'#8a3b26', skin:'#e0a47c', top:'#8a5c3c', arm:'#33466e', glove:'#6a4630', leg:'#4a4452', boot:'#3f2c20', hood:'#33466e', apron:'#7a5236', wide:1 },
  shop:   { style:'scarf', hair:'#6a4028', skin:'#f0bd96', top:'#a24a3a', arm:'#a24a3a', glove:'#f0bd96', leg:'#8a3c30', boot:'#4a3222', hood:'#e0d4bc', apron:'#ddd0b4', robe:1 },
  inn:    { style:'slick', hair:'#8d8074', skin:'#e0a982', top:'#5c7a58', arm:'#e4dcc8', glove:'#e0a982', leg:'#5a4a3c', boot:'#3f2c20', beard:'#9a8c7e', apron:'#d8cdb2', wide:1 },
  man:    { style:'hood', hair:'#6b6058', skin:'#dba681', top:'#6e5444', arm:'#6e5444', glove:'#b8bcc8', leg:'#54443a', boot:'#3f2c20', hood:'#5a6472', trim:'#7c8694' },
  woman:  { style:'scarf', hair:'#5a3a2a', skin:'#eebb94', top:'#6a5a8a', arm:'#6a5a8a', glove:'#eebb94', leg:'#5a4c78', boot:'#4a3222', hood:'#a88ab0', apron:'#c8bcc8', robe:1 },
  child:  { style:'short', hair:'#94602f', skin:'#f4c59e', top:'#4f8260', arm:'#4f8260', glove:'#f4c59e', leg:'#5a4a40', boot:'#3f2c20', neck:'#d9a04a', small:1 },
  captain:{ style:'short', hair:'#1e1a26', skin:'#dcab88', top:'#3a3f52', arm:'#50566a', glove:'#2c303e', leg:'#30343f', boot:'#22242c', cape:'#23232e', neck:'#6e6a74', pad:'#6a7086', strap:'#8a2a30', wide:1, sword:1 },
  knight: { style:'helm', hair:'#7a8296', skin:'#15131c', top:'#8f8a94', arm:'#6a7186', glove:'#4a5062', leg:'#525a70', boot:'#363c4e', pad:'#8a92a8', strap:'#8a2a30', wide:1, sword:1 }
};
function mix(a, b, k) { const p = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); }
// 暗部偏藍、亮部偏暖，接近參考圖的上色方式
const dk = (c, k = .38) => mix(c, '#1c1838', k), lt = (c, k = .3) => mix(c, '#fff2dc', k);
function walkFrame(p, dir, f) { // dir: 0下 1左 2右 3上
  const c = mk(26, 34), g = c.getContext('2d'), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x + 1, y + 1, w, h); };
  const side = dir === 1 || dir === 2, back = dir === 3, step = f === 1 ? 1 : f === 3 ? -1 : 0, b = f % 2 ? 1 : 0, o = (p.small ? 5 : 0) + b;
  if (dir === 1) { g.translate(26, 0); g.scale(-1, 1); }
  const W = p.wide ? 14 : 12, X = 12 - W / 2, H = p.style === 'hood' || p.style === 'scarf' ? p.hood : p.hair, sk = p.skin, sd = dk(sk, .22);
  // 披風（後層）
  if (p.cape && !back) { if (side) { const sw = step ? 1 : 0; R(5 - sw, 16 + o, 6, 11, dk(p.cape, .25)); R(4 - sw, 19 + o, 2, 9, p.cape); R(4 - sw * 2, 26 + o, 3, 2, dk(p.cape)); } else { R(X - 2, 17 + o, 2, 10, p.cape); R(X + W, 17 + o, 2, 10, dk(p.cape, .3)); R(X - 2 + (step > 0 ? -1 : 0), 26, 2, 2, dk(p.cape)); R(X + W + (step < 0 ? 1 : 0), 26, 2, 2, dk(p.cape)); } }
  if (p.shield && !back) { if (side) { R(4, 14 + o, 4, 13, '#8d96a6'); R(5, 15 + o, 2, 11, '#6b4226'); } else { R(X - 3, 13 + o, 4, 12, '#8d96a6'); R(X - 2, 15 + o, 2, 9, '#6b4226'); R(X - 3, 13 + o, 1, 12, '#c5ccd8'); } }
  const sc = p.staff || p.scepter, o1 = p.scepter ? '#b46cf0' : '#7fe4ff', o2 = p.scepter ? '#f0dcff' : '#d8fbff', rod = p.scepter ? '#aab2c8' : '#7a5232';
  if (p.style === 'pony' && !back) { if (side) { R(3 - (step ? 1 : 0), 7 + o, 3, 11, H0(p)); R(2 - (step ? 1 : 0), 13 + o, 3, 8, dk(p.hair, .18)); R(4, 5 + o, 3, 4, p.hair); } else { R(17, 5 + o, 4, 5, p.hair); R(19, 8 + o, 3, 11, dk(p.hair, .14)); R(20, 17 + o, 2, 4, dk(p.hair, .3)); } }
  if (sc && !side) { const sx = back ? 3 : 20; R(sx, 9 + o, 1, 22 - o, rod); R(sx - 1, 4 + o, 3, 5, o1); R(sx, 3 + o, 1, 7, o2); if (p.scepter) { R(sx - 2, 6 + o, 5, 1, o2); R(sx - 1, 27, 3, 3, o1); } }
  // 腿
  if (p.robe) { const y = 23 + o; R(X, y, W, 7 - o, p.leg); R(X, y, 2, 7 - o, dk(p.leg)); R(X + W - 2, y, 2, 7 - o, dk(p.leg, .25)); R(X + 4, y, 1, 7 - o, lt(p.leg, .15)); R(X, 29, W, 1, p.trim || lt(p.leg, .25)); if (side) { R(10 + step * 2, 30, 4, 1, p.boot); R(10 - step * 2, 30, 4, 1, dk(p.boot)); } else { R(X + 2, 30 - (step < 0 ? 0 : step ? 0 : 0), 3, step < 0 ? 0 : 1, p.boot); R(X + W - 5, 30, 3, step > 0 ? 0 : 1, p.boot); } }
  else if (side) { for (const [s, k] of [[-step, .35], [step, 0]]) { const x = 10 + s * 3; R(x, 24, 4, 4, dk(p.leg, k + .05)); R(x, 27 - (s > 0 ? 0 : s ? 1 : 0), 4, 4, dk(p.boot, k)); R(x + 3, 29 - (s < 0 ? 1 : 0), 2, 2 , dk(p.boot, k)); } }
  else { const l = step > 0 ? 2 : 0, r = step < 0 ? 2 : 0; R(X + 1, 24, 4, 4 - l, p.leg); R(X + 1, 27 - l, 4, 4, p.boot); R(X + 1, 27 - l, 4, 1, lt(p.boot)); R(X + W - 5, 24, 4, 4 - r, dk(p.leg, .15)); R(X + W - 5, 27 - r, 4, 4, dk(p.boot, .15)); R(X + W - 5, 27 - r, 4, 1, lt(p.boot, .15)); }
  // 身體
  const ty = 15 + o, th = 10 - (b ? 1 : 0);
  if (side) { R(8, ty, 8, th, p.top); R(8, ty, 2, th, dk(p.top)); R(14, ty + 1, 1, th - 2, lt(p.top)); if (p.apron) R(12, ty + 3, 4, th - 1, p.apron); }
  else { R(X + 1, ty, W - 2, th, p.top); R(X + 1, ty, 2, th, lt(p.top, .18)); R(X + W - 4, ty, 3, th, dk(p.top, .3)); if (p.apron && !back) { R(X + 3, ty + 3, W - 6, th - 1, p.apron); R(X + W - 5, ty + 3, 2, th - 1, dk(p.apron, .2)); } if (p.strap && !back) for (let i = 0; i < W - 4; i++) R(X + 2 + i, ty + 1 + Math.floor(i * .75), 1, 2, p.strap); if (p.robe && !back) R(12, ty + 2, 1, th - 2, dk(p.top)); }
  const by = 23 + o; R(side ? 8 : X + 1, by, side ? 8 : W - 2, 2, '#4a2a1a'); if (!back) R(side ? 14 : 11, by, 2, 2, '#e8bd55');
  // 手臂
  const arm = (x, sw, k) => { R(x, ty + 1, 3, 6 + sw, dk(p.arm, k)); R(x, ty + 6 + sw, 3, 2, dk(p.glove, k)); if (p.pad) { R(x - (k ? 0 : 1), ty, 4, 3, dk(p.pad, k)); R(x, ty, 2, 1, lt(p.pad)); } };
  if (side) { arm(10 + step * 2, 0, .05); if (sc) { R(17, 8 + o, 1, 23 - o, rod); R(16, 3 + o, 3, 5, o1); R(17, 2 + o, 1, 7, o2); R(14, ty + 5, 4, 2, p.arm); } if (p.sword) { R(7, by + 1, 2, 2, '#e8bd55'); R(5, by + 2, 2, 2, '#c8d0e0'); R(3, by + 4, 2, 2, '#c8d0e0'); } }
  else { arm(X - 1, step > 0 ? 1 : 0, 0); arm(X + W - 2, step < 0 ? 1 : 0, .22); if (p.sword && !back) { R(X - 1, by + 1, 2, 1, '#e8bd55'); R(X - 2, by + 2, 1, 4, '#c8d0e0'); } if (p.cane) R(X + W, ty + 6, 1, 10, '#7a5232'); }
  if (back && p.cape) { R(X, ty, W, 13 - o * .5, p.cape); R(X + 2, ty + 2, 1, 10, dk(p.cape)); R(X + 6 + step, ty + 3, 1, 9, dk(p.cape, .25)); R(X + W - 3, ty + 1, 2, 11, dk(p.cape)); R(X + 4, ty + 1, 1, 8, lt(p.cape, .15)); }
  if (back && p.shield) { R(6, ty - 1, 12, 13, '#8d96a6'); R(7, ty, 10, 11, '#7a4c2c'); R(11, ty, 1, 11, '#54301c'); R(9, ty + 4, 6, 3, '#aeb6c4'); }
  // 頭：14×13
  const hx = 5, hy = 2 + o, hw = 14;
  R(hx + 1, hy, hw - 2, 13, H); R(hx, hy + 2, hw, 9, H); R(hx + 3, hy, 6, 2, lt(H, .22)); R(hx + hw - 2, hy + 3, 2, 8, dk(H, .3)); R(hx + 1, hy + 11, hw - 2, 2, dk(H, .3));
  if (back) { for (let i = 0; i < 3; i++) R(hx + 3 + i * 4, hy + 4 + i % 2, 1, 6, dk(H, .25)); if (p.style === 'scarf') R(hx + 4, hy + 9, 6, 2, dk(H, .45)); if (p.style === 'slick') R(10, hy + 10, 4, 4, dk(H, .2)); if (p.style === 'pony') { R(9, hy + 2, 6, 3, '#38488a'); R(9, hy + 5, 6, 10, lt(H, .2)); R(10, hy + 14, 4, 6, H); R(13, hy + 6, 2, 11, dk(H, .22)); R(11, hy + 19, 2, 3, dk(H, .2)); } }
  else if (p.style === 'helm') { R(hx + (side ? 6 : 2), hy + 5, side ? 8 : 10, 3, sk); if (side) R(hx + 10, hy + 6, 2, 1, '#ff6a50'); else { R(hx + 4, hy + 6, 2, 1, '#ff6a50'); R(hx + 8, hy + 6, 2, 1, '#ff6a50'); R(hx + 6, hy + 3, 2, 9, H); } R(hx + (side ? 7 : 3), hy + 10, side ? 5 : 8, 1, dk(H, .6)); R(hx + (side ? 5 : 6), hy - 2, 2, 4, '#9c2636'); }
  else {
    const fx = side ? hx + 6 : hx + 2, fw = side ? 7 : 10, fy = hy + 4; if (p.trim) { R(fx - 1, fy - 1, fw + (side ? 1 : 2), 9, p.trim); }
    R(fx, fy, fw, 8, sk); R(fx, fy + 7, fw, 1, sd); if (!side) R(fx + fw - 1, fy + 1, 1, 6, sd); // 臉
    // 瀏海
    if (side) { R(fx, fy, fw, 2, p.hair); R(fx, fy, 2, 4, p.hair); if (p.style === 'short') { R(fx + 2, fy + 2, 2, 1, p.hair); R(hx + 12, hy + 1, 2, 3, p.hair); } }
    else if (p.style === 'slick') { R(fx, fy, fw, 1, p.hair); R(fx, fy, 1, 4, p.hair); R(fx + fw - 1, fy, 1, 4, p.hair); }
    else { R(fx, fy, fw, 2, p.hair); R(fx, fy, 2, 4, p.hair); R(fx + 3, fy + 1, 2, 2, p.hair); R(fx + 7, fy + 1, 1, 2, p.hair); R(fx + fw - 1, fy, 1, 4, p.hair); R(fx + 2, fy, 2, 1, lt(p.hair)); }
    const ey = fy + 3, eye = (x, w) => { R(x, ey, w, 3, '#2a2036'); R(x + (w > 1 && !side ? 0 : 0), ey + 1, 1, 1, '#6fa0cc'); R(x + w - 1, ey, 1, 1, '#ffffff'); };
    if (side) eye(fx + fw - 3, 2); else { eye(fx + 2, 2); eye(fx + 6, 2); R(fx + 1, ey + 3, 1, 1, '#ec9f86'); R(fx + 8, ey + 3, 1, 1, '#e2917c'); }
    if (p.beard) { R(fx + (side ? 2 : 0), fy + 6, fw - (side ? 2 : 0), 4, p.beard); R(fx + (side ? 3 : 1), fy + 10, fw - (side ? 4 : 2), 1, dk(p.beard)); R(side ? fx + 4 : fx + 3, fy + 6, side ? 3 : 4, 1, dk(p.beard)); } else if (!side) R(fx + 4, fy + 6, 2, 1, dk(sk, .45)); else R(fx + fw - 2, fy + 6, 2, 1, dk(sk, .45));
    if (p.style === 'short') { R(hx - 1, hy + 4, 1, 4, p.hair); R(hx + 2, hy - 1, 3, 1, p.hair); R(hx + 8, hy - 1, 2, 1, p.hair); if (!side) R(hx + hw, hy + 3, 1, 4, dk(p.hair)); }
  }
  if (p.style === 'hood') { R(hx + 4, hy - 1, 5, 1, H); if (!side && !back) { R(hx, hy + 11, 3, 3, dk(H, .15)); R(hx + hw - 3, hy + 11, 3, 3, dk(H, .35)); } }
  if (p.neck) { R(back ? X + 1 : side ? 8 : 7, ty - 1, back ? W - 2 : side ? 8 : 10, 3, p.neck); R(side ? 8 : 7, ty + 1, side ? 8 : 10, 1, dk(p.neck)); if (!back && !side) R(8, ty - 1, 4, 1, lt(p.neck)); }
  if (p.clasp && !back) R(side ? 14 : 11, ty, 2, 2, p.clasp);
  g.setTransform(1, 0, 0, 1, 0, 0); return outline(c, '#1f1628');
}
const H0 = p => p.hair, walkers = {};
function walker(id) { return walkers[id] = walkers[id] || [0, 1, 2, 3].map(d => [0, 1, 2, 3].map(f => walkFrame(WALK[id], d, f))); }

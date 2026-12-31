'use strict';
// ===== 畫布、輸入、選單與對話框 =====
const VW = 480, VH = 270, SCALE = 3;
const cv = document.getElementById('game'), G2 = cv.getContext('2d'); cv.width = VW * SCALE; cv.height = VH * SCALE;
const FONT = '"Microsoft JhengHei","Noto Sans TC","PingFang TC",sans-serif';
const IMG = {}; const held = new Set(); const ui = []; let regions = []; let mouse = { x:-1, y:-1 };
let clock = 0; const waits = []; let fadeV = 0, fadeT = 0, fadeSpd = 2, fadeDone = null; let toastQ = [];
const wait = ms => new Promise(r => waits.push([clock + ms / 1000, r]));
const fade = (v, sec = .4) => new Promise(r => { fadeT = v; fadeSpd = 1 / sec; fadeDone = r; });
const toast = s => toastQ.push({ s, t:2.4 });
function txt(s, x, y, o = {}) {
  const g = G2, z = o.size || 10; g.font = `${o.bold === false ? 500 : 700} ${z}px ${FONT}`; g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic';
  if (o.shadow !== false) { g.fillStyle = o.sc || 'rgba(8,8,24,.9)'; g.fillText(s, x + .7, y + .7); }
  if (o.stroke) { g.lineWidth = 2.4; g.lineJoin = 'round'; g.strokeStyle = o.stroke; g.strokeText(s, x, y); }
  g.fillStyle = o.col || '#fff'; g.fillText(s, x, y);
}
function wrap(s, w, z = 10) { G2.font = `700 ${z}px ${FONT}`; const out = []; for (const p of s.split('\n')) { let l = ''; for (const c of p) { if (G2.measureText(l + c).width > w && !'，。！？」、：…'.includes(c)) { out.push(l); l = c; } else l += c; } out.push(l); } return out; }
function box(x, y, w, h, style) { // 深藍漸層底 + 金色雕花外框；style='paper' 為羊皮紙
  const g = G2, P = style === 'paper', R = (X, Y, W, H, c) => { g.fillStyle = c; g.fillRect(X, Y, W, H); }, q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, P ? '#e6d2a6' : 'rgba(30,50,86,.96)'); q.addColorStop(1, P ? '#cfb482' : 'rgba(14,24,50,.96)'); R(x, y, w, h, q);
  if (P) { g.fillStyle = 'rgba(120,84,40,.16)'; for (let i = 0; i < 9; i++) g.fillRect(x + (i * 53) % w * .9, y + (i * 37) % h * .9, 22, 3); }
  const D = P ? '#4a2e18' : '#1a1410', a = P ? '#8a5c30' : '#8f6c3a', b = P ? '#c89a58' : '#d6b06a', u = 2 / 3, F = (d, t, c) => { R(x + d, y + d, w - d * 2, t, c); R(x + d, y + h - d - t, w - d * 2, t, c); R(x + d, y + d, t, h - d * 2, c); R(x + w - d - t, y + d, t, h - d * 2, c); };
  F(0, u * 4, D); F(u, u * 2, a); F(u, u, b); if (h > 26) F(u * 5, u / 2, P ? 'rgba(110,70,34,.5)' : 'rgba(120,150,200,.35)');
  const k = h > 26 ? 8 : 5; for (const [fx, fy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const X = fx > 0 ? x : x + w, Y = fy > 0 ? y : y + h, C = (p, r, s, t, c) => R(fx > 0 ? X + p : X - p - s, fy > 0 ? Y + r : Y - r - t, s, t, c); // 四角雕花
    C(-u, -u, k + u, 4, D); C(-u, -u, 4, k + u, D); C(0, 0, k - u, u * 4, b); C(0, 0, u * 4, k - u, b); C(u, u, k - u * 3, u * 2, a); C(u, u, u * 2, k - u * 3, a); C(u, u, u * 2, u * 2, '#fff0c0'); if (k > 5) { C(4, 4, u * 3, u * 3, D); C(4, 4, u * 2, u * 2, b); } }
}
function bar(x, y, w, h, r, col, bg = '#10101e') { G2.fillStyle = bg; G2.fillRect(x - .7, y - .7, w + 1.4, h + 1.4); G2.fillStyle = col; G2.fillRect(x, y, w * Math.max(0, Math.min(1, r)), h); G2.fillStyle = 'rgba(255,255,255,.3)'; G2.fillRect(x, y, w * Math.max(0, Math.min(1, r)), h / 3); }
function spr(img, x, y, o = {}) { // 以底部中心為錨點
  if (!img) return; const g = G2, s = o.s || 1, w = img.width * s, h = img.height * s * (o.sy || 1); g.save(); g.globalAlpha *= o.a ?? 1; g.translate(x, y); if (o.flip) g.scale(-1, 1); if (o.rot) g.rotate(o.rot); if (img.hd) g.imageSmoothingEnabled = true; g.drawImage(img, o.ax === undefined ? -w / 2 : -o.ax * s, -h, w, h); g.restore();
}
function push(o) { ui.push(o); return o; } function pop(o) { const i = ui.indexOf(o); if (i >= 0) ui.splice(i, 1); }
function hit(x, y, w, h, fn, hover) { regions.push({ x, y, w, h, fn, hover }); }

function listMenu(o) { // {x,y,w,items:[{label,right,off,desc,col}],title,rows,sel,noCancel,style,onDraw}
  return new Promise(res => {
    const rh = 14, rows = Math.min(o.rows || 9, o.items.length); let sel = Math.min(o.sel || 0, o.items.length - 1), top = 0; const P = o.style === 'paper';
    const done = v => { pop(m); res(v); };
    const pick = () => { if (!o.items[sel] || o.items[sel].off) return AU.sfx('no'); AU.sfx('ok'); done(sel); };
    const m = push({ kind:'list', o, get sel() { return sel; },
      draw() {
        const h = rows * rh + 11 + (o.title ? 14 : 0), y0 = o.y < 0 ? VH + o.y - h : o.y; box(o.x, y0, o.w, h, o.style); let y = y0 + 6;
        if (o.title) { txt(o.title, o.x + 9, y + 9, { col:P ? '#7a2a1e' : '#f0d490', shadow:!P }); y += 14; }
        if (sel < top) top = sel; if (sel >= top + rows) top = sel - rows + 1;
        for (let i = top; i < Math.min(top + rows, o.items.length); i++) { const it = o.items[i], yy = y + (i - top) * rh;
          if (i === sel) { G2.fillStyle = P ? 'rgba(120,60,30,.25)' : 'rgba(217,189,122,.22)'; G2.fillRect(o.x + 4, yy, o.w - 8, rh - 1); if (IMG.hand) G2.drawImage(IMG.hand, o.x + 3 + Math.sin(clock * 6) * .7, yy + 3.2, 12, 7.2); else txt('▶', o.x + 6, yy + 10, { size:7, col:P ? '#7a2a1e' : '#f0d490', shadow:!P }); }
          const col = it.off ? (P ? '#9a8560' : '#7f86a8') : it.col || (P ? '#40260f' : '#fff'); txt(it.label, o.x + 16, yy + 10.5, { col, shadow:!P }); if (it.right) txt(it.right, o.x + o.w - 9, yy + 10.5, { col:it.rcol || col, align:'right', shadow:!P, size:9 });
          hit(o.x, yy, o.w, rh, () => { sel = i; pick(); }, () => { sel = i; }); }
        const d = o.items[sel] && o.items[sel].desc; if (d && !o.noDesc) { box(o.dx ?? 8, o.dy ?? 6, o.dw || 300, 19); txt(d, (o.dx ?? 8) + 9, (o.dy ?? 6) + 13, { size:9, bold:false }); }
        if (o.onDraw) o.onDraw(sel);
      },
      key(k) { const n = o.items.length; if (k === 'up' || k === 'down') { sel = (sel + (k === 'up' ? n - 1 : 1)) % n; AU.sfx('move'); } else if (k === 'ok') pick(); else if (k === 'no' && !o.noCancel) { AU.sfx('move'); done(-1); } else if ((k === 'left' || k === 'right') && o.onSide) o.onSide(sel, k === 'left' ? -1 : 1); }
    });
  });
}
const FACE = { 萊恩:'p_ryan', 蓋倫:'p_garren', 莉亞:'p_liya', 村長:'p_elder', 鐵匠:'p_smith', 聖堂隊長:'p_captain' };
function say(who, text) {
  return new Promise(res => {
    let ex = ''; if (who.includes(':')) [who, ex] = who.split(':'); const f = IMG[FACE[who] + (ex ? '_' + ex : '')] || IMG[FACE[who]], lines = wrap(text, f ? 330 : 430, 11), full = lines.join('\n').length; let n = 0, page = 0, tk = 0; const per = 3;
    const m = push({ kind:'say', who, text,
      update(dt) { const cap = lines.slice(page, page + per).join('\n').length, o = n | 0; n = Math.min(cap, n + dt * 42); if ((n | 0) !== o && ++tk % 3 === 0) AU.sfx('talk'); },
      draw() {
        const y = 192; box(8, y, VW - 16, 70); let x = 24;
        if (f) { box(12, y - 34, 100, 100); G2.drawImage(f, 14, y - 32, 96, 96); x = 122; }
        if (who) { G2.font = `700 11px ${FONT}`; const w = G2.measureText(who).width + 20; box(x - 6, y - 11, w, 18); txt(who, x + 4, y + 2, { size:11, col:'#f0d490' }); }
        let c = n | 0; lines.slice(page, page + per).forEach((l, i) => { txt(l.slice(0, Math.max(0, c)), x, y + 24 + i * 16, { size:11, bold:false }); c -= l.length + 1; });
        if (n >= lines.slice(page, page + per).join('\n').length) txt('▼', VW - 26, y + 62 + Math.sin(clock * 6), { size:8, col:'#f0d490' });
        hit(0, 0, VW, VH, () => m.key('ok'));
      },
      key(k) { if (k !== 'ok' && k !== 'no') return; const cap = lines.slice(page, page + per).join('\n').length; if (n < cap) { n = cap; return; } if (page + per < lines.length) { page += per; n = 0; return; } AU.sfx('move'); pop(m); res(); }
    });
  });
}
async function talk(...ls) { for (const [w, t] of ls) await say(w, t); }
async function ask(who, text, opts) { // 對話後選項
  if (text) await say(who, text); const w = Math.max(...opts.map(o => o.length)) * 10 + 34; return listMenu({ x:VW - w - 10, y:-84, w, items:opts.map(l => ({ label:l })) });
}
// ----- 輸入 -----
const KEYS = { ArrowUp:'up', ArrowDown:'down', ArrowLeft:'left', ArrowRight:'right', KeyW:'up', KeyS:'down', KeyA:'left', KeyD:'right', Enter:'ok', KeyZ:'ok', Space:'ok', KeyX:'no', Escape:'no', Backspace:'no' };
function press(k) { AU.init(); const t = ui[ui.length - 1]; if (t) t.key && t.key(k); else if (scene && scene.key) scene.key(k); }
let scene = null;
addEventListener('keydown', e => { const k = KEYS[e.code]; if (!k) return; e.preventDefault(); if (e.repeat && (k === 'ok' || k === 'no')) return; held.add(k); press(k); });
addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) held.delete(k); }); addEventListener('blur', () => held.clear());
const toV = e => { const r = cv.getBoundingClientRect(); return { x:(e.clientX - r.left) / r.width * VW, y:(e.clientY - r.top) / r.height * VH }; };
const inR = (q, p) => p.x >= q.x && p.x < q.x + q.w && p.y >= q.y && p.y < q.y + q.h;
cv.addEventListener('mousemove', e => { mouse = toV(e); const q = regions.filter(q => inR(q, mouse)).pop(); if (q && q.hover) q.hover(); });
cv.addEventListener('mousedown', e => { AU.init(); if (e.button === 2) return press('no'); const p = toV(e), q = regions.filter(q => inR(q, p)).pop(); if (q) q.fn(); });
cv.addEventListener('contextmenu', e => e.preventDefault());

'use strict';
// ===== 主程式：探索、選單、存檔、劇情 =====
let S = null, field = null; const SAVE = 'starmark_save', CFG = 'starmark_cfg';
const ASSETS = ['title','bg_forest','bg_village','bg_altar','b_ryan','b_garren','b_liya','p_ryan','p_garren','p_liya','p_elder','p_smith','p_captain','knight','wolf','golem','treant','boss',
  'm_wolf','m_golem','m_treant','m_boss','f_knight','f_wolf','f_golem','f_treant','f_boss','colossus','m_colossus','f_colossus', ...HD_ASSETS].concat(...['ryan','garren','liya'].map(h => [`b_${h}_atk`, `b_${h}_low`, `p_${h}_smile`, `p_${h}_shock`, `p_${h}_angry`]));
const newState = () => ({ party:[newHero('ryan'), newHero('garren')], gold:80, items:{ potion:4, ether:1, herb:1, ration:1 }, weapons:[], flags:{}, dead:{}, known:{}, lp:0, bond:{ garren:3, liya:0 }, pos:{ map:'village', x:2 * T + 8, y:16 * T + 8, dir:2 }, time:0 });
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
const activeParty = () => S.party.filter(h => !h.off); // 出戰上限 4 人，其餘待機
const saveGame = () => { S.pos = { map:field.m.id, x:field.x, y:field.y, dir:field.dir }; return store.set(SAVE, S); };
const F = k => !!S.flags[k];
const migrate = s => { s.lp = s.lp || 0; s.bond = s.bond || { garren:5, liya:s.flags.liya ? 3 : 0 }; if (s.flags.liya) s.flags.lit_village_fire = 1; return s; }; // 相容舊存檔
function addBond(id, n) { if (!S.party.some(h => h.id === id)) return; const o = bondLvOf(S.bond[id]); S.bond[id] += n; const l = bondLvOf(S.bond[id]); if (l > o) { AU.sfx('buff'); toast(`與${HEROES[id].name}的羈絆升至 Lv.${l}！` + (l === 2 ? (id === 'silas' ? '　解鎖被動「識破」' : `　解鎖連攜「${Object.values(COMBOS).find(c => c.who.includes(id)).name}」`) : l === 3 ? '　解鎖羈絆被動' : '')); } else toast(`與${HEROES[id].name}的羈絆加深了`); }
const DIRV = [[0,1],[-1,0],[1,0],[0,-1]];

class Field {
  constructor(p) { this.load(p.map, p.x, p.y, p.dir); }
  load(id, x, y, dir) { this.m = buildMap(id, S.flags); this.night = !!(S.night && this.m.daynight); for (const e of this.m.ents) if (e.when && (e.when === 'night') !== this.night) { e.gone = true; this.m.block(e.x, e.y, 1, 1, 0); } this.x = x; this.y = y; this.dir = dir; this.step = 0; this.trail = []; this.busy = false; this.grace = 1.2; this.nameT = 2.6; this.burn = []; this.moving = false; this.m.ents = this.m.ents.filter(e => !(e.kind === 'foe' && S.dead[e.id])); AU.play(this.m.music); this.cam(); }
  cam(dt = 0) { const f = this.focus || this, fx = f.px ?? f.x, fy = f.py ?? f.y; if (this.vx === undefined || !dt) { this.vx = fx; this.vy = fy; } const k = this.pan ? Math.min(1, dt * 3) : 1; this.vx += (fx - this.vx) * k; this.vy += (fy - this.vy) * k;
    this.cx = Math.round(Math.max(0, Math.min(this.m.w * T - VW, this.vx - VW / 2))); this.cy = Math.round(Math.max(0, Math.min(this.m.h * T - VH, this.vy - 8 - VH / 2))); }
  free(x, y) { for (const [a, b] of [[-5,-5],[4,-5],[-5,0],[4,0]]) if (this.m.at(Math.floor((x + a) / T), Math.floor((y + b) / T))) return false; return true; }
  update(dt) {
    this.t = (this.t || 0) + dt; S.time += dt; this.nameT -= dt; this.grace -= dt; this.burn = this.burn.filter(b => (b.t -= dt) > 0);
    const on = !this.busy && !ui.length; this.moving = false;
    if (on) { let dx = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0), dy = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0);
      if (dx || dy) { this.dir = dx && !(dy && (this.dir === 0 || this.dir === 3)) ? (dx < 0 ? 1 : 2) : dy < 0 ? 3 : dy > 0 ? 0 : this.dir; const v = 88 * dt * (dx && dy ? .72 : 1), ox = this.x, oy = this.y;
        if (dx && this.free(this.x + dx * v, this.y)) this.x += dx * v; if (dy && this.free(this.x, this.y + dy * v)) this.y += dy * v;
        if (this.x !== ox || this.y !== oy) { this.moving = true; this.step += dt * 8; this.trail.unshift([this.x, this.y, this.dir]); if (this.trail.length > 72) this.trail.pop(); } }
      this.cam(); this.foes(dt); this.triggers();
    } else this.cam(dt);
    this.bars = Math.max(0, Math.min(1, (this.bars || 0) + (this.cine ? dt : -dt) * 3)); if (this.emo && (this.emo.t -= dt) <= 0) this.emo = null; for (const e of this.m.ents) if (e.elite) e.t += dt;
  }
  foes(dt) {
    for (const e of this.m.ents) if (e.kind === 'foe' && !e.gone) { e.t += dt; const dx = this.x - e.px, dy = this.y - e.py, d = Math.hypot(dx, dy); if (e.face === undefined) e.face = e.axis === 'x' ? 2 : 0;
      const fv = DIRV[e.face], see = !e.elite && d < 78 && this.grace < 0 && (fv[0] * dx + fv[1] * dy > d * .3); if (see && !e.chase) { e.chase = 2.4; AU.sfx('move'); } if (e.chase > 0) e.chase -= dt;
      let vx, vy, sp; if (e.chase > 0) { vx = dx / (d || 1); vy = dy / (d || 1); sp = 58; e.face = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : dy < 0 ? 3 : 0; }
      else { const off = e.axis === 'x' ? e.px - e.hx : e.py - e.hy; if (off > 28) e.face = e.axis === 'x' ? 1 : 3; else if (off < -28) e.face = e.axis === 'x' ? 2 : 0; [vx, vy] = DIRV[e.face]; sp = 24; } if (e.elite) sp = 0;
      const nx = e.px + vx * sp * dt, ny = e.py + vy * sp * dt; let mv = false; if (this.free(nx, e.py)) { e.px = nx; mv = vx !== 0; } if (this.free(e.px, ny)) { e.py = ny; mv = mv || vy !== 0; } if (!mv && !(e.chase > 0)) e.face = [3,2,1,0][e.face];
      if (d < 15 && this.grace < 0) { const pv = DIRV[this.dir], ev = DIRV[e.face], behindFoe = ev[0] * dx + ev[1] * dy < -d * .5, behindMe = pv[0] * dx + pv[1] * dy > d * .5; this.encounter(e, behindFoe ? 1 : behindMe ? -1 : 0); return; } }
  }
  async encounter(e, adv) { this.busy = true; if (e.elite) { if (e.id === 'elite2' && !F('elite2Seen')) { S.flags.elite2Seen = 1; await talk(['莉亞:angry', '這麼多廢液聚在一起，都快有自己的意志了。用冰和雷，別讓牠黏住。'], ['賽拉斯', '先說好，沾到靴子的清潔費另計。']); } if (e.id === 'elite' && !F('eliteSeen')) { S.flags.eliteSeen = 1; await talk(['莉亞:shock', '這尺寸……是霜晶魔互相吞噬長成的巨像！'], ['蓋倫', '沒把握就先撤。準備好了再來也不丟人。']); } if (await ask('', e.id === 'elite6' ? '初代鎖衛盤坐在星橋前，全身的鎖鏈隨著心跳發光。要挑戰嗎？' : e.id === 'elite5' ? '塔心的地板上，墜星巨像蜷著身子沉睡，胸口的星核一明一滅。要挑戰嗎？' : e.id === 'elite4' ? '吞脈熔蟲盤踞在岩漿池邊，甲殼縫裡透出紅光。要挑戰嗎？' : e.id === 'elite3' ? '沼王半沉在泥裡，鼾聲震得水面發抖。要挑戰嗎？' : e.id === 'elite2' ? '廢液巨獸在水池中緩緩蠕動。要挑戰嗎？' : '巨大的霜晶巨像正在沉睡。要挑戰嗎？', ['挑戰', '先離開']) !== 0) { this.x += this.x > e.px ? 14 : -14; this.y -= 16; if (!this.free(this.x, this.y)) { this.x = e.px; this.y = e.py - 34; } this.busy = false; this.grace = 1.5; return; } adv = 0; }
    const r = await battle(e.team, { adv, noFlee:e.elite, bg:this.m.bg }); if (r === 'win') { if (e.elite) S.flags[e.id] = 1; else S.dead[e.id] = 1; this.m.ents = this.m.ents.filter(x => x !== e); } if (field === this) { this.grace = 2.2; this.busy = false; } }
  triggers() {
    const tx = Math.floor(this.x / T), ty = Math.floor((this.y - 2) / T);
    for (const x of this.m.exits) if (tx >= x.x && tx < x.x + (x.w || 1) && ty >= x.y && ty < x.y + x.h) {
      if (x.to === 'sewer' && this.m.id === 'port' && !S.night && !F('silas')) { this.y = 21 * T + 10; return run(() => talk(['蓋倫', '鐵蓋從下面鎖住了。看來白天不做生意。'], ['萊恩', '晚上再來吧。旅店應該可以休息。'])); }
      if (x.to === 'forest1' && !F('liya')) { this.x -= 10; return run(() => talk(['蓋倫', F('elder') ? '先別急著走，廣場那邊的事還沒了結。' : '等等，殿下。那座林子我們誰也不熟，先找村長問清楚吧。'])); }
      return run(async () => { await fade(1); this.load(x.to, x.tx * T + 8, x.ty * T + 8, x.dir); await fade(0); await STORY.enter(x.to); await CH2.enter(x.to); await CH3.enter(x.to); await CH4.enter(x.to); await CH5.enter(x.to); await CH6.enter(x.to); }); }
    const st3 = CH3.step(this, tx, ty) || CH4.step(this, tx, ty) || CH5.step(this, tx, ty) || CH6.step(this, tx, ty); if (st3) return run(st3);
    const tr = this.m.ents.find(e => e.kind === 'trap' && !e.gone && e.x === tx && e.y === ty); if (tr) return run(() => trapHit(tr));
    if (this.m.id === 'ship' && !F('boss2') && ty <= 10 && tx >= 33) return run(CH2.boss);
    if (this.m.id === 'forest2' && !F('boss') && tx >= 14 && tx <= 27 && ty >= 9 && ty <= 14) run(STORY.boss);
  }
  key(k) { if (this.busy) return; if (k === 'no') return run(mainMenu); if (k !== 'ok') return; const [dx, dy] = DIRV[this.dir], px = this.x + dx * 15, py = this.y - 3 + dy * 13;
    let best = null, bd = 17; for (const e of this.m.ents) { if (e.gone || e.kind === 'foe' || e.kind === 'boss' || e.kind === 'stairs' || e.kind === 'mist' || e.kind === 'plate' || e.kind === 'gbr' || e.kind === 'sbr' || (e.kind === 'trap' && !hasSilas())) continue; const w = (e.w || (e.h ? 2 : 1)) * T, h = (e.h || 1) * T, qx = Math.max(e.x * T, Math.min(e.x * T + w, px)), qy = Math.max(e.y * T, Math.min(e.y * T + h, py)), d = Math.hypot(px - qx, py - qy); if (d < bd) { bd = d; best = e; } }
    if (best) { if (best.kind === 'npc') best.dir = [3,2,1,0][this.dir]; run(() => interact(best)); } }
  draw() { // 重力反轉時整個畫面翻轉半圈
    if (!this.roll) return this.draw0(); const g = G2, p = this.roll, a = (p < .5 ? p : p - 1) * Math.PI, z = 1 + Math.sin(p * Math.PI) * .9; g.save(); g.translate(VW / 2, VH / 2); g.rotate(a); g.scale(z, z); g.translate(-VW / 2, -VH / 2); this.draw0(); g.restore();
  }
  draw0() {
    if (this.quake > 0) this.quake -= .016; const g = G2, m = this.m, q0 = this.quake > 0 ? Math.round((Math.random() - .5) * 5) : 0, cx = this.cx + q0, cy = Math.max(0, Math.min(m.h * T - VH, this.cy + q0 + (m.sway ? Math.round(Math.sin(this.t * .9) * 1.4) : 0))), L = [], gr = IMG['gr_' + m.id]; if (gr) { g.imageSmoothingEnabled = true; g.drawImage(gr, cx * 1.5, cy * 1.5, VW * 1.5, VH * 1.5, 0, 0, VW, VH); g.imageSmoothingEnabled = false; } else g.drawImage(m.ground, cx, cy, VW, VH, 0, 0, VW, VH); if (m.theme) weather2(g, m, this.t, cx, cy, this.night); if (m.ch4) weather4(g, m, this.t, cx, cy); if (m.ch5) weather5(g, m, this.t, cx, cy); if (m.ch6) weather6(g, m, this.t, cx, cy);
    const vis = (x, y, r = 80) => x > cx - r && x < cx + VW + r && y > cy - 10 && y < cy + VH + 110;
    for (const p of m.props) if (vis(p.x, p.y, 130)) L.push([p.y, () => { const im = IMG[p.img]; if (!im) return; const o = { flip:p.flip, s:p.s }; if (/^(tree|rune)\d/.test(p.img) && Math.abs(p.x - this.x) < 20 && p.y > this.y && p.y - this.y < 62) o.a = .5; if (m.theme && (im.height > 90 || p.img === 'deadtree') && Math.abs(p.x - this.x) < im.width / 2 + 4 && p.y > this.y && p.y - this.y < im.height) o.a = .45; g.fillStyle = 'rgba(40,48,90,.3)'; g.beginPath(); g.ellipse(p.x - cx, p.y - cy - 2, im.width * .36 * (p.s || 1), 5 * (p.s || 1), 0, 0, 7); g.fill(); spr(im, p.x - cx, p.y - cy + 2, o); }]);
    const who = (id, x, y, d, f) => { g.fillStyle = 'rgba(40,48,90,.35)'; g.beginPath(); g.ellipse(x - cx, y - cy, 8, 3, 0, 0, 7); g.fill(); drawWalker(g, id, d, f, x - cx, y - cy); };
    for (const e of m.ents) { if (e.gone || e.hidden || (e.kind !== 'illu' && !vis(e.px, e.py))) continue; const X = Math.round(e.px - cx), Y = Math.round(e.py - cy);
      L.push([e.kind === 'mist' || e.kind === 'illu' ? e.py + 400 : ['trap', 'stairs', 'plate', 'flow', 'gbr', 'sbr'].includes(e.kind) ? 0 : e.py, () => {
        if (m.ch6 && ['look', 'door', 'crack', 'sbr'].includes(e.kind)) drawEnt6(g, e, X, Y, cx, cy, this.t); else if (m.ch5 && ['stone', 'plate', 'flow', 'look', 'illu', 'door', 'crack', 'gbr'].includes(e.kind)) drawEnt5(g, e, X, Y, cx, cy, this.t); else if (['stone', 'plate', 'flow'].includes(e.kind) || e.stone || (m.ch4 && ['look', 'illu'].includes(e.kind))) drawEnt4(g, e, X, Y, cx, cy, this.t); else if (['look', 'illu', 'mist'].includes(e.kind)) drawEnt3(g, e, X, Y, cx, cy, this.t); else if (['door', 'cage', 'lamp', 'stairs', 'desk', 'trap'].includes(e.kind)) drawEnt2(g, e, X, Y, cx, cy, this.t); else if (e.kind === 'npc' || e.kind === 'actor') { who(e.who, e.px, e.py, e.dir, e.walk ? (this.t * 7 | 0) % 4 : 0); if (e.chain) chain5(g, X, Y, this.t); } else if (e.kind === 'fire') drawFire(g, X, Y + 2, this.t); else if (e.kind === 'sign') spr(IMG.sign1 && !m.theme ? IMG.sign1 : MISC.sign, X, Y); else if (e.kind === 'chest') spr(m.theme ? (e.opened ? MISC.chestOpen : MISC.chest) : IMG[e.opened ? 'chest1o' : 'chest1'], X, Y + 1);
        else if (e.kind === 'flower') { spr(IMG.flower1, X, Y); if (Math.sin(this.t * 3 + e.x) > .6) { g.fillStyle = '#fff'; g.fillRect(X + 3, Y - 10, 1, 3); g.fillRect(X + 2, Y - 9, 3, 1); } } else if (e.kind === 'water') { for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(230,246,255,.6)'; g.fillRect(e.x * T - cx + 3 + (i * 11) % 24, e.y * T - cy + ((i * 13 + this.t * 14) % 32), 5, 1); } } else if (e.kind === 'vine') for (let j = 0; j < e.h; j++) spr(IMG.thorn1, (e.x + 1) * T - cx, (e.y + j + 1) * T - cy + 4, { s:.86, flip:j % 2 });
        else { const im = IMG['m_' + (e.kind === 'boss' ? e.img || 'boss' : e.team[e.team.length - 1])]; g.fillStyle = 'rgba(40,48,90,.35)'; g.beginPath(); g.ellipse(X, Y, im ? im.width * .4 : 10, 3, 0, 0, 7); g.fill(); spr(im, X, Y - Math.abs(Math.sin(e.t * 6)) * 1.6, { flip:e.face === 1 }); if (e.chase > 1.7) txt('！', X, Y - (im ? Math.max(30, im.height + 4) : 30), { size:14, align:'center', col:'#ff7060', stroke:'#241722' }); } }]); }
    [...activeParty().slice(1), ...(F('lantern') && !hasSophia() ? [{ id:'sophia' }] : [])].forEach((h, i) => { const p = this.trail[(i + 1) * 16]; if (p && !this.solo && !m.solo) L.push([p[1] - .1, () => who(h.id, p[0], p[1], p[2], this.moving ? (this.step + i) % 4 | 0 : 0)]); });
    L.push([this.y, () => who('ryan', this.x, this.y, this.dir, this.moving ? this.step % 4 | 0 : 0)]);
    for (const e of m.ents) if (e.kind === 'water' && e.gone) L.push([-1, () => { const X = e.x * T - cx - 4, Y = e.y * T - cy; for (let y = -2; y < 35; y++) { const a = Math.round(Math.sin(y * .9) * 1.6 + Math.sin(y * 2.3) * 1.3), b = Math.round(Math.sin(y * 1.1 + 2) * 1.6 + Math.sin(y * 2.7) * 1.3), cut = y < 0 || y > 32 ? 9 : y < 2 || y > 30 ? 4 : 0; g.fillStyle = y > 31 ? '#6f9fce' : '#a9d3ee'; g.fillRect(X + 1 + a + cut, Y + y, 38 + b - a - cut * 2, 1); if (y > 0 && y < 31) { g.fillStyle = '#c9ebfb'; g.fillRect(X + 4 + a, Y + y, 32 + b - a, 1); } }
      g.fillStyle = '#effaff'; [[8, 5, 9], [22, 8, 11], [6, 14, 6], [26, 19, 8], [10, 24, 12]].forEach(([x, y, w]) => { g.fillRect(X + x, Y + y, w, 1); g.fillRect(X + x + 2, Y + y + 1, w - 3, 1); }); g.fillStyle = '#7fb4da'; [[12, 11], [13, 12], [14, 12], [15, 13], [16, 14], [17, 14], [18, 15], [16, 15], [15, 16], [14, 17], [19, 15], [20, 16], [21, 16], [22, 17], [23, 18]].forEach(([x, y]) => g.fillRect(X + x, Y + y, 1, 1)); }]);
    L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
    if (this.emo) { const q = this.emo, X = q.who ? q.who.px - cx : this.x - cx, Y = (q.who ? q.who.py : this.y) - cy - 40 - Math.abs(Math.sin(q.t * 9)) * 3; g.fillStyle = '#241722'; g.fillRect(X - 9, Y - 13, 18, 16); g.fillStyle = '#fff'; g.fillRect(X - 8, Y - 12, 16, 14); g.fillRect(X - 1, Y + 2, 3, 3); txt(q.s, X, Y - 1, { size:11, align:'center', col:q.c || '#c03a3a', shadow:false }); }
    for (const b of this.burn) for (let i = 0; i < 4; i++) drawFire(g, b.x - cx + i % 2 * 16 + 8, b.y - cy + (i >> 1) * 18 + 14, this.t + i * 2);
    // 光線：整體偏冷，燈火處加亮
    g.fillStyle = m.grav && F('grav') ? 'rgba(56,8,58,.32)' : m.tint ? m.tint : m.daynight && !this.night ? 'rgba(255,170,80,.08)' : m.fog ? 'rgba(30,30,86,.3)' : this.night ? 'rgba(12,14,54,.58)' : 'rgba(58,44,104,.2)'; g.fillRect(0, 0, VW, VH); g.globalCompositeOperation = 'lighter';
    const lt = (x, y, r, c) => { x -= cx; y -= cy; if (x < -r || y < -r || x > VW + r || y > VH + r) return; const q = g.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, `rgba(${c},.38)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
    if (!m.daynight || this.night) m.lights.forEach(l => lt(l[0], l[1], l[2] + Math.sin(this.t * 3 + l[0]) * 2, m.glow ? m.glow : m.id === 'forest2' ? '80,170,255' : '255,160,60')); m.ents.forEach(e => { if (e.kind === 'lamp' && F(e.id) && this.night) lt(e.px, e.py - 28, 80, '255,180,80'); if (e.kind === 'look' && e.img === 'candle' && F(e.id)) lt(e.px, e.py - 26, 60, '255,190,90'); if (e.kind === 'fire') lt(e.px, e.py - 8, 70 + Math.sin(this.t * 11) * 3, '255,140,50'); }); this.burn.forEach(b => lt(b.x + 16, b.y + 14, 80, '255,140,50')); g.globalCompositeOperation = 'source-over';
    if (m.fog) for (let i = 0; i < 5; i++) { const x = ((i * 173 + this.t * (7 + i * 2) - cx * .4) % 760 + 760) % 760 - 140, y = 40 + i * 52 + Math.sin(this.t * .3 + i) * 12, q = g.createRadialGradient(0, 0, 0, 0, 0, 110); q.addColorStop(0, 'rgba(205,215,245,.2)'); q.addColorStop(1, 'rgba(205,215,245,0)'); g.save(); g.translate(x, y); g.scale(1.5, .4); g.fillStyle = q; g.fillRect(-110, -110, 220, 220); g.restore(); }
    if (m.theme) { weather2top(g, m, this.t, cx, cy, this.night); weather3(g, m, this.t, cx, cy); if (m.ch4) weather4top(g, m, this.t, cx, cy); if (m.ch5) weather5top(g, m, this.t, cx, cy); if (m.ch6) weather6top(g, m, this.t, cx, cy); } else snow(this.t, cx, cy, m.fog ? 45 : 90);
    if (!this.busy && !ui.length) { const o = objective(); if (o) { G2.font = `700 9px ${FONT}`; const w = g.measureText('目標：' + o).width + 18; g.fillStyle = 'rgba(20,26,58,.72)'; g.fillRect(6, 6, w, 16); g.fillStyle = '#d9bd7a'; g.fillRect(6, 6, 2, 16); txt('目標：' + o, 14, 17.5, { size:9 }); } txt('方向鍵 移動　Z 調查　X 選單', VW - 8, VH - 7, { size:8, align:'right', col:'#dfe4f8' }); }
    if (this.bars > 0) { g.fillStyle = '#05060f'; g.fillRect(0, 0, VW, 20 * this.bars); g.fillRect(0, VH - 20 * this.bars, VW, 20 * this.bars); }
    if (this.nameT > 0) { g.globalAlpha = Math.min(1, this.nameT); G2.font = `700 14px ${FONT}`; const w = g.measureText(m.name).width + 50; box(240 - w / 2, 48, w, 28, 'paper'); txt(m.name, 240, 67, { size:14, align:'center', col:'#4a2c14', shadow:false }); g.globalAlpha = 1; }
  }
}
function snow(t, cx, cy, n) { for (let i = 0; i < n; i++) { const z = 1 + i % 3, x = ((i * 97.3 + Math.sin(t * .8 + i) * 12 - t * 9 * z - cx * z * .4) % 500 + 500) % 500 - 10, y = ((i * 53.7 + t * 17 * z - cy * z * .4) % 290 + 290) % 290 - 10; G2.fillStyle = `rgba(255,255,255,${.35 + z * .17})`; G2.fillRect(Math.round(x), Math.round(y), z > 2 ? 2 : 1, z > 2 ? 2 : 1); } }
async function run(fn) { if (!field) return; const f = field; f.busy = true; try { await fn(); } finally { if (field === f) f.busy = false; } }
const objective = () => F('ch6') ? objective6() : F('ch5') ? objective5() : F('ch4') ? objective4() : F('ch3') ? objective3() : F('ch2') ? objective2() : !F('elder') ? '向灰燼村村長打聽「冰之女巫」' : !F('liya') ? '阻止聖堂騎士' : !F('v2') ? '往東進入迷霧松林，燒開枯藤' : !F('w1') && field.m.id === 'forest2' ? '讓莉亞凍結溪流，前往北方祭壇' : !F('boss') ? '尋找松林深處的魔女祭壇' : !F('clear') ? (F('collar') ? '調查祭壇石柱' : '調查祭壇石柱（或先把項圈交還給村裡的男孩）') : '';

// ===== 戰鬥進出（戰敗可重試）=====
async function battle(team, o) {
  const snap = JSON.stringify({ p:S.party, i:S.items, g:S.gold, k:S.known }), prev = scene, song = AU.cur; let r;
  while (true) {
    AU.sfx('enc'); AU.play(o.song ? o.song : o.noFlee && team.some(k => ENEMIES[k].boss) ? 'boss' : 'battle'); flashT = .5; await wait(450); await fade(1, .2); const bs = scene = new BattleScene(team, o); await fade(0, .3); r = await bs.run();
    if (r !== 'lose') break;
    AU.play(null); await fade(.75, .8); const c = await listMenu({ x:170, y:110, w:140, noCancel:true, title:'隊伍倒下了……', items:[{ label:'重新挑戰' }, { label:'回到標題' }] });
    if (c === 1) { await fade(1); toTitle(); return 'quit'; } const q = JSON.parse(snap); S.party = q.p; S.items = q.i; S.gold = q.g; S.known = q.k;
  }
  await fade(1, .3); scene = prev; AU.play(o.after || song); await fade(0, .3); return r;
}
let flashT = 0;

// ===== 互動 =====
const giveItem = (k, n) => { S.items[k] = (S.items[k] || 0) + n; AU.sfx('item'); toast(`獲得 ${ITEMS[k].name} ×${n}`); };
const healAll = () => S.party.forEach(h => { h.hp = Math.floor(h.mhp); h.mp = Math.floor(h.mmp); });
const flowers = () => ['fl1', 'fl2', 'fl3'].filter(F).length;
Field.prototype.emote = function (s, who, c) { this.emo = { s, who, c, t:1.1 }; AU.sfx('move'); };
async function interact(e) {
  if (e.kind === 'sign') return say('', e.text);
  if (field.m.ch6 && ['look', 'crack', 'door'].includes(e.kind)) return interact6(e);
  if (field.m.ch5 && (['stone', 'flow', 'look', 'illu', 'crack'].includes(e.kind) || CH5.doors.includes(e.id))) return interact5(e);
  if (['stone', 'flow'].includes(e.kind) || CH4.doors.includes(e.id) || (field.m.ch4 && ['look', 'illu'].includes(e.kind))) return interact4(e);
  if (['look', 'illu'].includes(e.kind) || CH3.doors.includes(e.id)) return interact3(e);
  if (['door', 'cage', 'lamp', 'desk', 'trap'].includes(e.kind)) return interact2(e);
  if (e.kind === 'chest') { if (e.opened) return; if (e.lock && !hasSilas()) return say('', '箱子上了一道精密的鎖。需要懂開鎖的人。'); if (e.lock) toast('賽拉斯撬開了鎖'); e.opened = true; S.flags[e.id] = 1; if (e.gold) { S.gold += e.gold; AU.sfx('item'); toast(`獲得 ${e.gold} 金幣`); } else giveItem(e.item, e.n); return; }
  if (e.kind === 'vine') { if (!S.party[2]) return say('', '粗壯的枯藤擋住了去路。'); const c = await ask('', '帶刺的枯藤堵死了通道，看起來十分乾燥。', ['讓莉亞用火球術', '離開']); if (c !== 0) return; AU.sfx('burn'); for (let j = 0; j < e.h; j++) field.burn.push({ x:e.x * T, y:(e.y + j) * T - 6, t:1.3 }); await wait(900); e.gone = true; S.flags[e.id] = 1; field.m.block(e.x, e.y, 2, e.h, 0); await wait(400); if (!F('burn1')) { S.flags.burn1 = 1; await talk(['萊恩:shock', '……妳平常都這樣開路？'], ['莉亞', '你們王城的人不是都用星紋石點壁爐嗎？原理一樣，只是我不用付錢。']); } return; }
  if (e.kind === 'water') { if (!S.party[2]) return; if (await ask('', '湍急的溪流擋住了去路，水面飄著寒氣。', ['讓莉亞凍結水面', '離開']) !== 0) return; field.emote('✦', null, '#4a90e0'); AU.sfx('冰'); await wait(600); AU.sfx('glass'); flashT = .12; e.gone = true; S.flags[e.id] = 1; field.m.block(e.x, e.y, 2, e.h, 0); await wait(500); return talk(['莉亞:smile', '好了。走快一點，我可不保證蓋倫的體重。'], ['蓋倫:shock', '老夫穿的是輕甲！'], ['萊恩:smile', '（從沒聽過會發出這種聲音的輕甲……）']); }
  if (e.kind === 'flower') { e.gone = true; S.flags[e.id] = 1; AU.sfx('item'); const n = flowers(); toast(`採到月霜花（${n}/3）`); if (n === 1 && !F('qFlower')) await talk(['莉亞', '月霜花？這能緩和紋蝕的疼痛。村裡那位老礦工一定用得上，多找幾朵吧。']); return; }
  if (e.kind === 'fire') return bonfire(e);
  if (e.kind === 'altar') return F('ch2') ? say('', '月牙形的刻痕靜靜映著雪光。') : F('boss') ? STORY.ending() : null;
  if (e.kind === 'npc') return NPC[e.id]();
}
const FIRES = { village_fire:'灰燼村', forest2_fire:'松林・溪流前', forest2_fire2:'松林・祭壇前', port_fire:'新月灣', sewer_fire:'地下水道', market_fire:'地下黑市', ship_fire:'黑潮號', marsh_fire:'霧鎖沼澤', abbey_fire:'修道院前庭', lab_fire:'地下實驗室', mine_fire:'沉沒礦坑', hold_fire:'鎚火庭', forge_fire:'星紋鍛造廠', hall_fire:'初代碑文廳', ridge_fire:'雪山補給營', fort_fire:'聖堂要塞', spire_fire:'逆星高塔・入口', spire_fire2:'逆星高塔・塔心', apex_fire:'塔頂祭壇前', capital_fire:'王城・聯軍營地', abyss_fire:'星核深淵・入口', abyss_fire2:'星核深淵・中央', edge_fire:'深淵之緣' };
async function bonfire(e) {
  S.flags['lit_' + field.m.id + '_' + e.id] = 1;
  while (true) { const here = field.m.id + '_' + e.id, dest = Object.keys(FIRES).filter(k => k !== here && F('lit_' + k)); const c0 = await listMenu({ x:160, y:88, w:160, title:'星火篝火', sel:0, items:[{ label:'記錄進度' }, { label:'紮營', right:`乾糧×${S.items.ration || 0}`, off:!(S.items.ration > 0) }, { label:'星火傳送', off:!dest.length }, { label:'離開' }] }); const c = [0, 1, 3, 2][c0];
    if (c === 3) { const i = await listMenu({ x:170, y:100, w:140, title:'傳送到哪裡？', items:dest.map(k => ({ label:FIRES[k] })) }); if (i < 0) continue; const [mp, id] = dest[i].split('_'), q = MAPS[mp]().ents.find(x => x.id === id); AU.sfx('burn'); await fade(1); field.load(mp, q.x * T + 8, (q.y + 1) * T + 12, 0); await fade(0); return; }
    if (c === 0) toast(saveGame() ? '進度已儲存' : '儲存失敗：瀏覽器不允許儲存'); else if (c === 1) { S.items.ration--; await camp(); return; } else return; }
}
async function camp(cut) {
  const old = AU.cur; await fade(1); healAll(); S.dead = {}; scene = campScene; AU.play('camp'); await fade(0, .8);
  if (cut) await cut(); else { const n = S.flags.campN = (S.flags.campN || 0) + 1, C = F('ch6') ? CAMP6 : F('ch5') ? CAMP5.filter(c => !c.need || F(c.need)) : F('ch4') ? CAMP4.filter(c => !c.need || F(c.need)) : hasSophia() ? CAMP3 : hasSilas() ? CAMP2 : CAMP, ck = F('ch6') ? 'campN6' : F('ch5') ? 'campN5' : F('ch4') ? 'campN4' : hasSophia() ? 'campN3' : 'campN2', c = C[(hasSilas() ? (S.flags[ck] = (S.flags[ck] || 0) + 1) - 1 : n - 1) % C.length]; await talk(...c.l); for (const k of c.b) addBond(k, 2); }
  S.flags.gifted = 0;
  await fade(1, .8); scene = field; field.m = buildMap(field.m.id, S.flags); field.grace = 2; AU.play(old); await fade(0); toast('全隊體力完全恢復');
}
const campScene = { t:0, update(dt) { this.t += dt; }, key() {}, draw() { const g = G2, th = field && field.m.theme, bg = IMG[th ? field.m.bg : 'bg_forest']; if (bg) g.drawImage(bg, 0, 0, VW, 270); g.fillStyle = 'rgba(8,10,40,.62)'; g.fillRect(0, 0, VW, VH); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(240, 168, 4, 240, 168, 170 + Math.sin(this.t * 9) * 5); q.addColorStop(0, 'rgba(255,150,60,.6)'); q.addColorStop(1, 'rgba(255,110,40,0)'); g.fillStyle = q; g.fillRect(0, 0, VW, VH); g.globalCompositeOperation = 'source-over';
  [['b_garren',150,182],['b_ryan',325,186]].concat(F('elder') ? [['b_liya',232,146]] : [], hasSilas() ? [['b_silas',398,166]] : [], hasSophia() ? [['b_sophia',82,164]] : [], F('ch6') ? [['b_alice',292,146]] : []).forEach(([k, x, y], i) => spr(IMG[k], x, y, { sy:1 + Math.sin(this.t * 2 + i) * .01, flip:x < 200 })); g.save(); g.translate(240, 184); g.scale(1.8, 1.8); drawFire(g, 0, 0, this.t); g.restore(); if (!th) snow(this.t, 0, 0, 40); if (hasSilas()) { const p = this.t * .8 % 1, w = Math.abs(Math.cos(this.t * 14)) * 4 + 1; g.fillStyle = '#e8ecf8'; g.fillRect(Math.round(372 - w / 2), Math.round(118 - Math.sin(p * 3.14) * 34), Math.round(w), 4); } } };
const CAMP = [
  { b:['liya', 'garren'], l:[['莉亞', '你那枚指環上的刻痕，是銀月公國的星象記號吧？'], ['萊恩:smile', '艾莉絲教我的。她說這世上只有我們兩個看得懂。'], ['莉亞', '嗯……能想出這種暗號的人，不會只是乖乖等人來救。'], ['蓋倫:smile', '哈！公主小時候就把老夫的盾牌藏起來過，整整三天。']] },
  { b:['garren'], l:[['蓋倫', '（擦拭盾牌）這面盾跟了我十六年。凹痕比我的皺紋還多。'], ['萊恩', '最深的那道是怎麼來的？'], ['蓋倫', '……一個礦工的十字鎬。那天我奉命站在他對面。'], ['萊恩:shock', '蓋倫……'], ['蓋倫', '我站錯了邊，殿下。這次不會了。']] },
  { b:['liya'], l:[['萊恩', '沒有星紋的人，在村裡都怎麼過冬？'], ['莉亞', '擠在一起，燒能燒的東西，然後祈禱春天早點來。'], ['萊恩', '……等這件事結束，我想讓這種祈禱變得不必要。'], ['莉亞:shock', '你……是認真的啊。'], ['莉亞:smile', '好吧。這句話我先替你保管，到時候可別賴帳。']] },
  { b:['garren', 'liya'], l:[['莉亞:angry', '蓋倫，你又把我的藥草拿去煮湯了？'], ['蓋倫:shock', '那不是……蔥嗎？'], ['萊恩:smile', '難怪今天的手完全不痛了。'], ['莉亞', '……算了。下次記得多放點鹽。']] }
];
async function shop(title, keys, isW) {
  while (true) { const list = keys.map(k => { const o = isW ? WEAPONS[k] : ITEMS[k], own = isW && (S.weapons.includes(k)); return { k, label:o.name, right:own ? '已購' : o.price + ' G', off:own || S.gold < o.price, desc:isW ? `${HEROES[o.hero].name}專用　${o.atk ? '物攻 +' + o.atk : '魔攻 +' + o.mag}（購買後自動裝備）` : `${ITEMS[k].desc}　持有 ${S.items[k] || 0}` }; });
    const i = await listMenu({ x:120, y:70, w:240, title:`${title}　　持有 ${S.gold} G`, items:list }); if (i < 0) return; const k = keys[i], o = isW ? WEAPONS[k] : ITEMS[k]; S.gold -= o.price;
    if (isW) { S.weapons.push(k); const h = S.party.find(h => h.id === o.hero); const pw = w => (w.atk || 0) + (w.mag || 0), up = h && pw(o) > pw(WEAPONS[h.weapon] || {}); if (up) h.weapon = k; AU.sfx('item'); toast(up ? `裝備了 ${o.name}` : `獲得 ${o.name}（目前的武器更強，未更換）`); } else giveItem(k, 1); }
}
const NPC = {
  async elder() {
    if (!F('elder')) return STORY.elder(); if (!F('boss')) return say('村長', '魔女祭壇在松林最深處。那頭狼……唉，牠以前會替孩子們趕走熊的。請讓牠安息吧。');
    await talk(['村長', '霧散了一些。三十年來，我頭一次在早上看見山。'], ['村長', '年輕人，那個家徽……下次來的時候，不必再遮了。']);
  },
  async smith() { await say('鐵匠', F('boss') ? '你們真的辦到了？哈！武器拿去用，刀鈍了隨時回來磨。' : F('liya') ? '你那披風上的金線，夠全村買一整個冬天的藥了。武器算你便宜點，挑吧。' : '王城來的？……有錢就買，別跟我聊天。'); await shop('鐵匠鋪', ['ryan1','garren1'].concat(S.party[2] ? ['liya1'] : []), true); },
  async shop() { await say('雜貨店老闆娘', F('liya') ? '蜂蜜酒和舊書也有喔。出門在外，記得對同伴好一點。' : '貨不多，都是從雪地裡刨出來的。'); await shop('雜貨店', Object.keys(ITEMS).filter(k => !['dice', 'candle', 'hipotion', 'megaether', 'phoenix'].includes(k) && (k !== 'page' || S.party[2]))); },
  async inn() {
    if (F('elite') && F('qElite') && !F('eliteDone')) { S.flags.eliteDone = 1; await talk(['旅店老闆', '巨像倒了？！昨晚地面一震，我還以為是雪崩！'], ['旅店老闆', '這是全村湊的賞金，還有我藏了十年的好酒。別推辭。']); S.gold += 200; toast('獲得 200 金幣'); giveItem('ether', 2); giveItem('mead', 1); addBond('garren', 3); return; }
    const q = F('liya') && !F('qElite'), c = await ask('旅店老闆', '住一晚 15 G，棉被是乾的，這點我敢保證。', ['住宿（15 G）'].concat(q ? ['懸賞委託'] : [], ['不用了']));
    if (q && c === 1) { S.flags.qElite = 1; await talk(['旅店老闆', '松林溪流的對岸，南邊的凹谷裡睡著一尊「霜晶巨像」。牠一翻身，村裡的井就結冰。'], ['旅店老闆', '誰能打倒牠，全村湊 200 金幣答謝。不過先說好，牠很硬，鈍器和雷電比較有用。']); return toast('接下委託：霜晶巨像'); }
    if (c !== 0) return; if (S.gold < 15) return say('旅店老闆', '錢不夠啊，客人。'); S.gold -= 15; await fade(1); healAll(); S.dead = {}; saveGame(); AU.sfx('heal'); await wait(700); await fade(0); toast('體力完全恢復，進度已儲存'); },
  async child() {
    if (F('boss') && !F('collar')) { S.flags.collar = 1; field.cine = true; await talk(['萊恩', '……我們見到格雷姆了。'], ['男孩', '那是牠的項圈！牠呢？牠在後面嗎？'], ['萊恩', '牠……一直守在祭壇那裡，沒有讓任何壞東西靠近村子。直到最後。'], ['男孩', '……'], ['男孩', '牠有收到我說的話嗎？我說我不生氣了。']); field.emote('…', null, '#4a5a8a'); await wait(1000); await talk(['萊恩:smile', '有。牠聽到以後，才安心睡著的。'], ['莉亞', '（把臉轉向另一邊）……雪跑進眼睛裡了。'], ['男孩', '這個給你們。是格雷姆最喜歡的東西，牠會希望你們帶著。']); field.cine = false; giveItem('potion', 3); S.gold += 50; addBond('liya', 3); addBond('garren', 2); return; }
    await say('男孩', F('collar') ? '等雪融了，我要在村口種花。格雷姆喜歡在花裡打滾。' : F('liya') ? '你們要去林子裡嗎？如果看到格雷姆……跟牠說我不生氣了，叫牠回家。' : '你有看到我們家的格雷姆嗎？牠是隻很大的狗，聖堂的人把牠帶走以後，牠就沒回來了。'); },
  async miner() {
    if (F('flowerDone')) return say('老礦工', '手不痛了，晚上總算睡得著。那丫頭的藥，比聖堂的禱告有用一百倍。');
    if (F('liya') && flowers() >= 3) { S.flags.flowerDone = 1; S.flags.qFlower = 1; await talk(['萊恩', '這些月霜花，請你收下。'], ['老礦工', '你們……為了我這把老骨頭，跑進那片林子？'], ['莉亞:smile', '手伸出來。敷上去會有點冰，忍一下。'], ['老礦工', '……挖了三十年星紋石，這是頭一回，有人把好東西拿回來給我們。']); S.gold += 60; toast('獲得 60 金幣'); giveItem('herb', 3); addBond('liya', 4); return; }
    if (F('liya')) { if (!F('qFlower')) { S.flags.qFlower = 1; await talk(['老礦工', '頭一次看到有人敢把聖堂的人打跑。我的手石化了一半，還是能替你們鼓掌。'], ['莉亞', '他需要月霜花。迷霧松林外緣有三處會開，會發光，很好認。']); return toast('接下委託：三朵月霜花'); } return say('老礦工', `月霜花啊……年輕時我常摘來送老婆。（已找到 ${flowers()}/3）`); }
    await say('老礦工', '別靠近我，手臂上這些灰白色的東西是「紋蝕」。挖了三十年星紋石，自己連一顆都沒用過。'); },
  async widow() { await talk(...(F('boss') ? [['村婦', '聽說你們替格雷姆送了行。謝謝你們，沒有把牠當成怪物。']] : F('liya') ? [['村婦', '我丈夫是第十九座墳。他走的那晚，莉亞整夜沒放開他的手。'], ['村婦', '所以誰再說她是散播瘟疫的女巫，我第一個拿掃帚打人。']] : [['村婦', '聖堂的人說，捐出星紋石就能得救。我們連吃飯的碗都捐了……']])); }
};

// ===== 劇情 =====
const actor = (who, x, y, dir = 0) => { const e = { kind:'actor', who, px:x * T + 8, py:y * T + 14, dir, x, y, t:0 }; field.m.ents.push(e); return e; };
async function walkTo(e, x, y, sp = 60) { const X = x * T + 8, Y = y * T + 14; e.walk = true; while (Math.hypot(X - e.px, Y - e.py) > 1.5) { const dx = X - e.px, dy = Y - e.py, d = Math.hypot(dx, dy), s = Math.min(d, sp / 30); e.px += dx / d * s; e.py += dy / d * s; e.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : dy < 0 ? 3 : 0; await wait(33); } e.walk = false; }
const drop = (...es) => { field.m.ents = field.m.ents.filter(e => !es.includes(e)); };
async function slides(ls) { const s = { i:0, a:0, update(dt) { this.a = Math.min(1, this.a + dt * 1.5); }, draw() { G2.fillStyle = '#080a1c'; G2.fillRect(0, 0, VW, VH); snow(clock, 0, 0, 50); G2.globalAlpha = this.a; ls[this.i].split('\n').forEach((l, k, a) => txt(l, 240, 135 + (k - (a.length - 1) / 2) * 22, { size:13, align:'center', bold:false, col:'#f2ead0' })); G2.globalAlpha = 1; txt('Z / 點擊 繼續', 470, 260, { size:8, align:'right', col:'#8a92c0' }); } }; scene = s; await fade(0);
  for (s.i = 0; s.i < ls.length; s.i++) { s.a = 0; await new Promise(r => { const m = push({ kind:'slide', draw() { hit(0, 0, VW, VH, () => m.key('ok')); }, key(k) { if (k === 'ok' || k === 'no') { pop(m); r(); } } }); }); if (s.i === ls.length - 1) break; } await fade(1); }
const STORY = {
  async begin() {
    S = newState(); await fade(1); AU.play('camp');
    await slides(['三百年來，索拉里斯王國\n靠著地底的「星紋聖火」抵禦寒冬。', '然而聖火漸弱，\n一種讓血肉化為灰白結晶的病——「紋蝕」——在平民間蔓延。', '訂婚之夜，灰燼聖堂突襲王城，擄走了銀月公主艾莉絲。\n天生無法使用魔法的「無紋」王子萊恩，\n在老兵蓋倫的掩護下逃出火海。', '掌心裡，是她在最後一刻塞來的指環。\n刻痕並非求救，而是一句只有他讀得懂的暗號：', '「別回王城。去找灰燼村的冰之女巫。」']);
    field = scene = new Field(S.pos); await fade(0, .8);
    await run(async () => { await wait(500); await talk(['蓋倫', '到了，殿下。灰燼村……十年前我路過時，煙囪可比現在多得多。'], ['萊恩:smile', '別叫我殿下，蓋倫。在這裡，我只是個來找人的旅人。'], ['蓋倫', '是，殿……咳，是，萊恩。先找村長吧，應該就在前面那間大屋旁。']); });
  },
  async enter(id) {
    if (id === 'forest1' && !F('in1')) { S.flags.in1 = 1; await run(() => talk(['莉亞', '歡迎來到我家後院。霧裡的東西都被星塵餵壞了，看到牠們的背影就先動手，別客氣。'], ['蓋倫', '從背後接近可以搶得先機，反過來也一樣。留意身後。'], ['莉亞', '前面的枯藤交給我，靠過去說一聲就好。'])); }
    if (id === 'forest2' && !F('in2')) { S.flags.in2 = 1; await run(() => talk(['莉亞', '祭壇就在北邊。前面有座星火篝火，把該準備的都準備好。'], ['萊恩', '這股寒意……和王城那晚的聖火一樣，讓人喘不過氣。'])); }
  },
  async elder() {
    await talk(['村長', '外地人，把你披風上那個家徽遮好。這裡的人，看到王室的記號只會想吐口水。'], ['萊恩', '……我來找一位女巫。人稱冰之女巫。'], ['村長', '莉亞？聖堂說是她散播紋蝕病。哼，全村的藥都是那丫頭熬的！真正讓人生病的，是礦坑裡那些——'], ['', '（廣場方向傳來鐵靴聲與尖叫。）']);
    S.flags.elder = 1; const f = field; await fade(1); f.x = 18 * T + 8; f.y = 15 * T + 12; f.dir = 2; f.trail = []; f.solo = true;
    const ga = actor('garren', 17, 16, 2), cap = actor('captain', 24, 14, 1), k1 = actor('knight', 22, 13, 1), k2 = actor('knight', 22, 15, 1), li = actor('liya', 26, 15, 1); f.cine = true; f.focus = cap; f.cam(); f.pan = true; await fade(0); await wait(400);
    await talk(['聖堂隊長', '奉灰燼聖堂之名，逮捕女巫莉亞・霜語！能走的男丁全數編入礦坑。反抗者，以散播瘟疫論處。'], ['莉亞:angry', '礦坑、礦坑！你們把星塵渣倒進溪裡的時候，怎麼不說是散播瘟疫？'], ['聖堂隊長', '帶走。舌頭可以留在這裡。']); f.focus = null; f.emote('！'); await wait(900); await talk(['萊恩:angry', '住手！'], ['蓋倫:angry', '……唉，我就知道。站穩了，騎士的鎧甲怕鈍器，讓我先敲開他們的殼。']);
    const r = await battle(['knight','knight'], { bg:'bg_village', noFlee:true }); if (r !== 'win') return; drop(k1, k2);
    await talk(['聖堂隊長', '那把劍法……王室的劍？有意思。女巫就先寄放在你們這裡，反正松林裡那頭「成品」會替我收拾乾淨。']); f.emote('…', cap, '#4a5a8a'); await wait(700); await walkTo(cap, 38, 15, 110); drop(cap); await walkTo(li, 20, 15);
    await talk(['莉亞', '謝了，陌生人。不過救一次人，不代表我就信你。天黑了，先烤火吧。']);
    drop(li, ga); await camp(async () => { await talk(['莉亞', '「請問」、「勞駕」……你說話的腔調，是王城內城區的吧？'], ['萊恩', '……'], ['莉亞:angry', '你們連走廊的暖氣都用星紋石。這個村子求一顆淨化石，求了四年。四年，十九座墳。'], ['蓋倫', '丫頭，他——'], ['萊恩', '她說得沒錯，蓋倫。我沒有什麼可以辯解的。'], ['', '（火光漸弱。沒有人再說話。）']); });
    f.cine = f.pan = false; f.solo = false; f.trail = []; f.x = 19 * T + 8; f.y = 15 * T + 12; f.dir = 0; const sm = actor('smith', 18, 17, 2), l2 = actor('liya', 22, 15, 1), g2 = actor('garren', 17, 15, 2), shopSmith = f.m.ents.find(e => e.id === 'smith'); shopSmith.gone = true;
    await talk(['鐵匠', '喂，女巫！那個年輕人天沒亮就來敲門，把披風上的金線和絨襯全拆下來，跟我換了一整箱藥材。'], ['莉亞:shock', '……那是王室的披風。他就只剩那件了吧？'], ['萊恩:smile', '披風擋風就夠了。金線留在上面，什麼也擋不了。'], ['莉亞:smile', '……笨蛋王子。'], ['萊恩:shock', '妳知道了？'], ['莉亞', '指環給我看看。這是引導你來的暗號吧？刻痕指向松林深處的魔女祭壇，我帶路。'], ['莉亞', '話說在前頭：那頭守著祭壇的狼，不好對付。']);
    drop(sm, l2, g2); shopSmith.gone = false; f.trail = Array.from({ length:40 }, (_, i) => [f.x - i * 1.5, f.y, 2]); S.party.push(newHero('liya', S.party[0].lv)); if (S.weapons.includes('liya1')) S.party[2].weapon = 'liya1'; S.flags.liya = 1; S.flags.lit_village_fire = 1; S.bond.liya += 2; S.bond.garren += 1; healAll(); AU.sfx('buff'); toast('莉亞 加入隊伍！'); giveItem('potion', 3); giveItem('ration', 1); saveGame(); toast('進度已自動儲存');
  },
  async boss() {
    const f = field, b = f.m.ents.find(e => e.kind === 'boss'); f.dir = 3; f.cine = f.pan = true; f.emote('！'); await wait(500); AU.play(null); f.focus = b; await wait(1100); AU.sfx('howl'); f.quake = 1; await wait(1300); f.focus = null; await wait(500);
    await talk(['莉亞:shock', '……格雷姆。'], ['萊恩:shock', '那個孩子說的狗？可是這體型……'], ['莉亞:angry', '聖堂把劣質星塵打進牠身體裡，想看看活物能撐多久。背上那些結晶，全是從裡面長出來的。'], ['蓋倫:angry', '牠怕火，也怕重擊。我來擋著，你們動手快一點，別讓牠再受苦。']);
    const r = await battle(['boss'], { bg:'bg_altar', noFlee:true, after:'camp' }); if (r !== 'win') return; S.flags.boss = 1; b.gone = true; f.trail = [];
    await talk(['', '（結晶碎裂。巨狼縮成一隻老狗的模樣，輕輕舔了舔萊恩的手，然後閉上眼睛。）'], ['萊恩', '……男孩說他不生氣了。叫你回家。'], ['莉亞', '等雪融了，我們把牠葬在村口吧。牠一直都喜歡那裡。'], ['蓋倫', '殿下，看那座石柱。背面有新刻的痕跡。']); f.cine = f.pan = false; toast('獲得 格雷姆的項圈'); AU.sfx('item'); addBond('garren', 1); addBond('liya', 1); saveGame();
  },
  async ending() {
    await talk(['', '（石柱背面，月牙形的刻痕還很新。是艾莉絲的耳墜留下的。）'], ['萊恩', '「如果你讀到這裡，代表你找到她了。莉亞・霜語不是巧合。」'], ['萊恩', '「她曾是研究『星塵人造異變』的學者，也是唯一燒掉自己成果逃走的人。」'], ['莉亞:shock', '……她連這個都查到了。你的未婚妻到底是什麼人？'], ['萊恩', '「下一站，新月灣。跟著箱子走。別擔心我，我這裡進展順利。」'], ['蓋倫:shock', '進展順利……公主這語氣，不像被關著啊。'], ['萊恩:smile', '她不是在等我去救她。她是在前面開路。'], ['萊恩', '走吧。去新月灣。']);
    S.flags.clear = 1; saveGame(); await fade(1, 1.2); AU.play('title'); const t = Math.floor(S.time / 60);
    await slides(['第 1 章　餘燼與霜雪的邊境\n\n— 完 —', `隊伍等級　Lv.${S.party[0].lv}　　遊玩時間　${t} 分鐘\n羈絆　蓋倫 Lv.${bondLvOf(S.bond.garren)}・莉亞 Lv.${bondLvOf(S.bond.liya)}　　委託　${['flowerDone','eliteDone','collar'].filter(F).length}/3\n\n次回：黃金與鏽鐵的港都`]); await CH2.begin();
  }
};

// ===== 主選單 =====
async function mainMenu() {
  AU.sfx('page'); let sel = 0; const P = { style:'paper' };
  const panel = () => { const six = S.party.length > 5, five = S.party.length > 4, four = S.party.length > 3, pz = six ? 36 : five ? 42 : four ? 46 : 56, dy = six ? [19, 20.8, 30.2, 37.8] : five ? [21.5, 25, 35, 44] : four ? [22, 26, 37, 47] : [26, 30, 44, 56]; box(120, five ? 9 : 20, 340, five ? 252 : 216, 'paper'); S.party.forEach((h, i) => { const y = (six ? 14 : five ? 16 : four ? 27 : 32) + i * (six ? 40.6 : five ? 48 : four ? 52 : 66), H = HEROES[h.id], ink = { col:'#40260f', shadow:false, ...(five ? { size:9.5 } : {}) }; if (IMG['p_' + h.id]) { G2.imageSmoothingEnabled = true; G2.drawImage(IMG['p_' + h.id], 132, y, pz, pz); G2.imageSmoothingEnabled = false; }
      txt(`${H.name}　Lv.${h.lv}`, 198, y + (six ? 9 : 11), { ...ink, size:six ? 10 : five ? 11 : 12 }); if (S.bond[h.id] !== undefined) { const l = bondLvOf(S.bond[h.id]); txt((six ? '' : '羈絆 ') + '♥'.repeat(l) + '♡'.repeat(5 - l), 450, y + 11, { ...ink, size:9, align:'right', col:'#a03048' }); } txt(`${H.role}・${h.off ? '待機' : h.row ? '後排' : '前排'}`, six ? 284 : 296, y + (six ? 9 : 11), { ...ink, size:six ? 7.8 : 9, col:'#7a5430' }); const w = WEAPONS[h.weapon]; txt(`HP ${h.hp}/${Math.floor(h.mhp)}`, 198, y + dy[0], ink); txt(`MP ${h.mp}/${Math.floor(h.mmp)}`, 296, y + dy[0], ink); bar(198, y + dy[1], 84, six ? 2 : 3, h.hp / h.mhp, '#4fae68', '#6b4524'); bar(296, y + dy[1], 84, six ? 2 : 3, h.mp / h.mmp, '#4a80c8', '#6b4524');
      txt(`物攻 ${Math.floor(h.atk + (w.atk || 0))}　魔攻 ${Math.floor(h.mag + (w.mag || 0))}　物防 ${Math.floor(h.def)}　魔防 ${Math.floor(h.mdf)}　敏捷 ${Math.floor(h.agi)}`, 198, y + dy[2], { ...ink, size:six ? 7.8 : 8.5 }); txt(`武器 ${w.name}　下一級還需 ${expNeed(h.lv) - h.exp} 經驗`, 198, y + dy[3], { ...ink, size:six ? 7.8 : 8.5, col:'#7a5430' }); });
    box(14, 178, 98, 58, 'paper'); txt(`金幣 ${S.gold} G`, 24, 196, { col:'#40260f', shadow:false }); const s = S.time | 0; txt(`時間 ${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`, 24, 211, { col:'#40260f', shadow:false }); txt(field.m.name.split('・')[0], 24, 226, { col:'#7a5430', shadow:false, size:9 }); };
  while (true) { sel = await listMenu({ ...P, x:14, y:20, w:98, sel, onDraw:panel, rows:6, items:['道具','任務','陣型','設定','回到標題','關閉'].map(label => ({ label })) });
    if (sel === 0) while (true) { const ks = Object.keys(ITEMS).filter(k => S.items[k] > 0); if (!ks.length) { toast('沒有道具'); break; } const i = await listMenu({ ...P, x:140, y:60, w:170, title:'道具', items:ks.map(k => ({ label:ITEMS[k].name, right:'×' + S.items[k], desc:ITEMS[k].desc })) }); if (i < 0) break; const it = ITEMS[ks[i]]; if (it.gift) { if (S.flags.gifted) { toast('今天已經送過禮物了，紮營後再送吧'); continue; } const ms = S.party.slice(1), j = await listMenu({ ...P, x:200, y:90, w:150, title:'送給誰？', items:ms.map(h => ({ label:HEROES[h.id].name, right:'羈絆 Lv.' + bondLvOf(S.bond[h.id]) })) }); if (j < 0) continue; const h = ms[j].id, like = it.gift === h; S.items[ks[i]]--; S.flags.gifted = 1; await say(HEROES[h].name + (like ? ':smile' : ''), like ? (h === 'alice' ? '……野花。跟那天露台上的，是同一種。（她很小心地，把花夾進了計畫書裡。）' : h === 'sophia' ? '這個香味……跟我小時候的禮拜堂一樣。今晚的祈禱，我會多唸一遍大家的名字。' : h === 'silas' ? '象牙的？……灌過鉛嗎？沒有？你真的很不會挑禮物。……謝了。' : h === 'garren' ? '這香氣……是北境的蜂蜜酒！殿下，老夫今晚站崗都有勁了。' : '這是《星塵沉積論》的殘頁？！你在哪找到的……謝、謝謝。') : '給我的？……心意我收下了。'); addBond(h, like ? 4 : 1); continue; } if (it.camp) { toast('請在星火篝火使用'); continue; } if (it.revive) { toast('只能在戰鬥中喚醒倒下的夥伴'); continue; } if (it.cure) { toast('紋蝕在戰鬥後會自行消退'); continue; }
      const j = await listMenu({ ...P, x:200, y:90, w:150, title:'對誰使用？', items:S.party.map(h => ({ label:HEROES[h.id].name, right:it.hp ? `HP ${h.hp}/${Math.floor(h.mhp)}` : `MP ${h.mp}/${Math.floor(h.mmp)}`, off:it.hp ? h.hp >= Math.floor(h.mhp) : h.mp >= Math.floor(h.mmp) })) }); if (j < 0) continue; const h = S.party[j]; S.items[ks[i]]--; if (it.hp) h.hp = Math.min(Math.floor(h.mhp), h.hp + it.hp); else h.mp = Math.min(Math.floor(h.mmp), h.mp + it.mp); AU.sfx('heal'); }
    else if (sel === 1) await questLog(); else if (sel === 2) { let q = 0; while ((q = await listMenu({ ...P, x:200, y:70, w:180, sel:q, title:'陣型（點選切換前後排）', dw:360, items:S.party.map(h => ({ label:HEROES[h.id].name, right:h.off ? '待機' : h.row ? '後排' : '前排', desc:h.off ? '待機中：戰鬥後獲得 70% 經驗值，戰鬥中可用「換人」上場' : h.row ? '較少被攻擊、物理受傷 -30%，但物理輸出減半' : '物理輸出 100%，較容易被敵人鎖定' })) })) >= 0) { const h = S.party[q], bench = S.party.filter(x => x.off); if (!bench.length || h.id === 'ryan') { h.row ^= 1; continue; } const c = await listMenu({ ...P, x:250, y:100, w:130, title:HEROES[h.id].name, items:[{ label:h.row ? '移到前排' : '移到後排' }, { label:h.off ? '出戰' : '換下待機' }] }); if (c === 0) h.row ^= 1; else if (c === 1) { const ls = h.off ? activeParty().filter(x => x.id !== 'ryan') : bench, j = ls.length === 1 ? 0 : await listMenu({ ...P, x:260, y:110, w:130, title:h.off ? '替換誰？' : '換誰上場？', items:ls.map(x => ({ label:HEROES[x.id].name })) }); if (j >= 0) { if (h.off) { delete h.off; ls[j].off = 1; } else { h.off = 1; delete ls[j].off; } AU.sfx('ok'); } } } }
    else if (sel === 3) await settings(); else if (sel === 4) { if (await listMenu({ ...P, x:170, y:100, w:150, title:'未儲存的進度會消失', items:[{ label:'取消' }, { label:'回到標題' }] }) === 1) { await fade(1); toTitle(); return; } } else return; }
}
async function questLog() {
  const Q = [['主線', objective() || '第 1 章已完成', 0]], old = F('ch2');
  if (F('qFlower') && !(old && F('flowerDone'))) Q.push(['月霜花', F('flowerDone') ? '老礦工的手不再疼痛。' : `在迷霧松林外緣採集月霜花（${flowers()}/3），交給村裡的老礦工。`, F('flowerDone')]);
  if (F('qElite') && !(old && F('eliteDone'))) Q.push(['懸賞：霜晶巨像', F('eliteDone') ? '已領取賞金。' : F('elite') ? '回旅店領取賞金。' : '打倒松林溪流對岸、南側凹谷的霜晶巨像。弱點：打、雷。', F('eliteDone')]);
  if (F('boss') && !(old && F('collar'))) Q.push(['格雷姆的項圈', F('collar') ? '男孩收下了項圈。' : '把項圈帶回灰燼村，交給男孩。', F('collar')]);
  if (!F('ch3')) quests2(Q); else if (!F('ch4')) quests3(Q); else if (!F('ch5')) quests4(Q); else if (!F('ch6')) quests5(Q); else quests6(Q);
  await new Promise(res => { const m = push({ kind:'quest', draw() { box(90, 18, 300, 234, 'paper'); txt('任務日誌', 240, 40, { size:14, align:'center', col:'#7a2a1e', shadow:false }); let y = 62; Q.forEach(([a, b, d]) => { txt((d ? '✔ ' : '◆ ') + a, 108, y, { size:11, col:d ? '#6a7a3a' : '#7a2a1e', shadow:false }); wrap(b, 250, 9.5).forEach(l => { y += 14; txt(l, 122, y, { size:9.5, col:'#40260f', shadow:false }); }); y += 21; }); hit(0, 0, VW, VH, () => m.key('no')); }, key(k) { if (k === 'ok' || k === 'no') { AU.sfx('page'); pop(m); res(); } } }); AU.sfx('page'); });
}
async function settings() { let q = 0; const its = [{}, {}, { label:'返回' }]; const re = () => { ['music','sfx'].forEach((k, i) => { its[i].label = i ? '音效音量' : '音樂音量'; its[i].right = '◀ ' + '■'.repeat(Math.round(AU.vol[k] * 10)).padEnd(10, '□') + ' ▶'; its[i].desc = '左右鍵調整，或點擊增加'; }); AU.apply(); store.set(CFG, AU.vol); }; const ch = (i, d) => { if (i > 1) return; const k = i ? 'sfx' : 'music'; let v = Math.round(AU.vol[k] * 10) + d; if (v > 10) v = 0; AU.vol[k] = Math.max(0, v) / 10; re(); AU.sfx('ok'); }; re();
  while ((q = await listMenu({ x:130, y:100, w:220, sel:q, title:'設定', items:its, onSide:ch })) >= 0 && q < 2) ch(q, 1); }

// ===== 標題 =====
const titleScene = { t:0, update(dt) { this.t += dt; }, key() {}, draw() { const g = G2; if (IMG.title) g.drawImage(IMG.title, 0, 0, VW, VH); const q = g.createLinearGradient(0, 0, 0, VH); q.addColorStop(0, 'rgba(10,12,44,.72)'); q.addColorStop(.45, 'rgba(10,12,44,.12)'); q.addColorStop(1, 'rgba(10,12,44,.6)'); g.fillStyle = q; g.fillRect(0, 0, VW, VH); (store.get('starmark_end') ? [['b_garren',156,246],['b_liya',268,246],['b_silas',322,250],['b_sophia',100,250],['b_alice',46,254],['b_ryan',214,254]] : [['b_garren',142,246],['b_liya',264,246],['b_silas',322,250],['b_sophia',80,250],['b_ryan',206,254]]).forEach(([k, x, y], i) => { g.fillStyle = 'rgba(20,20,60,.4)'; g.beginPath(); g.ellipse(x, y - 1, 26, 5, 0, 0, 7); g.fill(); spr(IMG[k], x, y, { sy:1 + Math.sin(this.t * 2 + i) * .01 }); }); snow(this.t, 0, 0, 90);
  txt('星紋之誓', 240, 56, { size:40, align:'center', col:'#ffe9b0', stroke:'#2a1a3c', shadow:false }); txt('失 落 王 冠', 240, 80, { size:17, align:'center', col:'#d8e6ff', stroke:'#2a1a3c', shadow:false }); txt('Starmark Oath: The Lost Crown', 240, 95, { size:8, align:'center', col:'#c9b98a' }); const en = this.en || (this.en = store.get('starmark_end') || {}); txt((en.std ? '◆ 微光的繼承者　' : '') + (en.true ? '★ 無紋的新黎明　' : '') + '全六章・完整版', 472, 262, { size:8, align:'right', col:en.true ? '#ffe9b0' : '#c8cfee' }); } };
async function toTitle() {
  field = null; ui.length = 0; titleScene.en = null; scene = titleScene; AU.play('title'); await fade(0, .6);
  while (true) { const sv = store.get(SAVE); const c = await listMenu({ x:360, y:-22, w:104, noCancel:true, sel:sv ? 1 : 0, items:[{ label:'新的旅程' }, { label:'繼續', off:!sv }, { label:'設定' }] });
    if (c === 2) { await settings(); continue; } if (c === 0) { if (sv && await listMenu({ x:160, y:90, w:160, title:'下次存檔會覆蓋舊進度', items:[{ label:'返回' }, { label:'開始新的旅程' }] }) !== 1) continue; return STORY.begin(); }
    S = migrate(sv); await fade(1); if (F('clear') && !F('ch2')) return CH2.begin(); if (F('clear2') && !F('ch3')) return CH3.begin(); if (F('clear3') && !F('ch4')) return CH4.begin(); if (F('clear4') && !F('ch5')) return CH5.begin(); if (F('clear5') && !F('ch6')) return CH6.begin(); field = scene = new Field(S.pos); await fade(0); return; }
}

// ===== 主迴圈 =====
function tick(dt) {
  clock += dt; for (let i = waits.length - 1; i >= 0; i--) if (waits[i][0] <= clock) waits.splice(i, 1)[0][1]();
  if (fadeV !== fadeT) { const d = dt * fadeSpd; fadeV = Math.abs(fadeT - fadeV) <= d ? fadeT : fadeV + Math.sign(fadeT - fadeV) * d; } if (fadeV === fadeT && fadeDone) { const f = fadeDone; fadeDone = null; f(); }
  flashT = Math.max(0, flashT - dt); if (toastQ[0] && (toastQ[0].t -= dt * (toastQ.length > 1 ? 1.6 : 1)) <= 0) toastQ.shift();
  if (scene) scene.update(dt); const u = ui[ui.length - 1]; if (u && u.update) u.update(dt);
}
function render() {
  const g = G2; g.setTransform(SCALE, 0, 0, SCALE, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.fillStyle = '#080a1c'; g.fillRect(0, 0, VW, VH); if (scene) scene.draw();
  if (flashT > 0) { g.fillStyle = `rgba(255,255,255,${(Math.sin(flashT * 38) + 1) * .35})`; g.fillRect(0, 0, VW, VH); } if (fadeV > 0) { g.fillStyle = `rgba(6,7,20,${fadeV})`; g.fillRect(0, 0, VW, VH); }
  ui.forEach(u => { regions = []; u.draw(); }); if (!ui.length) regions = [];
  const t = toastQ[0]; if (t) { g.globalAlpha = Math.min(1, t.t * 3); g.font = `700 10px ${FONT}`; const w = g.measureText(t.s).width + 28; box(240 - w / 2, 28, w, 20); txt(t.s, 240, 41.5, { align:'center', col:'#ffe9b0' }); g.globalAlpha = 1; }
}
let lastT = 0; function loop(t) { const dt = Math.min(.05, (t - lastT) / 1000 || 0); lastT = t; tick(dt); render(); requestAnimationFrame(loop); }
(async () => { await new Promise(r => addEventListener('load', r)); const c = store.get(CFG); if (c) Object.assign(AU.vol, c); const miss = [];
  // 失敗會重試；連線卡住超過 4 秒就另發一次請求，先完成的先用
  const loadOne = n => new Promise(r => { let tries = 0, done = false, timer; const end = i => { if (done) return; done = true; clearTimeout(timer); if (i) IMG[n] = hdWrap(n, i); else { miss.push(n); if (!/_(atk|low|dead|smile|shock|angry)$|^(w|gr|il|fx)_/.test(n)) { const c = IMG[n] = mk(48, 60); c.getContext('2d').fillStyle = '#7a5a90'; c.getContext('2d').fillRect(0, 0, 48, 60); } } r(); };
    const go = () => { if (done) return; const i = new Image(), k = tries++; clearTimeout(timer); if (tries < 9) timer = setTimeout(go, 4000); i.onload = () => end(i); i.onerror = () => { if (done) return; clearTimeout(timer); if (tries < 9) timer = setTimeout(go, 300 * tries); else end(null); }; i.src = `pic/${n}.png` + (k ? `?r=${k}` : ''); }; go(); });
  drawProps2(); drawProps3(); drawProps4(); drawProps5(); drawProps6(); const queue = [...ASSETS, ...CH2_ASSETS, ...CH3_ASSETS, ...CH4_ASSETS, ...CH5_ASSETS, ...CH6_ASSETS, ...Object.keys(WALK).map(k => 'w_' + k)], all = queue.length, el = document.getElementById('load'); let got = 0; await Promise.all(Array.from({ length:4 }, async () => { while (queue.length) { await loadOne(queue.shift()); el.textContent = `載入中 ${Math.floor(++got / all * 100)}%`; } })); useArt4(); useArt5(); useArt6(); useHD(); if (miss.length) console.error('缺少圖片：' + miss.join(','));
  document.getElementById('load').remove(); fadeV = 1; toTitle(); requestAnimationFrame(loop); })();

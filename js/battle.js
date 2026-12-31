'use strict';
// ===== 戰鬥規則（不含畫面）。每個動作回傳事件陣列，由 battleui.js 播放 =====
class Battle {
  constructor(heroes, enemyKeys, opt = {}) {
    this.rng = opt.rng || Math.random; this.adv = opt.adv || 0; this.known = opt.known || {}; this.lp = opt.lp || 0; this.bond = opt.bond || {};
    const unit = h => { const w = WEAPONS[h.weapon] || {};
      return { side:'hero', id:h.id, ref:h, name:HEROES[h.id].name, hp:h.hp, mhp:Math.floor(h.mhp), mp:h.mp, mmp:Math.floor(h.mmp),
        atk:h.atk + (w.atk || 0), mag:h.mag + (w.mag || 0), def:h.def, mdf:h.mdf, agi:h.agi, row:h.row, ero:0, guard:false, taunt:0, rally:0, bulwark:0, ward:0, chain:0 }; };
    this.heroes = heroes.map(unit); this.bench = (opt.bench || []).map(unit); // 待機隊員
    this.enemies = []; enemyKeys.forEach(k => this.addEnemy(k));
    this.round = 0; this.queue = []; this.phase2 = false;
    this.boss = this.enemies.find(e => e.boss); this.domain = 0; this.domainN = 0; this.domainWait = false;
    if (opt.ally) this.ally = { side:'ally', id:opt.ally.id, name:opt.ally.name, atk:opt.ally.atk, mag:opt.ally.mag, hp:1, mhp:1, turn:0 };
    if (this.bondLv('liya') >= 3 && this.hero('liya')) ['ryan','liya'].forEach(k => { const u = this.hero(k); if (u) u.mp = Math.min(u.mmp, u.mp + Math.ceil(u.mmp * .15)); });
    if (this.bondLv('silas') >= 2 && this.hero('silas')) { const e = this.enemies.find(e => this.known[e.key].length < e.weak.length); if (e) this.known[e.key] = [...e.weak]; }
    if (this.bondLv('sophia') >= 3 && this.hero('sophia')) [...this.heroes, ...this.bench].forEach(h => h.resist = 1);
    if (this.bondLv('alice') >= 3 && this.hero('alice')) this.heroes.forEach(h => h.rally = 3);
    this.void = 0; this.stage = 0; this.finale = false; // 終章：魔力抹除剩餘回合、頭目階段、星紋解放
    if (this.boss) this.shift(this.boss, []);
  }
  addEnemy(k) {
    const d = ENEMIES[k], n = this.enemies.filter(e => e.key === k).length;
    const e = { side:'enemy', key:k, name:d.name + (n ? String.fromCharCode(65 + n) : ''), img:d.img, hp:d.hp, mhp:d.hp, atk:d.atk, mag:d.mag, def:d.def, mdf:d.mdf, agi:d.agi,
      shield:d.shield, mshield:d.shield, weak:d.weak, acts:d.acts, boss:d.boss, big:d.big, charge:d.charge, turns:0, charging:false, inert:d.inert, aegis:d.aegis, blind:0, soft:0, modes:d.modes, mode:d.modes ? 'phys' : null, nextMode:d.modes ? 'mag' : null, part:d.part, scan:0, stun:0, steal:d.steal, broken:false, ero:0 };
    this.known[k] = this.known[k] || []; this.enemies.push(e); return e;
  }
  // 弱點變化：flux 依吸收的星塵改變，alt 為光／暗輪替
  shift(b, ev) {
    const D = ENEMIES[b.key]; if (!D.flux && !D.alt) return;
    if (D.flux) { const pick = not => { let i; do i = Math.floor(this.rng() * D.flux.length); while (i === not); return i; }; b.fx = b.fxn === undefined ? pick(-1) : b.fxn; b.fxn = pick(b.fx); if (b.scan) b.scan--; [b.elem, b.weak] = D.flux[b.fx]; ev.push({ t:'flux', u:b, elem:b.elem, weak:b.weak, next:b.scan ? D.flux[b.fxn][0] : null }); }
    else { b.alt = b.alt ? 0 : 1; b.elem = D.alt[1 - b.alt]; b.weak = [...PHYS, D.alt[b.alt]]; ev.push({ t:'flux', u:b, elem:b.elem, weak:b.weak }); }
  }
  hero(id) { return this.heroes.find(h => h.id === id && h.hp > 0); }
  bondLv(id) { return bondLvOf(this.bond[id] || 0); }
  addLp(v, ev) { const o = this.lp; this.lp = Math.min(100, this.lp + v); if (this.lp !== o) ev.push({ t:'lp', lp:this.lp }); }
  // 目前角色可用的連攜技
  combos(u) { return Object.keys(COMBOS).filter(k => { const w = COMBOS[k].who; return w.includes(u.id) && w.every(id => this.hero(id) && (id === 'ryan' || this.bondLv(id) >= 2)); }); }
  alive(side) { return (side === 'hero' ? this.heroes : this.enemies).filter(u => u.hp > 0); }
  result() {
    if (!this.alive('hero').length) return 'lose';
    if (this.boss ? this.boss.hp <= 0 : !this.alive('enemy').length) return 'win';
    return null;
  }
  sortUnits(first) {
    const v = u => u.agi * (.9 + this.rng() * .2) + (first && this.adv ? ((this.adv > 0) === (u.side === 'hero') ? 1000 : 0) : 0) - (u.broken ? 5000 : 0);
    return [...this.alive('hero'), ...this.alive('enemy').filter(e => !e.inert)].map(u => [v(u), u]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  }
  // 推進到下一個能行動的單位
  next() {
    const ev = [];
    while (true) {
      if (this.result()) return { unit:null, ev };
      if (!this.queue.length) {
        this.round++; this.burned = 0; if (this.domain && this.round > this.domain) { this.domain = 0; ev.push({ t:'domain', u:this.boss, on:false }); } this.queue = this.sortUnits(this.round === 1); this.preview = this.sortUnits(false);
        if (this.void && --this.void === 0) ev.push({ t:'void', on:false }, { t:'msg', text:'魔力慢慢流回了大地。可以再次回復 MP 了！' });
        if (this.boss && this.boss.hp > 0 && this.round > 1) this.shift(this.boss, ev);
        for (const m of this.alive('enemy')) if (m.modes && this.round > 1) { m.mode = m.nextMode; m.nextMode = this.rng() < .65 ? (m.mode === 'phys' ? 'mag' : 'phys') : m.mode; if (m.scan) m.scan--; ev.push({ t:'mode', u:m, mode:m.mode, next:m.scan ? m.nextMode : null }); }
        if (this.boss && ENEMIES[this.boss.key].drain && this.boss.hp > 0 && this.enemies.some(e => e.key === 'crystal' && e.hp > 0)) {
          const b = this.boss, v = Math.min(150, b.mhp - b.hp); b.hp += v;
          ev.push({ t:'msg', text:'格雷姆吸收了星塵結晶的力量！' }, { t:'heal', u:b, v, hp:b.hp });
        }
      }
      if (!this.burned && this.round > 1) { this.burned = this.round; const f = this.enemies.find(e => ENEMIES[e.key].burn && e.hp > 0 && !e.broken); // 過熱灼燒：熔爐還在運轉時，每回合全隊受傷
        if (f) { ev.push({ t:'msg', text:`${f.name}的過熱灼燒著全隊！` }); for (const h of this.alive('hero')) { const v = Math.min(h.hp - 1, Math.ceil(h.mhp * ENEMIES[f.key].burn * (h.guard ? .5 : 1))); if (v > 0) { h.hp -= v; ev.push({ t:'burn', u:h, v, hp:h.hp }); } } } }
      if (this.ally && this.allyRound !== this.round) { this.allyRound = this.round; if (this.round > 1) this.allyAct(ev); if (this.result()) return { unit:null, ev }; }
      const u = this.queue.shift();
      if (u.hp <= 0) continue;
      if (u.side === 'enemy') {
        if (u.broken && u.stun) { u.stun--; ev.push({ t:'msg', text:`${u.name}的迴路癱瘓，無法行動！` }); continue; }
        if (u.broken) { u.broken = false; u.shield = u.mshield; ev.push({ t:'recover', u, shield:u.shield }); if (this.domainWait && u === this.boss) this.openDomain(ev); }
        return { unit:u, ev };
      }
      u.guard = false; if (u.taunt) u.taunt--; if (u.rally) u.rally--; if (u.bulwark) u.bulwark--; if (u.ward) u.ward--;
      if (u.ero >= 3) { u.ero = 0; ev.push({ t:'petrify', u, ero:0 }, { t:'msg', text:`${u.name}局部石化，這回合無法行動！` }); continue; }
      return { unit:u, ev };
    }
  }
  // 支援角色：每回合開始時自動行動，不會被攻擊
  allyAct(ev) {
    const a = this.ally, H = this.alive('hero'), hurt = H.reduce((s, h) => s + h.hp / h.mhp, 0) / H.length, k = this.domain || hurt < .55 ? 1 : a.turn++ % 3;
    if (k === 0) { const t = this.boss && this.boss.hp > 0 ? this.boss : this.alive('enemy')[0]; ev.push({ t:'ally', u:a, name:'月華刺', kind:'atk', ts:[t] }); this.hit(a, t, { elem:'光', pow:1.5, ranged:1 }, ev); }
    else if (k === 1) { ev.push({ t:'ally', u:a, name:'和風圓舞', kind:'heal' }); H.forEach(h => this.heal(h, h.mhp * .16, ev)); }
    else { ev.push({ t:'ally', u:a, name:'銀月號令', kind:'buff' }); H.forEach(h => { h.rally = Math.max(h.rally, 3); this.restoreMp(h, .12, ev); }); ev.push({ t:'buff', us:H, text:'攻擊提升' }); }
  }
  // 審判領域：展開到下一回合結束為止；對頭目使用攻擊魔法會被反擊並吸走 MP
  openDomain(ev) { this.domainWait = false; this.domain = this.round + 1; ev.push({ t:'domain', u:this.boss, on:true }, { t:'msg', text:'「審判領域」展開！用攻擊魔法會遭到反擊，並被吸走 MP！' }); if (!this.domainSeen) { this.domainSeen = 1; ev.push({ t:'msg', text:'改用物理攻擊、防禦或連攜技，撐到下一回合結束！' }); } }
  judged(u, ev) { const b = this.boss; if (u.hp <= 0 || b.hp <= 0) return; ev.push({ t:'judge', u:b, ts:[u] }); this.hit(b, u, { elem:'暗', pow:1.75, magic:1, ranged:1 }, ev); const v = Math.min(u.mp, Math.ceil(u.mmp * .5)); if (v > 0) { u.mp -= v; ev.push({ t:'drain', u, v, mp:u.mp }); } }
  cost(u, s, dbl) { return Math.ceil(SKILLS[s].mp * (dbl ? 1.5 : 1)); }
  canOvercast(u, c) { return u.hp > c * 2; }
  shielded(d) { return !!d.aegis && this.enemies.some(e => e.key === d.aegis && e.hp > 0); }
  heal(d, v, ev) { v = Math.min(Math.round(v), d.mhp - d.hp); if (v <= 0) return; d.hp += v; ev.push({ t:'heal', u:d, v, hp:d.hp }); }
  revive(d, r, ev) { d.hp = Math.ceil(d.mhp * r); d.ero = 0; d.chain = 0; d.guard = false; ev.push({ t:'revive', u:d, hp:d.hp }); }
  addEro(u, ev, self) {
    if (!self && (u.ward || u.resist)) { if (!u.ward) u.resist = 0; ev.push({ t:'warded', u }); return; }
    u.ero = Math.min(3, u.ero + 1); ev.push({ t:'ero', u, ero:u.ero }); }
  hit(a, d, o, ev) {
    if (d.hp <= 0) return;
    if (a.blind && this.rng() < .4) { ev.push({ t:'miss', u:d }); return; }
    const magic = o.magic; let atk = magic ? a.mag : a.atk;
    if (a.rally) atk *= 1.25;
    const aegis = this.shielded(d), plate = aegis || d.modes && !d.broken && d.mode === (magic ? 'mag' : 'phys'); // 裝甲模式擋下同類攻擊
    let def = (magic ? d.mdf : d.def) * (1 - .1 * d.ero) * (d.soft ? .65 : 1) * (o.pierce ? .5 : 1);
    const veil = d.veil > 0 && !d.broken;
    let v = Math.max(3, atk * 2 * o.pow - def) * (.92 + this.rng() * .16);
    if (!magic && !o.ranged) { if (a.side === 'hero' && a.row === 1) v *= .5; if (d.side === 'hero' && d.row === 1) v *= .7; }
    if (d.guard) v *= .5; if (d.taunt) v *= .65; if (d.bulwark) v *= .7; if (plate) v *= aegis ? .04 : .22; if (veil) v *= .3;
    const crit = a.side === 'hero' && o.crit && this.rng() < o.crit; if (crit) v *= 1.5;
    const weak = d.side === 'enemy' && d.weak.includes(o.elem);
    if (d.broken) v *= 1.5;
    v = Math.max(1, Math.round(v)); const fl = d === this.boss && ENEMIES[d.key].floor ? Math.ceil(d.mhp * ENEMIES[d.key].floor) : 0; if (fl && !o.release) v = Math.min(v, Math.max(0, d.hp - fl)); d.hp = Math.max(0, d.hp - v);
    const e = { t:'dmg', a, u:d, v, elem:o.elem, weak, hp:d.hp, magic, crit, plate, aegis, block:!!(d.guard || d.taunt || d.bulwark || plate) };
    if (weak && !this.known[d.key].includes(o.elem)) this.known[d.key].push(o.elem);
    let broke = false; if (veil && weak && --d.veil === 0) this.veilGone = 1;
    if ((weak || o.brk) && !plate && !d.broken && d.shield > 0) { d.shield--; if (!d.shield) broke = true; }
    e.shield = d.shield; if (veil) e.veil = d.veil; ev.push(e); if (this.veilGone) { this.veilGone = 0; ev.push({ t:'msg', text:'蒼白的護盾碎裂了！' }); }
    if (d.side === 'hero') this.addLp(5, ev); else d.last = PHYS.includes(o.elem) ? d.last : o.elem;
    if (d.hp <= 0) { ev.push({ t:'die', u:d }); if (d.part) ev.push({ t:'msg', text:d.part }); return; }
    if (broke) { d.broken = true; if (d.modes && d.scan && o.elem === '雷') { d.stun = 1; ev.push({ t:'msg', text:'看準模式切換的瞬間，雷電貫穿了核心迴路！' }); } if (d.ph) { d.ph = null; ev.push({ t:'phantom', u:d, off:1 }, { t:'msg', text:'幻影隨著 BREAK 一起消散了！' }); } if (d.charging) { d.charging = false; ev.push({ t:'charge', u:d, on:false }); } this.queue = this.queue.filter(x => x !== d); ev.push({ t:'break', u:d }); this.addLp(15, ev); }
    if (d === this.boss && ENEMIES[d.key].domain) { const n = Math.floor((1 - d.hp / d.mhp) * 4 + 1e-6); if (n > this.domainN) { this.domainN = n; if (d.broken) this.domainWait = true; else this.openDomain(ev); } }
    if (d === this.boss && ENEMIES[d.key].phase && !this.phase2 && d.hp < d.mhp * ((ENEMIES[d.key].phase || {}).at || .5)) {
      this.phase2 = true; const D = ENEMIES[d.key]; ev.push({ t:'phase', u:d, big:D.phase.big }, { t:'msg', text:D.phase.text });
      if (D.phase.rage) { d.atk *= D.phase.rage; d.mag *= D.phase.rage; d.def *= D.phase.soft; d.mdf *= D.phase.soft; }
      for (let i = 0; D.call && i < 2 && this.enemies.filter(e => e.key === D.call && e.hp > 0).length < 2; i++) ev.push({ t:'spawn', u:this.addEnemy(D.call), i });
      if (d.charge && d.charge.late) d.turns = d.charge.every - 2;
      if (D.phase.tip) ev.push({ t:'msg', text:D.phase.tip });
    }
  }
  // 終章頭目：依 HP 進入下一階段；降到底線時由萊恩的「星紋解放」終結
  staged(ev) {
    const d = this.boss, D = d && ENEMIES[d.key]; if (!D || !D.phases || d.hp <= 0) return;
    const P = D.phases[this.stage]; if (P && d.hp <= d.mhp * P.at) { this.stage++; d.acts = P.acts; d.turns = 0; ev.push({ t:'phase', u:d, big:P.big }, { t:'msg', text:P.text });
      if (P.void) { this.void = P.void + 1; for (const h of [...this.heroes, ...this.bench]) h.mp = 0; this.lp = 100; ev.push({ t:'void', on:true, us:this.heroes }, { t:'lp', lp:100 }, { t:'msg', text:P.tip }); } }
    if (!this.finale && this.stage >= D.phases.length && d.hp <= Math.ceil(d.mhp * D.floor)) { this.finale = true; let r = this.heroes.find(h => h.id === 'ryan'); if (r.hp <= 0) this.revive(r, .5, ev); r.ero = 0; d.charging = false; this.queue = [r]; ev.push({ t:'finale', u:r }); }
  }
  restoreMp(u, r, ev) { if (this.void) return; const v = Math.min(Math.ceil(u.mmp * r), u.mmp - u.mp); u.mp += v; if (v > 0) ev.push({ t:'mp', u, v, mp:u.mp }); }
  act(u, c) { const ev = this.act1(u, c); this.staged(ev); return ev; }
  act1(u, c) {
    const dom = this.domain && this.boss && !this.boss.broken, ev = this.act0(u, c), mg = c.type === 'attack' ? !!HEROES[u.id].cast : c.type === 'skill' && !!SKILLS[c.skill].magic;
    if (dom && this.domain && mg && ev.some(e => e.t === 'dmg' && e.u === this.boss)) this.judged(u, ev); return ev;
  }
  act0(u, c) {
    const ev = []; if (c.type !== 'attack' && c.type !== 'item') u.chain = 0;
    if (c.type === 'release') { const d = this.boss; ev.push({ t:'release', u, d }); for (let i = 0; i < 12; i++) ev.push({ t:'chaincut', u:d, n:11 - i }); d.hp = 0; ev.push({ t:'freed', u:d }); return ev; }
    if (c.type === 'swap') { // 消耗這一回合，換待機隊員上場
      const n = c.unit, i = this.heroes.indexOf(u); this.heroes[i] = n; this.bench[this.bench.indexOf(n)] = u; u.guard = n.guard = false; u.taunt = 0; this.queue = this.queue.filter(x => x !== u); this.preview = this.preview.map(x => x === u ? n : x); ev.push({ t:'swap', u, n, i }); return ev;
    }
    if (c.type === 'combo') {
      const k = COMBOS[c.combo]; this.lp = 0; ev.push({ t:'combo', combo:c.combo, us:k.who.map(id => this.hero(id)), name:k.name, ts:k.target === 'enemies' ? this.alive('enemy') : [c.target] }, { t:'lp', lp:0 });
      if (c.combo === 'ember') { const g = this.hero('garren'), r = this.hero('ryan'); for (const t of this.alive('enemy')) this.hit(g, t, { elem:'火', pow:1.5, pierce:1, ranged:1 }, ev); for (const t of this.alive('enemy')) this.hit(r, t, { elem:'斬', pow:1.7, pierce:1, ranged:1 }, ev); }
      else if (c.combo === 'dawn') { const s = this.hero('silas'), h = this.hero('sophia'); for (const t of this.alive('enemy')) this.hit(s, t, { elem:'暗', pow:1.7, ranged:1 }, ev); for (const t of this.alive('enemy')) { this.hit(h, t, { elem:'光', pow:1.7, magic:1 }, ev); if (t.hp > 0) { t.blind = 2; t.soft = 2; } } ev.push({ t:'debuff', us:this.alive('enemy') }); }
      else if (c.combo === 'vow') { const r = this.hero('ryan'), a = this.hero('alice'); for (const [w, e, p] of [[r, '斬', 1.15], [a, '光', 1.15], [r, '斬', 1.15], [a, '光', 1.15], [r, '光', 1.9]]) this.hit(w, c.target, { elem:e, pow:p, pierce:1, ranged:1 }, ev); this.alive('hero').forEach(h => this.heal(h, h.mhp * .15, ev)); }
      else { const l = this.hero('liya'), r = this.hero('ryan'); for (let i = 0; i < 3; i++) this.hit({ ...l, mag:(l.mag + r.atk) * .62 }, c.target, { elem:this.rng() < .5 ? '冰' : '雷', pow:1.35, magic:1, brk:1 }, ev); }
    } else if (c.type === 'attack') {
      const H = HEROES[u.id], K = CHAIN[u.id], mg = !!H.cast, n = u.chain, crit = H.crit || .1; u.chain = (n + 1) % 3;
      ev.push({ t:'use', u, name:n === 2 ? K.n : n ? '攻擊・二連' : '攻擊', skill:'attack', chain:n, ts:[c.target] });
      if (n < 2) this.hit(u, c.target, { elem:H.atkElem, pow:(n ? 1.2 : 1) * (mg ? .72 : 1), magic:mg, crit }, ev);
      else for (const [elem, pow] of K.hits) this.hit(u, c.target, { elem, pow, magic:mg, crit, brk:K.brk }, ev);
      if (n === 2 && K.heal) { const l = this.alive('hero').reduce((a, b) => b.hp / b.mhp < a.hp / a.mhp ? b : a); this.heal(l, u.mag * K.heal, ev); }
      ev.push({ t:'chain', u, n:u.chain }); this.restoreMp(u, n === 2 ? .15 : .1, ev); this.addLp(n === 2 ? 8 : 4, ev);
    } else if (c.type === 'guard') { u.guard = true; ev.push({ t:'use', u, name:'防禦', still:true }); this.restoreMp(u, .15, ev);
    } else if (c.type === 'item') {
      const it = ITEMS[c.item], d = c.target; ev.push({ t:'use', u, name:it.name, still:true });
      if (it.revive) { if (d.hp <= 0) this.revive(d, it.revive, ev); }
      if (it.hp && d.hp > 0) { const v = Math.min(it.hp, d.mhp - d.hp); d.hp += v; ev.push({ t:'heal', u:d, v, hp:d.hp }); }
      if (it.mp && this.void) ev.push({ t:'msg', text:'星露的光被星核吸走了，沒有效果！' });
      if (it.mp && !this.void) { const v = Math.min(it.mp, d.mmp - d.mp); d.mp += v; ev.push({ t:'mp', u:d, v, mp:d.mp }); }
      if (it.cure) { d.ero = 0; ev.push({ t:'cure', u:d }); }
    } else if (c.type === 'skill') {
      const s = SKILLS[c.skill], cost = this.cost(u, c.skill, c.double);
      ev.push({ t:'use', u, name:(c.double ? '雙重・' : '') + s.name, magic:s.magic, elem:s.elem, still:!s.elem, skill:c.skill, ts:s.target === 'enemies' ? this.alive('enemy') : [c.target] });
      if (u.mp >= cost) { u.mp -= cost; ev.push({ t:'cost', u, mp:u.mp, hp:u.hp }); }
      else { u.hp -= cost * 2; ev.push({ t:'overcast', u, v:cost * 2, mp:u.mp, hp:u.hp }); this.addEro(u, ev, 1); }
      if (s.revive) for (const d of this.heroes) if (d.hp <= 0) this.revive(d, s.revive, ev);
      if (s.heal) { for (const d of s.target === 'party' ? this.alive('hero') : [c.target]) { this.heal(d, u.mag * s.heal, ev); if (s.cure && d.ero) { d.ero = 0; ev.push({ t:'cure', u:d }); } } }
      else if (s.buff === 'ward') { this.alive('hero').forEach(h => h.ward = 4); ev.push({ t:'buff', us:this.alive('hero'), text:'庇護' }); }
      else if (s.buff === 'rally') { this.alive('hero').forEach(h => h.rally = 4); ev.push({ t:'buff', us:this.alive('hero'), text:'攻擊提升' }); }
      else if (s.buff === 'order') { this.alive('hero').forEach(h => { h.rally = Math.max(h.rally, 3); h.bulwark = 3; }); ev.push({ t:'buff', us:this.alive('hero'), text:'攻守提升' }); }
      else if (s.buff === 'bulwark') { this.alive('hero').forEach(h => h.bulwark = 3); ev.push({ t:'buff', us:this.alive('hero'), text:'守護' }); }
      else if (s.buff === 'insight') { for (const e of this.alive('enemy')) { this.known[e.key] = [...e.weak]; if (e.modes) { e.scan = 3; ev.push({ t:'mode', u:e, mode:e.mode, next:e.nextMode, quiet:1 }); } if (ENEMIES[e.key].flux) { e.scan = 3; ev.push({ t:'flux', u:e, elem:e.elem, weak:e.weak, next:ENEMIES[e.key].flux[e.fxn][0], quiet:1 }); } } ev.push({ t:'insight', us:this.alive('enemy') }); }
      else if (s.buff === 'taunt') { u.taunt = 3; ev.push({ t:'buff', us:[u], text:'鐵壁' }); }
      else {
        const hits = (s.hits || 1) * (c.double ? 2 : 1), pow = s.pow * (c.double ? .68 : 1);
        const ts = s.target === 'enemies' ? this.alive('enemy') : [c.target];
        for (let i = 0; i < hits; i++) for (const t of ts) this.hit(u, t, { elem:s.elem, pow, magic:s.magic, ranged:s.magic || s.ranged }, ev);
        if (s.steal) { const d = c.target; if (!d.steal) ev.push({ t:'msg', text:'已經沒有東西可偷了。' }); else if (this.bondLv('silas') >= 3 || this.rng() < .65) { ev.push({ t:'steal', u:d, item:d.steal }); d.steal = null; } else ev.push({ t:'msg', text:'沒能得手！' }); }
      }
    }
    return ev;
  }
  pickTarget() {
    const hs = this.alive('hero'), tk = hs.find(h => h.taunt); if (tk) return tk;
    const f = hs.filter(h => !h.row), b = hs.filter(h => h.row);
    const g = !f.length ? b : !b.length ? f : this.rng() < .65 ? f : b;
    return g[Math.floor(this.rng() * g.length)];
  }
  enemyAct(u) {
    const ev = []; u.turns++; if (u.blind) u.blind--; if (u.soft) u.soft--;
    if (u.charge && (!u.charge.late || this.phase2) && !u.charging && u.turns % u.charge.every === 0) { u.charging = true; ev.push({ t:'charge', u, on:true }, { t:'msg', text:`${u.name}正在積蓄力量……（防禦，或以 BREAK 打斷！）` }); return ev; }
    const PH = ENEMIES[u.key].phantoms;
    if (PH && u.ph) { const p = u.ph; u.ph = null; ev.push({ t:'phantom', u, off:1, img:p.img, cast:1 }); this.strike(u, { ...p.a, n:`幻影・${p.a.n}` }, ev); if (p.veil) { u.veil = p.veil; ev.push({ t:'veil', u, n:p.veil }); } if (this.result()) return ev; }
    else if (PH && u.turns % 3 === 1) { u.phn = (u.phn ?? -1) + 1; u.ph = PH[u.phn % PH.length]; ev.push({ t:'phantom', u, img:u.ph.img, name:u.ph.n }, { t:'msg', text:u.ph.tip }); }
    const sum = u.acts.reduce((a, x) => a + x.w, 0); let r = this.rng() * sum, a = u.acts[0];
    for (const x of u.acts) { r -= x.w; if (r <= 0) { a = x; break; } }
    if (u.charging) { u.charging = false; a = u.charge; ev.push({ t:'charge', u, on:false }); }
    if (a.heal) { const d = this.boss && this.boss.hp > 0 ? this.boss : this.alive('enemy').reduce((p, q) => q.hp / q.mhp < p.hp / p.mhp ? q : p); ev.push({ t:'use', u, name:a.n, still:true, foe:1 }); this.heal(d, Math.min(d.mhp * a.heal, 200), ev); return ev; }
    let ts = a.all ? this.alive('hero') : [this.pickTarget()];
    if (!a.all && ts[0].id === 'ryan' && ts[0].hp < ts[0].mhp / 2 && this.bondLv('garren') >= 3 && this.hero('garren') && this.rng() < .4) { ts = [this.hero('garren')]; ev.push({ t:'cover', u:ts[0] }); }
    if (a.mirror) a = { ...a, e:u.last || '暗' }; if (a.fluxe || a.alte) a = { ...a, e:u.elem };
    ev.push({ t:'use', u, name:a.n + (a.mirror || a.fluxe ? `・${a.e}` : ''), magic:a.m, elem:a.e, foe:1, all:a.all, ts });
    this.land(u, a, ts, ev); return ev;
  }
  strike(u, a, ev) { const ts = a.all ? this.alive('hero') : [this.pickTarget()]; ev.push({ t:'use', u, name:a.n, magic:a.m, elem:a.e, foe:1, all:a.all, ts, ghost:1 }); this.land(u, a, ts, ev); }
  land(u, a, ts, ev) {
    for (const t of ts) {
      for (let i = 0; i < (a.h || 1); i++) this.hit(u, t, { elem:a.e || '斬', pow:a.p, magic:a.m, ranged:a.m }, ev);
      if (t.hp > 0 && (a.ero || (u.boss && this.phase2 && ENEMIES[u.key].erode))) for (let i = 0; i < (a.ero || 1); i++) this.addEro(t, ev);
    }
  }
  rewards() { return this.enemies.reduce((r, e) => { const d = ENEMIES[e.key]; r.exp += d.exp; r.gold += d.gold; return r; }, { exp:0, gold:0 }); }
  // 戰鬥結束：寫回隊伍狀態（倒下者以 1 HP 起身）
  commit() { [...this.heroes, ...this.bench].forEach(u => { u.ref.hp = Math.max(1, u.hp); u.ref.mp = u.mp; }); }
}

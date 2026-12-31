'use strict';
// ===== 第 4 章：沉沒地脈與巨人熔爐（劇情、居民、機關）=====
const CH4_ASSETS = ['bg_mine','bg_forge','bg_hall','mural1','mural2','mural3','dwarfhouse','p_balin','hammerarm','furnacearm','f_aurox_l','f_aurox_r','o4_anvil','o4_beam','o4_bigfurn','o4_bigfurnOn','o4_cart','o4_crystal4','o4_door4','o4_lever','o4_lpipe','o4_lpipeIce','o4_mural','o4_mural1','o4_mural2','o4_mural3','o4_pillar','o4_stele','o4_stone','o4_toy']
  .concat(...['beetle','ghost','imp','spider','sentry','worm','aurox'].map(k => [k, 'm_' + k, 'f_' + k]));
Object.assign(FACE, { 巴林:'p_balin', 矮人長老:'p_balin' });
Object.assign(WALK, {
  balin:     { style:'slick', hair:'#dfe2ea', skin:'#d8a884', top:'#6e7688', arm:'#6e7688', glove:'#5a3a28', leg:'#4a3a34', boot:'#2e221e', beard:'#f2f2f6', neck:'#a02a2a', strap:'#7a4a28', wide:1, small:1 },
  dwarfsmith:{ style:'scarf', hair:'#a04a28', skin:'#d89a74', top:'#5a5e6c', arm:'#d89a74', glove:'#4a3428', leg:'#4a3a34', boot:'#2e221e', hood:'#a8623a', beard:'#b8582c', apron:'#6e4a34', wide:1, small:1 },
  dwarfshop: { style:'scarf', hair:'#c08a48', skin:'#e4b08c', top:'#3e6a5a', arm:'#3e6a5a', glove:'#e4b08c', leg:'#34584c', boot:'#2e221e', hood:'#d8a03a', apron:'#e0d0a8', robe:1, wide:1, small:1 },
  dwarfwoman:{ style:'scarf', hair:'#8a5a3a', skin:'#e8b490', top:'#7a4a68', arm:'#7a4a68', glove:'#e8b490', leg:'#683e58', boot:'#2e221e', hood:'#e0d8d0', apron:'#d8ccc0', robe:1, wide:1, small:1 },
  dwarfguard:{ style:'helm', hair:'#a87848', skin:'#1c1618', top:'#8a6a48', arm:'#a87848', glove:'#4a3a30', leg:'#5a4a40', boot:'#2e221e', pad:'#c89a60', strap:'#5a2a22', beard:'#7a5a40', wide:1, small:1 },
  dwarfkid:  { style:'short', hair:'#c86a34', skin:'#f0be98', top:'#4a7a98', arm:'#4a7a98', glove:'#f0be98', leg:'#5a4a40', boot:'#2e221e', neck:'#e0b050', small:1 },
  foreman:   { style:'helm', hair:'#8ab0c8', skin:'#2a4a60', top:'#7aa0b8', arm:'#8ab4cc', glove:'#a8d0e4', leg:'#6a90a8', boot:'#58809a', beard:'#c8e4f0', strap:'#e8d08a', wide:1, small:1 }
});
const tags4 = () => ['tg1', 'tg2', 'tg3'].filter(F).length, bps = () => ['bp1', 'bp2', 'bp3'].filter(F).length, murals = () => ['mu1', 'mu2', 'mu3'].filter(F).length;
const objective4 = () => F('clear4') ? '第 4 章已完成' : !F('metBalin') ? (field.m.id === 'hold' ? '找矮人長老巴林談談' : !F('pp1') ? '讓莉亞凍結岩漿管線，打通礦坑的路' : !F('pz1') ? '把石塊推上壓力板，打開石門' : !F('pp2') ? '找到東側管線，讓擋路的岩漿冷卻' : '往礦坑東側前進') : !F('pp3') ? (F('pz2') ? '凍結北側的岩漿管線' : '在鍛造廠尋找通往大熔爐的路') : !F('gate4') ? (F('pp4') && F('pp5') ? '用矮人鑰匙打開北側的大門' : `凍結碑文廳大門兩側的管線（${['pp4', 'pp5'].filter(F).length}/2）`) : !F('truth') ? `查看初代碑文廳的壁畫（${murals()}/3）` : !F('sword') ? '回到鍛造廠的大熔爐' : !F('dstar') ? '用重鑄的佩劍打開碑文廳深處的門' : !F('boss4') ? '前往碑文廳最深處' : '解讀最後一塊碑文';

// ----- 推石 -----
const CLACK = pz => { const E = field.m.ents, ps = E.filter(e => e.kind === 'plate' && e.pz === pz); return ps.filter(p => E.some(s => s.kind === 'stone' && s.x === p.x && s.y === p.y)).length === ps.length; };
function pushStone(f, e, dir) {
  if (F(e.pz) || e.sliding) return false; const [dx, dy] = DIRV[dir], X = e.x + dx, Y = e.y + dy, Z = e.zone;
  if (X < Z[0] || Y < Z[1] || X > Z[2] || Y > Z[3] || f.m.at(X, Y) || f.m.ents.some(o => o.kind === 'foe' && !o.gone && Math.abs(o.px - X * T - 8) < 12 && Math.abs(o.py - Y * T - 10) < 12)) { if (clock - (f.pushNo || 0) > .8) { f.pushNo = clock; AU.sfx('no'); } return false; }
  f.m.block(e.x, e.y, 1, 1, 0); e.x = X; e.y = Y; f.m.block(X, Y, 1, 1, 2); e.sliding = 1; AU.sfx('block');
  (async () => { const x0 = e.px, y0 = e.py; for (let i = 1; i <= 6; i++) { e.px = x0 + dx * T * i / 6; e.py = y0 + dy * T * i / 6; await wait(33); } e.sliding = 0; if (field === f && CLACK(e.pz) && !F(e.pz)) run(() => (field.m.ch5 ? CH5 : CH4).solved(e.pz)); })(); return true;
}
// 朝石塊持續走就會推動
function pushHold(f) {
  const k = ['down', 'left', 'right', 'up'].findIndex(n => held.has(n)), sx = f.x, sy = f.y - 2;
  if (k >= 0 && !f.moving) { const [dx, dy] = DIRV[k], X = Math.floor((sx + dx * 12) / T), Y = Math.floor((sy + dy * 12) / T), e = f.m.ents.find(o => o.kind === 'stone' && o.x === X && o.y === Y); if (e && !e.sliding) { if (f.pushE !== e || f.pushK !== k) { f.pushE = e; f.pushK = k; f.pushT = clock; } else if (clock - f.pushT > .28) { f.pushE = null; pushStone(f, e, k); } } else f.pushE = null; } else f.pushE = null;
}
function resetStones(pz) { const O = MAPS[field.m.id]().ents; for (const e of field.m.ents) if (e.kind === 'stone' && e.pz === pz) field.m.block(e.x, e.y, 1, 1, 0); for (const e of field.m.ents) if (e.kind === 'stone' && e.pz === pz) { const o = O.find(x => x.id === e.id); e.x = o.x; e.y = o.y; e.px = e.x * T + 8; e.py = e.y * T + 14; field.m.block(e.x, e.y, 1, 1, 2); } }

// ----- 壁畫：以整張畫面呈現 -----
async function mural(img, ...lines) { const back = scene; await fade(1, .5); scene = { t:0, k:0, update(dt) { this.t += dt; this.k += ((ui.length ? 1 : 0) - this.k) * Math.min(1, dt * 3); }, key() {}, draw() { const g = G2, k = this.k, z = 1.03 - k * .34, w = Math.round(VW * z), h = Math.round(VH * z), x = Math.round((VW - w) / 2), y = Math.round((VH - h) / 2 * (1 - k) + 3 * k); g.fillStyle = '#0a0c20'; g.fillRect(0, 0, VW, VH); g.imageSmoothingEnabled = false; if (k > .02) { g.fillStyle = '#8a6a48'; g.fillRect(x - 3, y - 3, w + 6, h + 6); } if (IMG[img]) g.drawImage(IMG[img], x, y, w, h); const q = g.createRadialGradient(240, 125, 140, 240, 125, 330); q.addColorStop(0, 'rgba(10,10,30,0)'); q.addColorStop(1, 'rgba(10,10,30,.6)'); g.fillStyle = q; g.fillRect(0, 0, VW, VH); } }; await fade(0, .6); await wait(1500); await talk(...lines); await wait(500); await fade(1, .5); scene = back; await fade(0, .4); }

// ----- 機關 -----
async function interact4(e) {
  const id = e.id, f = field;
  if (e.kind === 'stone') return F(e.pz) ? say('', '石塊穩穩地壓在壓力板上。') : void pushStone(f, e, f.dir);
  if (e.kind === 'flow') return say('', e.cold ? '冷卻的岩漿凝成了黑色的岩石，可以踩過去。' : '滾燙的岩漿擋住了去路。附近應該有供應岩漿的管線。');
  if (e.img === 'lever') { if (F(e.pz)) return say('', '拉桿已經卡死了。'); if (await ask('', '生鏽的拉桿。似乎可以讓石塊回到原位。', ['拉下拉桿', '離開']) !== 0) return; AU.sfx('block'); f.quake = .4; await fade(1, .25); resetStones(e.pz); await fade(0, .25); return; }
  if (e.img === 'lpipe') {
    if (F(id)) return say('', '管線結了一層厚厚的冰。'); if (id === 'pp1' && !F('pipeSeen')) { S.flags.pipeSeen = 1; await talk(['賽拉斯', '這根管子燙得能煎蛋。裡面流的是岩漿？'], ['莉亞', '矮人把岩漿當成動力在用。只要從這裡把它凍住，下游就會凝固。']); }
    if (await ask('', '岩漿在管線裡低沉地流動。', ['讓莉亞凍結管線', '離開']) !== 0) return; f.emote('✦', null, '#4a90e0'); AU.sfx('冰'); await wait(600); AU.sfx('glass'); flashT = .15; f.quake = .5; S.flags[id] = 1; await wait(350);
    for (const x of f.m.ents) if (x.pipe === id) { x.cold = true; f.m.block(x.x, x.y, x.w, x.h, 0); } toast(id === 'pp4' || id === 'pp5' ? `大門的岩漿壓力下降了（${['pp4', 'pp5'].filter(F).length}/2）` : '擋路的岩漿冷卻凝固了');
    if (id === 'pp3') await talk(['蘇菲亞', '南邊的岩漿河安靜下來了。應該可以走過去。'], ['莉亞', '再凍兩根，我就要跟你們收冰塊錢了。']); if (F('pp4') && F('pp5') && !F('gate4')) await talk(['萊恩', '兩邊的管線都停了。艾莉絲的鑰匙，應該就是用在那扇門上。']); saveGame(); return;
  }
  if (e.kind === 'illu') { f.emote('✦', null, '#d8a030'); AU.sfx('buff'); flashT = .15; await wait(600); e.gone = true; S.flags[id] = 1; f.m.block(e.x, e.y, e.w, e.h, 0); return toast('幻影牆消失了'); }
  if (e.img === 'tag') { e.gone = true; S.flags[id] = 1; f.m.block(e.x, e.y, 1, 1, 0); AU.sfx('item'); toast(`找到礦工名牌（${tags4()}/3）`); if (!F('qTag') && tags4() === 1) await talk(['萊恩', '銅製的名牌。上面的名字還看得清楚。……應該有人在等它回去。']); return; }
  if (e.img === 'toy') { e.gone = true; S.flags[id] = 1; f.m.block(e.x, e.y, 1, 1, 0); AU.sfx('item'); toast('找到發條老鼠'); return talk(['賽拉斯:shock', '它剛剛自己動了一下。'], ['莉亞:smile', '尾巴是發條。手藝真好，連鬍鬚都有六根。']); }
  if (e.img === 'bp') { e.gone = true; S.flags[id] = 1; f.m.block(e.x, e.y, 1, 1, 0); AU.sfx('item'); toast(`找到殘破的藍圖（${bps()}/3）`);
    if (bps() === 1) await talk(['莉亞', '齒輪、鍋爐、活塞……奇怪，這張圖上沒有任何一條星紋迴路。'], ['賽拉斯', '沒有星紋的機器？那要靠什麼動？'], ['莉亞:shock', '……水。燒開的水。這個人是天才。巴林一定知道這是誰畫的。']); else if (bps() === 3) await talk(['莉亞', '三張都齊了。拿回去給巴林看。這東西說不定比一整座星紋礦還值錢。']); return; }
  if (e.img === 'mural') return CH4.mural(id);
  if (id === 'furn4') return F('truth') && !F('sword') ? CH4.reforge() : say('', F('sword') ? '大熔爐裡燒著清澈的藍色火焰。' : '古老的大熔爐。爐火燒了三百年，沒有人添過一塊煤。');
  if (id === 'stele') return F('boss4') ? CH4.ending() : null;
  if (id === 'dm1') return say('', '厚重的石門。門邊的齒輪連向房間裡的兩塊壓力板。'); if (id === 'df1') return say('', '厚重的石門。門邊的齒輪連向房間裡的三塊壓力板。');
  if (id === 'dh1') return talk(['矮人守衛', '鍛造廠不准外人進去。想過去，先問過巴林長老。']);
  if (id === 'df2') { if (await ask('', '鐵柵門上掛著一把矮人鎖。', ['讓賽拉斯開鎖', '離開']) !== 0) return; AU.sfx('move'); await wait(500); AU.sfx('ok'); await wait(250); openDoor(e); return talk(['賽拉斯:smile', '七道簧片，外加一個假鎖孔。矮人真懂得尊重小偷。']); }
  if (id === 'gate4') return CH4.gate(e);
  if (id === 'dstar') { if (!F('sword')) return say('', F('truth') ? '門中央有一道細長的凹槽，寬度剛好容得下一把劍。還不到時候。' : '門上刻著一把沒有紋飾的劍，沒有把手，也沒有鎖孔。'); f.emote('✦', null, '#d8a030'); await talk(['', '（萊恩把破曉無紋插入凹槽。劍身的晨光沿著石門的刻紋，一寸一寸亮了起來。）']); f.quake = .8; openDoor(e); return talk(['巴林', '裡頭是歷代長老都不敢進去的地方。祖訓只有一句：「門後的巨人，只認得鑄造者的罪。」'], ['蓋倫', '把該帶的都帶齊。老夫的膝蓋告訴我，裡面有大傢伙。']); }
}

// ----- 居民 -----
const inn4Rest = async () => { await fade(1); healAll(); S.dead = {}; S.flags.gifted = 0; saveGame(); AU.sfx('heal'); await wait(700); await fade(0); toast('體力完全恢復，進度已儲存'); };
Object.assign(NPC, {
  async balin() {
    if (!F('metBalin')) return CH4.meet();
    if (bps() === 3 && !F('steamDone')) { S.flags.steamDone = S.flags.steamcore = S.flags.qSteam = 1; await talk(['巴林', '……這筆跡。你們在哪裡找到的？'], ['萊恩', '散落在礦坑、鍛造廠和碑文廳。是同一個人藏的嗎？'], ['巴林', '是我女兒，芙蕾雅。她說矮人不該再靠星塵吃飯，畫了一台只燒水的機器。長老會笑了她三天。'], ['巴林', '帶頭笑的人，是我。'], ['莉亞', '這個設計能用。冬天可以供暖，可以抽水，也可以推磨。整個灰燼村都不必再買星紋石。'], ['萊恩', '如果有一天聖火真的熄了，這張圖能救很多人。'], ['巴林', '那就由你們帶走。讓它在上面的世界轉起來。她會很高興的，那孩子最喜歡讓我認輸。']); AU.sfx('item'); toast('獲得「無魔力蒸汽核心圖紙」'); addBond('liya', 5); addBond('silas', 2); addBond('garren', 1); giveItem('megaether', 2); saveGame(); return; }
    if (F('truth') && !F('sword')) return talk(['巴林', '你們的臉色……看到了，是吧。去大熔爐吧，孩子。我隨後就到。']);
    if (!F('qSteam')) { S.flags.qSteam = 1; await talk(['巴林', '對了，路上要是撿到畫著齒輪的藍圖，替我收著。一共三張，我女兒藏的。'], ['巴林', '她跟我賭氣，說等我找齊了，才肯承認我是她爹。……我找了二十年，腿先不行了。']); return toast('接下委託：芙蕾雅的藍圖'); }
    await say('巴林', F('steamDone') ? '昨晚我照著圖燒了一壺水。蓋子跳起來的時候，我這個老頭子哭得像個小娃兒。' : F('gate4') ? '壁畫上的罪，有一半是我們矮人的。別只怪你的祖先。' : bps() ? `藍圖找到 ${bps()} 張了？還差 ${3 - bps()} 張。她小時候最愛躲在別人看不見的地方。` : '鍛造廠在東北邊的石門後面。凍住管線，熄了岩漿，路自然就通了。');
  },
  async smith4() { await say('矮人鐵匠', F('sword') ? '讓我看看那把劍……沒有一條星紋，卻在發光。巴林那老傢伙，還是比我強。' : '隕鐵打的，三百年不生鏽。上面那些王國鐵匠的東西，我們拿來攪湯。'); await shop('隕鐵武器鋪', ['ryan4', 'garren4', 'liya4', 'silas4', 'sophia4'], true); },
  async shop4() { await say('矮人雜貨商', '外面的客人！上一個還是我奶奶那一輩的事。星火餘燼要不要？人倒下了也叫得回來。'); await shop('地底雜貨', ['potion', 'hipotion', 'ether', 'megaether', 'phoenix', 'herb', 'ration', 'mead', 'page', 'dice', 'candle']); },
  async inn4() { const c = await ask('矮人婦人', '石床很硬，不過底下有地熱，躺一晚腰就不痛了。', ['休息（40 G）', '不用了']); if (c !== 0) return; S.gold = Math.max(0, S.gold - 40); await inn4Rest(); },
  async nori() {
    if (F('toyDone')) return say('矮人小孩', '蹦蹦今天跑了三圈！巴林爺爺說，它不用星塵也能動，比大人的機器厲害！');
    if (F('toy')) { S.flags.toyDone = S.flags.qToy = 1; await talk(['矮人小孩', '蹦蹦！！你們在哪裡找到它的？'], ['蘇菲亞:smile', '它躲在一面假的牆後面。是不是在跟你玩捉迷藏？'], ['矮人小孩', '是芙蕾雅姊姊做給我的。她說等蹦蹦的發條轉滿一百圈，她就回來了。'], ['萊恩', '……現在轉到幾圈了？'], ['矮人小孩', '九十七！這個給你們，是我挖到最亮的石頭換的！']); S.gold += 500; toast('獲得 500 金幣'); giveItem('phoenix', 1); addBond('sophia', 3); addBond('silas', 2); return; }
    if (!F('qToy')) { S.flags.qToy = 1; await talk(['矮人小孩', '你們有看到蹦蹦嗎？它是一隻銅做的老鼠，會自己跑。'], ['矮人小孩', '它跑進鍛造廠北邊的房間，然後就……穿過牆壁不見了。真的！大人都不信。'], ['蘇菲亞', '我相信你。穿得過去的牆，我們見過好幾次了。']); return toast('接下委託：走失的蹦蹦'); }
    await say('矮人小孩', '蹦蹦是在鍛造廠北邊，很熱的那個房間不見的！');
  },
  async guard4() {
    if (F('elite4') && F('qWorm') && !F('wormDone')) { S.flags.wormDone = 1; await talk(['矮人守衛', '熔蟲死了？我們的南坑道封了四十年，就因為那條東西！'], ['蓋倫', '皮是真的厚。老夫的鎚子到現在還是燙的。'], ['矮人守衛', '全聚落的謝意都在這袋子裡。老規矩，矮人不欠債。']); S.gold += 1200; toast('獲得 1200 金幣'); giveItem('hipotion', 4); addBond('garren', 3); addBond('silas', 1); addBond('sophia', 1); return; }
    if (F('metBalin') && !F('qWorm')) { S.flags.qWorm = 1; await talk(['矮人守衛', '長老信你們，我就信你們。那麼，有件事想拜託。'], ['矮人守衛', '礦坑東南邊的大洞裡，盤著一條「吞脈熔蟲」。牠啃的是地脈，再啃下去，聚落遲早會塌。'], ['矮人守衛', '冰最有效，刺進甲縫也行。賞金 1200。']); return toast('接下懸賞：吞脈熔蟲'); }
    await say('矮人守衛', !F('metBalin') ? '地上人！站在原地別動。……巴林長老在鐵匠鋪前面，你們自己去跟他解釋。' : F('wormDone') ? '南坑道今天重新點燈了。四十年來頭一次。' : '熔蟲在礦坑東南邊的大洞。打不過就跑，牠翻身很慢。');
  },
  async foreman() {
    if (F('tagDone')) return say('亡靈工頭', '……點名完畢。全員，下工。');
    if (tags4() === 3) { S.flags.tagDone = S.flags.qTag = 1; await talk(['亡靈工頭', '第十一號。……第二十六號。……第四十號。'], ['亡靈工頭', '都在。都在了。三百年，我每天點名，永遠少三個。'], ['蘇菲亞', '他們等您很久了。請讓我為大家唸一次名字。'], ['', '（蘇菲亞把四十個名字，從頭到尾唸了一遍。礦坑深處，一盞一盞的燈亮起，又靜靜熄滅。）'], ['亡靈工頭', '收工了。丫頭，謝謝妳。這個用不到了，你們拿去。']); S.gold += 700; toast('獲得 700 金幣'); giveItem('phoenix', 2); addBond('sophia', 4); addBond('garren', 3); return; }
    if (!F('qTag')) { S.flags.qTag = 1; await talk(['蘇菲亞:shock', '……這位先生，沒有影子。'], ['亡靈工頭', '點名。第十一號，未到。第二十六號，未到。第四十號，未到。'], ['蓋倫', '坍方的那天，他在數人。數到現在還沒數完。'], ['亡靈工頭', '名牌……找到名牌，就能下工了。兩塊在坑道，一塊讓人帶進了鍛造廠。']); return toast('接下委託：四十人的點名'); }
    await say('亡靈工頭', `……還有人沒到。不能下工。（名牌 ${tags4()}/3）`);
  }
});

// ----- 主線 -----
const CH4 = {
  doors:['dm1', 'df1', 'df2', 'dh1', 'gate4', 'dstar'],
  step(f, tx, ty) {
    if (!f.m.ch4) return null; const id = f.m.id; pushHold(f);
    if (id === 'hall' && F('dstar') && !F('boss4') && ty <= 10) return CH4.boss;
    return null;
  },
  async solved(pz) { const f = field, e = f.m.ents.find(x => x.id === (pz === 'pz1' ? 'dm1' : 'df1')); S.flags[pz] = 1; AU.sfx('ok'); await wait(300); f.quake = .7; openDoor(e); toast('壓力板全部壓下，石門打開了'); await wait(400); await talk(...(pz === 'pz1' ? [['蓋倫:smile', '推石頭就交給老夫……咦，已經推完了？'], ['萊恩', '北邊的石門開了。走吧。']] : [['賽拉斯', '三塊石頭，三塊板子。矮人的鎖，連搬家工人都得會。'], ['蘇菲亞', '門後面好熱。管線應該就在裡面。']])); saveGame(); },
  async begin() {
    S.flags.ch4 = S.flags.lantern = 1; S.night = false; S.dead = {}; S.flags.gifted = 0; healAll(); await fade(1); AU.play('camp');
    await slides(['第 4 章\n\n沉沒地脈與巨人熔爐', '離開修道院，往西走進群山。\n第八天，路沒有了，只剩下一個向下的洞。', '沉沒的矮人礦坑。\n三百年前，王國史書上只寫了一行字：\n「矮人一族，因貪婪而遭地火吞噬。」', '艾莉絲說，\n建國的歷史，是從這裡開始說謊的。']);
    field = scene = new Field({ map:'mine', x:4 * T + 8, y:29 * T + 8, dir:2 }); const f = field; f.trail = Array.from({ length:70 }, (_, i) => [f.x - Math.min(i, 26) * 1.1, f.y, 2]); f.cine = true; await fade(0, .8);
    await run(async () => { await wait(500); f.quake = .8; AU.sfx('block'); await wait(700); await talk(['賽拉斯', '地面在晃。我先說，我的薪水沒有包含被活埋。'], ['莉亞', '是地脈。星塵從這底下流過去，通到整個大陸。難怪腳底麻麻的。'], ['蓋倫', '……礦坑啊。老夫這輩子，大概注定要跟礦坑過不去。'], ['蘇菲亞', '蓋倫先生，這次我們一起進去，也會一起出來。'], ['萊恩', '往裡面走吧。艾莉絲要我看的東西，就在最深處。']); });
    f.cine = false; S.flags.lit_mine_fire = 1; saveGame();
  },
  async enter(id) {
    if (id === 'hold' && !F('inHold')) { S.flags.inHold = 1; await run(async () => { const f = field; f.cine = f.pan = true; await wait(400); await talk(['萊恩:shock', '這裡……有燈。有人住在這裡？'], ['矮人守衛', '站住！地上人！'], ['', '（鐵鎚聲一瞬間全停了。十幾雙眼睛從石縫後面看過來。）'], ['賽拉斯', '史書說他們都死光了。史書好像忘了問過本人。']); const b = f.m.ents.find(e => e.id === 'balin'); f.focus = b; await wait(1300); await talk(['矮人長老', '……放下武器，都放下。三百年沒有客人了，別把人嚇跑。過來吧，年輕人。']); f.focus = null; await wait(500); f.cine = f.pan = false; S.flags.lit_hold_fire = 1; saveGame(); }); }
    if (id === 'forge' && !F('inForge')) { S.flags.inForge = 1; await run(() => talk(['莉亞:shock', '這整座工廠……三百年沒有人，機器卻還在動。'], ['賽拉斯', '藍色的管子是星塵，橘色的是岩漿。兩種都別摸，謝謝。'], ['萊恩', '大熔爐在中央，碑文廳在它的北邊。先想辦法穿過那條岩漿河。'])); }
    if (id === 'hall' && !F('inHall')) { S.flags.inHall = 1; S.flags.lit_hall_fire = 1; await run(() => talk(['蘇菲亞', '好安靜。像教堂，可是……沒有人在這裡禱告過。'], ['萊恩', '牆上有三幅壁畫。從左邊開始看吧。'], ['蓋倫', '那些銅像還站著崗。繞著走，別跟牠們對上眼。'])); }
  },
  async meet() {
    await talk(['矮人長老', '老夫巴林，這裡的長老，也是最後一個會打星紋鋼的鐵匠。你們怎麼找到這裡的？'], ['萊恩', '有人給了我這把鑰匙，要我來看建國的真相。'], ['', '（巴林接過那把鏽蝕的鑰匙，手抖了起來。）'], ['巴林', '銀頭髮的丫頭……她還活著？'], ['萊恩:shock', '你見過艾莉絲？'], ['巴林', '兩年前，她一個人從上面爬下來，摔斷了一隻鞋跟。她在碑文廳待了三天三夜，出來的時候眼睛是紅的。'], ['巴林', '她說：「會有一個人來。他會先道歉，再問問題。請把真相告訴他。」']);
    field.emote('…', null, '#4a5a8a'); await wait(1000); await talk(['萊恩', '……我是萊恩・索拉里斯。如果我的祖先對你們做過什麼，我很抱歉。'], ['矮人守衛', '索拉里斯！長老，他是那個王的——'], ['巴林', '安靜。……哈，還真的先道歉了。'], ['巴林', '孩子，別急著道歉。你要看的東西裡，我們矮人的份可不比你少。'], ['巴林', '碑文廳在鍛造廠的北邊。鑰匙能開門，但是岩漿的壓力太高，直接打開會把你們燒成灰。'], ['巴林', '先凍住門兩側的管線。鍛造廠的門，我替你們打開。'], ['莉亞:smile', '凍東西？找對人了。']);
    S.flags.metBalin = 1; const d = field.m.ents.find(e => e.id === 'dh1'); openDoor(d); toast('通往鍛造廠的石門打開了'); saveGame();
  },
  async gate(e) {
    if (!(F('pp4') && F('pp5'))) return talk(['莉亞', `等等，別開。門後的岩漿壓力還很高，會噴出來的。（已凍結 ${['pp4', 'pp5'].filter(F).length}/2）`], ['萊恩', '巴林說過，要先凍住大門兩側的管線。東邊的房間找找看。']);
    await talk(['', '（鏽蝕的鑰匙插進鎖孔，像是昨天才上過油一樣，輕輕轉了一圈。）']); field.quake = 1; openDoor(e); await wait(500); await talk(['萊恩', '艾莉絲也曾經站在這裡，打開這扇門。'], ['蓋倫', '殿下。不管裡面寫了什麼，老夫都在您後面。']); saveGame();
  },
  async mural(id) {
    const again = F(id), n = { mu1:1, mu2:2, mu3:3 }[id]; if (n > 1 && !F('mu' + (n - 1))) return talk(['蘇菲亞', '壁畫的故事有順序。先從左邊看起吧。']);
    if (again) return mural('mural' + n, ['', ['「紀元零年。一顆星從天上落下，落在群山之間。」', '「王與匠人，鑄十二鎖鏈，繫星於地底。」', '「自此，冬日不再來臨。」'][n - 1]]);
    if (n === 1) await mural('mural1', ['萊恩', '「紀元零年。一顆星從天上落下，落在群山之間。」'], ['莉亞', '隕石……不對，它在發光。它周圍的人沒有逃跑，反而在靠近它。'], ['萊恩', '「它不會說話，只會唱歌。聽見歌聲的人，傷口都癒合了。我們喚它為，阿斯特拉。」'], ['蘇菲亞', '它是活的。而且……好小。像個迷路的孩子。']);
    if (n === 2) await mural('mural2', ['萊恩', '「王國的第一個冬天，凍死了三千人。初代國王索拉里斯，向矮人工匠求取一個永遠不熄滅的爐子。」'], ['賽拉斯', '……不會吧。'], ['萊恩:shock', '「王與匠人，鑄十二星紋鎖鏈，繫幼星於地底，取其生命為火。」'], ['莉亞:angry', '那個不是神明的賜福。聖火是它的血！三百年，我們一直在燒一個孩子！'], ['蘇菲亞:shock', '它在哭。壁畫上的它……在哭。']);
    if (n === 3) await mural('mural3', ['萊恩', '「自此，冬日不再來臨。」'], ['萊恩', '「然而星之歌日漸微弱。某年，挖礦的孩子開始咳出灰色的結晶。匠人說，那是星的悲鳴。」'], ['莉亞', '紋蝕病……不是詛咒，也不是瘟疫。它快死了。它一直在求救，只是沒有人聽得懂。'], ['萊恩', '「我們封閉礦坑，毀去道路，發誓不再為王鑄造。王命人在史書寫下：矮人因貪婪而亡。」'], ['蓋倫', '……三百年的歷史書，就這麼一行。']);
    S.flags[id] = 1; saveGame(); if (n === 3) await CH4.truth();
  },
  async truth() {
    const f = field; await fade(1, .5); f.cine = f.pan = f.solo = true; f.x = 20 * T; f.y = 21 * T + 8; f.dir = 3; f.trail = []; const ga = actor('garren', 17, 22, 2), li = actor('liya', 22, 21, 1), si = actor('silas', 23, 23, 1), so = actor('sophia', 18, 24, 3); f.cam(); AU.play(null); await fade(0, .6); await wait(900);
    await talk(['萊恩', '走廊的暖氣。冬天的溫室。母親房間裡，整夜不熄的燈。'], ['萊恩', '全部都是它的命換來的。十九座墳、七十一個名字、黑潮號的籠子……全部，都是從我的家族開始的。'], ['蓋倫:shock', '殿下……'], ['萊恩:angry', '別叫我殿下！'], ['', '（他的聲音在大廳裡迴盪了很久。沒有人說話。）'], ['萊恩', '……對不起。我只是不知道，我該用什麼臉去見它。']); f.emote('…', null, '#4a5a8a'); await wait(1200); AU.play('camp'); await walkTo(li, 21, 21, 50);
    await talk(['莉亞', '喂，笨蛋王子。你三百歲了嗎？'], ['萊恩', '……沒有。'], ['莉亞', '那這條鎖鏈就不是你打的。']); await walkTo(si, 22, 22, 60);
    await talk(['賽拉斯', '我是專業記帳的，聽我說。這筆債是三百年前的人欠的，借據上沒有你的名字。'], ['莉亞', '但是現在，只有你能還。'], ['賽拉斯:smile', '利息高得嚇人。幸好你認識全大陸最會殺價的人。'], ['蓋倫', '老夫當年放下盾牌，以為那樣就算贖罪了。後來才懂，放下以後，還得拿起點別的。'], ['蘇菲亞', '它還在唱歌。很小聲，但是我聽得見。它還沒有放棄我們。'], ['', '（萊恩看著自己空無一紋的手掌，慢慢握緊。）'], ['萊恩', '……我要去解開它的鎖鏈。就算聖火會熄滅，就算冬天會回來。'], ['萊恩', '冬天的事，我們一起想辦法。'], ['莉亞:smile', '這才像話。第一個辦法：你那把劍都捲刃了，拿什麼去砍鎖鏈？'], ['賽拉斯', '南邊就有一座燒了三百年還沒熄的熔爐。別浪費了。']);
    drop(ga, li, si, so); f.trail = Array.from({ length:72 }, (_, i) => [f.x, f.y + Math.min(i, 64) * .9, 3]); f.cine = f.pan = f.solo = false; S.flags.truth = 1; AU.play(f.m.music); ['garren', 'liya', 'silas', 'sophia'].forEach(k => addBond(k, 2)); saveGame();
  },
  async reforge() {
    const f = field; await fade(1, .5); f.cine = f.pan = f.solo = true; f.x = 28 * T; f.y = 21 * T + 8; f.dir = 3; f.trail = []; const ba = actor('balin', 30, 20, 1), ga = actor('garren', 25, 21, 3), li = actor('liya', 26, 23, 3), si = actor('silas', 30, 23, 3), so = actor('sophia', 32, 22, 1); f.cam(); await fade(0, .6); await wait(500);
    await talk(['巴林', '老骨頭走得慢，沒遲到吧？把劍給我看看。'], ['巴林', '……王室的佩劍。劍身上刻的星紋早就死了，難怪在你手裡只是一塊鐵。'], ['萊恩', '我沒有星紋，從來就點不亮它。'], ['巴林', '那就把星紋磨掉。我要打一把三百年來沒有人敢打的劍：不向星星借一分力量的劍。'], ['巴林', '不過爐火要夠旺，得有東西當火種。帶著心意的東西。'], ['蓋倫', '這塊星紋碎片，是老夫從騎士團帶出來的最後一樣東西。早就該燒了它。'], ['莉亞', '這是我從聖堂逃走那天，藏在袖子裡的。我留著它，是為了提醒自己做過什麼。……不需要了，我記得很清楚。'], ['賽拉斯', '黑市估價三千金幣。……別那樣看我，我有在丟了！看，丟進去了！'], ['蘇菲亞', '瑪爾塔婆婆他們留下的。請帶著他們，一起往前走。']);
    for (const w of [ga, li, si, so]) { AU.sfx('火'); f.burn.push({ x:27 * T + 8, y:16 * T, t:.9 }); f.emote('✦', w, '#4a90e0'); await wait(650); } S.flags.furnOn = 1; flashT = .4; f.quake = .8; AU.sfx('burn'); await wait(700); await talk(['', '（爐火從橘紅轉為清澈的藍。整座鍛造廠的管線，同時響起低低的歌聲。）'], ['巴林', '聽見沒有？那孩子在幫忙。……三百年了，它居然還肯幫我們的忙。'], ['巴林', '握著鎚子，小子。最後三下，得由你自己來。']);
    for (let i = 0; i < 3; i++) { AU.sfx('block'); f.quake = .5; flashT = .18; await wait(620); } await fade(1, .4); AU.play(null); await wait(600); AU.sfx('buff'); await fade(0, .8); f.emote('✦', null, '#d8a030');
    await talk(['', '（劍身上沒有任何紋路。它映著爐火，亮得像天將破曉。）'], ['巴林', '「破曉無紋」。我這輩子最好的作品，跟我祖宗的手藝一點關係都沒有。'], ['萊恩', '好輕。……它在發光？可是我沒有魔力。'], ['巴林', '那光不是借來的，是你自己的。拿好了。'], ['莉亞:smile', '無紋的劍，配無紋的王子。挺合適的。']);
    const h = S.party[0]; h.awake = 1; h.weapon = 'ryan5'; if (!S.weapons.includes('ryan5')) S.weapons.push('ryan5'); S.flags.sword = 1; healAll(); toast('萊恩 裝備了「破曉無紋」！'); toast('萊恩 學會了「破曉・無紋」！'); await talk(['巴林', '碑文廳深處那扇門，祖先留了一道劍形的凹槽。「待無紋之劍，方得入內。」我一直以為是詛咒。'], ['巴林', '現在想想，也許他們是在等你。']);
    drop(ba, ga, li, si, so); f.trail = Array.from({ length:72 }, (_, i) => [f.x, f.y + Math.min(i, 64) * .9, 3]); f.cine = f.pan = f.solo = false; ['garren', 'liya', 'silas', 'sophia'].forEach(k => addBond(k, 2)); AU.play(f.m.music); saveGame();
  },
  async boss() {
    const f = field, b = f.m.ents.find(e => e.id === 'boss4'); f.dir = 3; f.cine = f.pan = true; f.emote('！'); await wait(400); AU.play(null); f.focus = b; await wait(900); f.quake = 1.4; AU.sfx('block'); await wait(700); AU.sfx('howl'); f.quake = 1; await wait(900);
    await talk(['奧羅克斯', '……三百年。……鑄造者之血。……解鎖者之血。'], ['萊恩', '它在說我？'], ['奧羅克斯', '鎖鏈，不可解。　冬日，不可回。　此為，王命。'], ['萊恩', '那道命令，我收回。我是萊恩・索拉里斯，你可以休息了。'], ['奧羅克斯', '……王命，不可違。'], ['賽拉斯', '看來它只聽死人的話。注意，三個部位可以分開打！'], ['莉亞', '左邊的鐵鎚會震倒所有人，右邊的熔爐每回合都會燒我們。先拆掉一邊，冰和雷最有效！'], ['蓋倫:angry', '本體的胸甲最厚，等它胸口的爐心露出來，再全力打！']); f.focus = null;
    if (await battle(['aurox', 'aurox_l', 'aurox_r'], { bg:'bg_hall', noFlee:true, after:'hall' }) !== 'win') return; S.flags.boss4 = 1; b.gone = true; f.trail = [];
    await talk(['', '（巨人單膝跪下。胸口的爐火搖晃著，漸漸變成一盞小小的燈。）'], ['奧羅克斯', '……新的，王命？'], ['萊恩', '辛苦了。三百年的崗，到此為止。'], ['奧羅克斯', '……領命。'], ['', '（燈熄滅了。青銅的臉上，看起來像是鬆了一口氣。）'], ['蘇菲亞', '願你有個好夢。'], ['蓋倫', '後面還有一塊碑文。它守了三百年的，就是那個。']);
    f.cine = f.pan = false; ['garren', 'liya', 'silas', 'sophia'].forEach(k => addBond(k, 1)); toast('還有委託沒完成的話，先回去一趟再解讀碑文'); saveGame();
  },
  async ending() {
    if (await ask('', '最後一塊碑文泛著藍光。（解讀後將結束第 4 章）', ['解讀碑文', '先等等']) !== 0) return; const f = field; f.cine = f.pan = f.solo = true; f.x = 20 * T; f.y = 5 * T + 10; f.dir = 3; f.trail = []; const ga = actor('garren', 17, 6, 3), li = actor('liya', 22, 5, 1), si = actor('silas', 23, 7, 3), so = actor('sophia', 18, 7, 3), ba = actor('balin', 20, 12, 3); AU.sfx('buff'); flashT = .3; await wait(900);
    await talk(['萊恩', '「十二鎖鏈，以王之血鑄成，亦唯王之血可解。」'], ['萊恩', '「解鎖之鑰隔代而生。持鑰者，身無星紋。因其血不向星借火，故能還星以自由。」'], ['莉亞:shock', '……身無星紋。'], ['萊恩:shock', '「無紋」不是缺陷。我是……鑰匙？']); await walkTo(ba, 19, 7, 60);
    await talk(['巴林', '還有一件事，銀髮丫頭要我等你看完才能說。她查過王室的醫官紀錄。'], ['巴林', '你出生那晚，國王親手燒掉了你的星紋檢查書，然後對外宣布，二王子是個廢物。'], ['萊恩', '……父王他，從來沒有正眼看過我。'], ['巴林', '聖堂找「鑰匙」找了三百年。誰拿到鑰匙，誰就能控制那顆星。一個被父親厭棄的廢物，沒有人會多看一眼。'], ['蓋倫:shock', '陛下派老夫去照顧您的那天，只說了一句話。「別讓他太顯眼。」'], ['蓋倫', '老夫一直以為，他是嫌您丟臉。……老夫真是個蠢材。'], ['', '（萊恩把額頭靠在冰涼的石碑上，很久沒有動。）'], ['萊恩', '十九年。他一個人演了十九年的壞人。'], ['賽拉斯', '……你們一家人，嘴巴都跟我一樣硬。'], ['蘇菲亞', '那麼，聖堂抓走艾莉絲小姐，是為了……'], ['萊恩', '為了引我過去。她知道，所以她走在前面，把真相一樣一樣留給我，讓我自己決定要不要去。']); f.quake = 1.2; AU.sfx('howl'); await wait(900);
    await talk(['', '（大地深處傳來一聲悲鳴。北方的地脈，猛然亮起。）'], ['莉亞:angry', '地脈的流向變了！全部往北邊的雪山集中……有人在強行抽取！'], ['巴林', '逆星高塔。灰燼聖堂的要塞。那是地脈的盡頭，也是綁著那孩子的地方。'], ['萊恩', '（拔出破曉無紋）……我決定了。去把鎖打開，去接艾莉絲，然後回家跟父王吵一架。'], ['蓋倫:smile', '哈！吵架算老夫一份！']);
    S.flags.clear4 = 1; drop(so, ga, li, si, ba); f.solo = f.cine = f.pan = false; saveGame(); await fade(1, 1.2); AU.play('title'); const t = Math.floor(S.time / 60), B = k => bondLvOf(S.bond[k]);
    await slides(['第 4 章　沉沒地脈與巨人熔爐\n\n— 完 —', `隊伍等級　Lv.${S.party[0].lv}　　遊玩時間　${t} 分鐘\n羈絆　蓋倫 Lv.${B('garren')}・莉亞 Lv.${B('liya')}・賽拉斯 Lv.${B('silas')}・蘇菲亞 Lv.${B('sophia')}\n委託　${['steamDone', 'wormDone', 'tagDone', 'toyDone'].filter(F).length}/4${F('steamcore') ? '　　持有：無魔力蒸汽核心圖紙' : ''}\n\n次回：逆行的星辰之塔`]); await CH5.begin();
  }
};
const CAMP4 = [
  { b:['garren', 'sophia'], l:[['蓋倫', '礦坑裡過夜，老夫以前睡不著。總覺得會聽見那聲巨響。'], ['蘇菲亞', '現在呢？'], ['蓋倫:smile', '現在只聽得見賽拉斯打呼。'], ['賽拉斯:shock', '我才沒有打呼！那是……戰術性呼吸。']] },
  { b:['liya', 'silas'], l:[['賽拉斯', '女巫小姐，妳冰的是岩漿耶。會不會有一天，連太陽都凍得起來？'], ['莉亞', '理論上需要四千年份的魔力。'], ['賽拉斯', '妳算過？！'], ['莉亞:smile', '……小時候夏天太熱。']] },
  { b:['garren', 'liya'], l:[['莉亞', '我以前研究星塵的時候，每次抽取，數值都會跳一下。我以為是儀器的誤差。'], ['莉亞', '那是它在發抖。'], ['蓋倫', '丫頭。現在妳聽懂了，那就不算晚。'], ['莉亞', '……嗯。湯給我一碗。今天的可以喝。']] },
  { b:['silas', 'sophia'], l:[['賽拉斯', '我爸媽把我賣掉的時候，價錢是兩袋麵粉。'], ['蘇菲亞', '……'], ['賽拉斯:smile', '所以我聽到國王演了十九年壞人，有點羨慕。原來也有那種賣不掉的。'], ['蘇菲亞', '賽拉斯先生。現在如果有人想買您，我們四個也都不會賣的。'], ['賽拉斯:shock', '……妳們修女說話都這麼犯規嗎。']], need:'clear4' },
  { b:['silas', 'sophia'], l:[['蘇菲亞', '賽拉斯先生，您的銀幣可以借我看看嗎？'], ['賽拉斯', '拿去。別弄丟，那是我的運氣。'], ['蘇菲亞:shock', '兩面都是正面……這樣算作弊嗎？'], ['賽拉斯:smile', '這叫做有信仰。']] },
  { b:['liya', 'garren', 'silas', 'sophia'], l:[['萊恩', '如果聖火熄滅了，第一個冬天會很難熬。'], ['莉亞', '灰燼村的人教你啊。擠在一起，燒能燒的東西。'], ['蓋倫', '劈柴交給老夫。'], ['賽拉斯', '我負責跟黑市砍炭價。'], ['蘇菲亞', '我會煮很大一鍋蘋果湯。'], ['萊恩:smile', '……這樣聽起來，好像也沒有那麼冷。']], need:'truth' }
];
const quests4 = Q => {
  if (F('qSteam') || bps()) Q.push(['芙蕾雅的藍圖', F('steamDone') ? '持有「無魔力蒸汽核心圖紙」。' : bps() === 3 ? '把三張藍圖交給巴林。' : `尋找藏起來的藍圖（${bps()}/3）。礦坑、鍛造廠、碑文廳各一張。`, F('steamDone')]);
  if (F('qWorm')) Q.push(['懸賞：吞脈熔蟲', F('wormDone') ? '已領取賞金。' : F('elite4') ? '回聚落找矮人守衛領賞金。' : '打倒礦坑東南大洞的熔蟲。弱點：冰、刺、風。', F('wormDone')]);
  if (F('qTag') || tags4()) Q.push(['四十人的點名', F('tagDone') ? '全員下工了。' : tags4() === 3 ? '把名牌交給礦坑的亡靈工頭。' : `尋找礦工名牌（${tags4()}/3）。礦坑兩塊，鍛造廠一塊。`, F('tagDone')]);
  if (F('qToy')) Q.push(['走失的蹦蹦', F('toyDone') ? '蹦蹦回家了。' : F('toy') ? '把發條老鼠還給聚落的小孩。' : '發條老鼠在鍛造廠北側的房間穿牆不見了。', F('toyDone')]);
};
// ----- 野外物件與天氣 -----
function drawEnt4(g, e, X, Y, cx, cy, t) {
  if (e.kind === 'illu') return drawEnt3(g, e, X, Y, cx, cy, t); const cX = X + ((e.w || 1) - 1) * 8;
  if (e.kind === 'plate') { const on = F(e.pz) || field.m.ents.some(s => s.kind === 'stone' && s.x === e.x && s.y === e.y); return spr(on ? MISC.plateOn : MISC.plate, X, Y + 2); }
  if (e.kind === 'stone') { g.fillStyle = 'rgba(10,8,24,.4)'; g.fillRect(X - 8, Y - 1, 16, 4); return spr(MISC.stone, X, Y + 2); }
  if (e.kind === 'door') return spr(MISC.door4, cX, Y + 2);
  if (e.kind === 'flow') { const L = e.x * T - cx, U = e.y * T - cy, w = e.w * T, h = e.h * T; if (drawFlow(g, e.cold ? 'fx_lavac' : 'fx_lava', L, U, w, h, e.cold ? 0 : t * 12)) return; if (e.cold) { g.fillStyle = '#3a3238'; g.fillRect(L, U, w, h); for (let i = 0; i < 14; i++) { g.fillStyle = i % 3 ? '#52484e' : '#2a2228'; g.fillRect(L + i * 13 % (w - 6), U + i * 7 % (h - 2), 6, 2); } g.fillStyle = '#a8d8f0'; for (let i = 0; i < 6; i++) g.fillRect(L + i * 17 % (w - 3), U + i * 11 % (h - 1), 3, 1); return; }
    g.fillStyle = '#e0541a'; g.fillRect(L, U, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = ['#ff9a30', '#b8340f', '#ffd860'][i % 3]; const x = (i * 23 + t * (8 + i % 3 * 5)) % (w - 7), y = i * 9 % (h - 2); g.fillRect(L + (x | 0), U + y, 7, 2); } g.fillStyle = 'rgba(255,220,120,.5)'; for (let i = 0; i < 3; i++) { const p = (t * .6 + i / 3) % 1; g.fillRect(L + (i * 13 + 5) % w, U + h - 6 - p * 20, 2, 2); } return; }
  if (!e.img) return; const im = { lpipe:F(e.id) ? 'lpipeIce' : 'lpipe', bigfurn:F('furnOn') ? 'bigfurnOn' : 'bigfurn', mural:MISC['mural' + e.id.slice(2)] ? 'mural' + e.id.slice(2) : 'mural' }[e.img] || e.img; spr(MISC[im], cX, Y + 2);
  if (e.img === 'bigfurn') { g.fillStyle = F('furnOn') ? `rgba(180,235,255,${.18 + Math.sin(t * 7) * .1})` : `rgba(255,220,120,${.2 + Math.sin(t * 7) * .1})`; g.fillRect(cX - 15, Y - 38, 30, 28); for (let i = 0; i < 6; i++) { const p = (t * .7 + i / 6) % 1; g.fillStyle = F('furnOn') ? `rgba(150,225,255,${1 - p})` : `rgba(255,190,80,${1 - p})`; g.fillRect(cX - 12 + i * 5 + Math.sin(t * 3 + i) * 3, Y - 30 - p * 46, 2, 2); } }
  if (e.img === 'lpipe' && !F(e.id)) for (let i = 0; i < 3; i++) { const p = (t * .5 + i / 3) % 1; g.fillStyle = `rgba(255,170,90,${.6 - p * .6})`; g.fillRect(X - 5 + i * 5, Y - 30 - p * 16, 3, 3); }
  if (['tag', 'bp', 'toy'].includes(e.img) && Math.sin(t * 3 + e.x) > .3) { g.fillStyle = '#fff6c8'; g.fillRect(X + 5, Y - 15, 1, 5); g.fillRect(X + 3, Y - 13, 5, 1); } if (e.img === 'mural' && F('ch4') && !F(e.id) && Math.sin(t * 3) > 0) txt('！', cX, Y - 40, { size:11, align:'center', col:'#ffe070', stroke:'#241722' });
}
// 牆上的星塵管線：光點沿著管子流動；岩漿池表面緩緩翻動
function weather4(g, m, t, cx, cy) {
  const out = (x, y) => x < -8 || y < -8 || x > VW + 8 || y > VH + 8;
  for (const [x0, y0, x1] of m.pipes || []) { const L = x0 * T - cx, R = x1 * T - cx, Y = Math.round(y0 * T - cy); if (Y < -8 || Y > VH + 8 || R < 0 || L > VW) continue; const pi = IMG.fx_pipe; if (pi) { g.save(); g.beginPath(); g.rect(L, Y - 1, R - L, 9); g.clip(); g.imageSmoothingEnabled = true; for (let x = L; x < R; x += 48) g.drawImage(pi, x, Y - 1, 48, 9); g.restore(); for (let x = 0; x < R - L; x += 22) { const q = L + (x + t * 26) % (R - L); g.fillStyle = 'rgba(210,248,255,.85)'; g.fillRect(q, Y + 3, 5, 1); g.fillStyle = 'rgba(120,220,255,.3)'; g.fillRect(q - 2, Y + 2, 9, 3); } continue; } g.fillStyle = '#1a2a48'; g.fillRect(L, Y, R - L, 7); g.fillStyle = '#2f6ea8'; g.fillRect(L, Y + 1, R - L, 5); g.fillStyle = '#6ac8f0'; g.fillRect(L, Y + 2, R - L, 1); for (let x = L + 12; x < R; x += 48) { g.fillStyle = '#7a6048'; g.fillRect(x, Y - 1, 5, 9); g.fillStyle = '#b89068'; g.fillRect(x, Y - 1, 1, 9); } for (let x = 0; x < R - L; x += 22) { const q = L + (x + t * 26) % (R - L); g.fillStyle = '#e4fbff'; g.fillRect(q, Y + 3, 5, 1); g.fillStyle = 'rgba(120,220,255,.35)'; g.fillRect(q - 2, Y + 1, 9, 5); } }
  if (m.lava) for (let y = Math.max(0, cy / T | 0); y <= (cy + VH) / T && y < m.h; y++) for (let x = Math.max(0, cx / T | 0); x <= (cx + VW) / T && x < m.w; x++) if (m.terr[y * m.w + x] === 4) { const s = Math.sin(t * 1.3 + x * 2.1 + y * 3.7); if (s > .2) { g.fillStyle = `rgba(255,226,120,${(s - .2) * .8})`; g.fillRect(x * T - cx + (x * 5 + y * 3) % 9, y * T - cy + 4 + (x * 7 + y * 5) % 9, 6, 1); } }
}
function weather4top(g, m, t, cx, cy) {
  if (m.wx === 'rune') { for (let i = 0; i < 22; i++) { const p = (t * .1 + i * .137) % 1, x = ((i * 97 + Math.sin(t * .6 + i) * 14 - cx) % 500 + 500) % 500, y = ((i * 61 - p * 90 - cy) % 290 + 290) % 290; g.fillStyle = `rgba(130,225,255,${Math.sin(p * 3.14) * .6})`; g.fillRect(x, y, 2, 2); } return; }
  const n = m.wx === 'ember' ? 34 : 14; for (let i = 0; i < n; i++) { const p = (t * (.16 + i % 4 * .04) + i * .173) % 1, x = ((i * 89 + Math.sin(t * 1.2 + i) * 12 - cx) % 500 + 500) % 500, y = ((i * 53 - p * 130 - cy) % 290 + 290) % 290; g.fillStyle = i % 3 ? `rgba(255,170,70,${(1 - p) * .8})` : `rgba(255,235,160,${(1 - p) * .8})`; g.fillRect(x, y, 1 + i % 2, 1 + i % 2); }
  // 熱浪：畫面橫向微微扭動
  if (m.wx === 'ember') { const c = g.canvas, k = SCALE; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; for (let y = 0; y < VH; y += 6) { const o = Math.round(Math.sin(t * 2.2 + y * .09) * 1.2); if (o) g.drawImage(c, 0, y * k, c.width, 6 * k, o, y * k, c.width, 6 * k); } g.restore(); }
}

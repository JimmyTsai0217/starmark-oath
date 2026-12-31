'use strict';
// ===== 第 3 章：哭泣的蒼白修道院（劇情、居民、機關）=====
const CH3_ASSETS = ['bg_marsh','bg_abbey','bg_lab','abbeyimg','deadtree','b_sophia','b_sophia_atk','b_sophia_low','p_sophia','p_sophia_smile','p_sophia_shock','p_sophia_angry','p_marg']
  .concat(...['toad','wisp','doctor','vessel','zealot','marshking','marg'].map(k => [k, 'm_' + k, 'f_' + k]));
Object.assign(FACE, { 蘇菲亞:'p_sophia', 見習修女:'p_sophia', 瑪格麗特:'p_marg', 瑪格麗特修女:'p_marg' });
Object.assign(WALK, {
  sophia: { style:'hood', hair:'#e8c468', skin:'#f8d2b0', top:'#f0eee6', arm:'#f0eee6', glove:'#f8d2b0', leg:'#e0dcd4', boot:'#8a6a40', hood:'#f4f2ec', trim:'#d8b050', robe:1, clasp:'#e8bd55', cane:1 },
  marg:   { style:'hood', hair:'#3a3038', skin:'#e8cdb8', top:'#241e2c', arm:'#241e2c', glove:'#e8cdb8', leg:'#1e1926', boot:'#141019', hood:'#1c1722', trim:'#f0ece4', robe:1, clasp:'#c03040', strap:'#8a2a38' },
  nun:    { style:'hood', hair:'#7a5a40', skin:'#f0c8a4', top:'#4a4c66', arm:'#4a4c66', glove:'#f0c8a4', leg:'#42445c', boot:'#2a2838', hood:'#3e405a', trim:'#e8e6f0', robe:1 },
  zealot: { style:'hood', hair:'#6a5a78', skin:'#2a2036', top:'#8a78a8', arm:'#8a78a8', glove:'#d8c0b0', leg:'#7a6898', boot:'#3a3048', hood:'#7a6898', trim:'#d0b8e8', robe:1 },
  patient:{ style:'short', hair:'#8a8088', skin:'#d0c0c4', top:'#c8c4d0', arm:'#c8c4d0', glove:'#a8a0b8', leg:'#b0acbc', boot:'#7a7488', robe:1 },
  miner2: { style:'slick', hair:'#8a8278', skin:'#d0a488', top:'#a8a4b0', arm:'#8c8a98', glove:'#a09cb0', leg:'#6a5a4c', boot:'#4a3a2e', beard:'#a89c90', wide:1 },
  hunter: { style:'hood', hair:'#4a3a2c', skin:'#cc9a78', top:'#4a5a3a', arm:'#3e4c32', glove:'#5a4030', leg:'#4a4236', boot:'#2e2620', hood:'#3c4a30', trim:'#8a9a60', strap:'#6a4a30' }
});
const valves = () => ['vl1', 'vl2', 'vl3'].filter(F).length, hymns = () => ['sh1', 'sh2', 'sh3'].filter(F).length;
const objective3 = () => F('clear3') ? '第 3 章已完成' : !F('inAbbey') ? '穿過霧鎖沼澤，前往北方的修道院' : !F('miracle') ? '去教堂正門前，看看聖女的「神蹟」' : !F('d3') ? '從西側的小門潛入修道院' : !F('d4') ? '依照聖歌的順序點燃禮拜堂的四座燭台' : !F('lantern') ? '在書庫尋找寫紙條的人' : !F('il1') ? '用提燈看穿書庫東側的牆' : !F('join3') ? '深入地下實驗室' : valves() < 3 ? `關閉三座輸送閥（${valves()}/3）` : !F('boss3') ? '前往實驗室南端的主祭壇' : '調查主祭壇';

// ----- 機關 -----
const CANDLE = { cd_ice:'霜花', cd_wind:'飛鳥', cd_bolt:'閃電', cd_fire:'火焰' }, CANDLE_ORDER = ['cd_ice', 'cd_wind', 'cd_bolt', 'cd_fire'];
const openDoor = e => { e.gone = true; S.flags[e.id] = 1; field.m.block(e.x, e.y, e.w, 1, 0); AU.sfx('block'); };
async function interact3(e) {
  const id = e.id, f = field;
  if (id === 'd3') { if (!F('miracle')) return talk(['賽拉斯', '側門？這種鎖我三秒就能開。不過先去教堂前看看吧，那邊聚了一大群人。']); AU.sfx('move'); await wait(350); AU.sfx('ok'); await wait(250); openDoor(e); toast('賽拉斯打開了鎖'); return talk(['賽拉斯:smile', '三秒。修道院果然不怕小偷，他們自己就是。']); }
  if (id === 'd4') return say('', '門上沒有鎖孔，只刻著四個圖案：霜花、飛鳥、閃電、火焰。也許和禮拜堂的燭台有關。');
  if (id === 'd5') return CH3.rescue(e);
  if (id === 'd6') { if (valves() < 3) return talk([hasSophia() ? '蘇菲亞' : '萊恩', `門被魔力封住了。只要輸送閥還在運轉，就打不開。（已關閉 ${valves()}/3）`]); openDoor(e); return talk(['蘇菲亞', '……門開了。瑪格麗特修女就在裡面。'], ['蓋倫', '該準備的都準備好。這扇門後面，恐怕沒有回頭路。']); }
  if (id === 'gate3') return say('', F('miracle') ? '教堂的正門已經從裡面閂上了。' : '教堂的正門敞開一條縫，傳出低沉的聖歌。');
  if (id === 'hymn') return say('', '黃銅板上刻著聖歌：\n「霜先覆地，風繼而起；雷鳴過後，聖火乃燃。」');
  if (e.img === 'candle') {
    if (F('d4')) return say('', '燭火安靜地燒著。'); if (F(id)) return say('', `刻著${CANDLE[id]}的燭台。已經點燃了。`); if (await ask('', `燭台的底座刻著${CANDLE[id]}。`, ['讓莉亞點燃', '離開']) !== 0) return;
    AU.sfx('火'); S.flags[id] = 1; await wait(500); const n = CANDLE_ORDER.filter(F).length; if (CANDLE_ORDER[n - 1] !== id || !CANDLE_ORDER.slice(0, n).every(F)) { CANDLE_ORDER.forEach(k => { delete S.flags[k]; }); AU.sfx('no'); return say('', '一陣冷風吹過，燭火全都熄滅了。順序似乎不對。'); }
    if (n < 4) return toast(`燭火穩穩地亮著（${n}/4）`); f.quake = .6; await wait(500); openDoor(f.m.ents.find(x => x.id === 'd4')); return talk(['莉亞:smile', '門開了。用聖歌當密碼，還真虔誠。'], ['賽拉斯', '沒有鎖孔的門最討厭了。一點樂趣都沒有。']);
  }
  if (e.img === 'vent') { if (F(id)) return say('', '氣孔被厚厚的冰封住了。'); if (await ask('', '泥地裡的氣孔不斷噴出紫色毒霧。', ['讓莉亞凍結氣孔', '離開']) !== 0) return; f.emote('✦', null, '#4a90e0'); AU.sfx('冰'); await wait(600); AU.sfx('glass'); flashT = .12; S.flags[id] = 1; f.m.ents.forEach(x => { if (x.vent === id) x.gone = true; }); toast(id === 'vt1' ? '東側棧道的毒霧散去了' : '北側棧道的毒霧散去了'); if (id === 'vt1') await talk(['莉亞', '凍住了。毒霧不是沼澤自己冒出來的，這是從地下排出來的廢氣。']); return; }
  if (e.kind === 'illu') { if (!F('lantern')) return say('', '這面牆……摸起來有點溫熱。'); f.emote('✦', null, '#d8a030'); AU.sfx('buff'); flashT = .15; await wait(600); e.gone = true; S.flags[id] = 1; f.m.block(e.x, e.y, e.w, e.h, 0); if (id === 'il1') return talk(['', '（提燈的光照上去，石牆像水面一樣晃動，然後消失了。）'], ['賽拉斯:shock', '我剛剛還靠在那面牆上！'], ['蘇菲亞', '往下的階梯就在後面。我從來沒有被允許靠近這裡。']); return toast('幻影牆消失了'); }
  if (e.img === 'book') return talk(['', '（攤開的帳冊。標題是「星紋容器・供給紀錄」。）'], ['萊恩', '「病患七十一號，抽取完畢，餘量零。家屬已通知：蒙主寵召。」'], ['莉亞:angry', '……這些不是病歷。這是出貨單。']);
  if (e.img === 'page') { e.gone = true; S.flags[id] = 1; f.m.block(e.x, e.y, 1, 1, 0); AU.sfx('item'); toast(`找到聖歌樂譜（${hymns()}/3）`); if (hymns() === 1 && !F('qHymn')) await talk(['萊恩', '撕下來的樂譜，背面有孩子的塗鴉。修道院裡應該有人在找它。']); return; }
  if (e.img === 'whistle') { e.gone = true; S.flags[id] = 1; f.m.block(e.x, e.y, 1, 1, 0); AU.sfx('item'); toast('找到黃銅哨子'); return talk(['蓋倫', '礦工哨。坍方的時候，就靠這個聲音找人。……主人應該還在樓上的病房。']); }
  if (e.img === 'pod') {
    if (F(id)) return say('', '培養槽已經空了。'); if (id === 'pd1' && !F('join3')) return CH3.join(); AU.sfx('ok'); await wait(300); AU.sfx('glass'); S.flags[id] = 1;
    if (id === 'pd3') { await talk(['病患', '……我聽見有人在唱歌。是我太太嗎？'], ['蘇菲亞', '她在外面等你。慢慢站起來，扶著我。'], ['蘇菲亞:smile', '星火啊，請再陪他走一段路。'], ['病患', '手……手會動了。謝謝妳，修女。']); return toast('救出了庭院婦人的丈夫'); }
    await talk(['病患', '水……'], ['莉亞', '別說話，慢慢喝。魔力被抽走了大半，但是還來得及。'], ['賽拉斯', '上面有條路可以出去。跟著牆上的記號走，我剛刻的。']); healAll(); return toast('病患留下了隨身的藥，全隊恢復了體力');
  }
  if (e.img === 'valve') { if (F(id)) return say('', '輸送閥已經關上了。'); AU.sfx('move'); await wait(400); AU.sfx('block'); f.quake = .5; S.flags[id] = 1; const n = valves(); toast(`關閉了輸送閥（${n}/3）`); await wait(300);
    if (n === 1) await talk(['蘇菲亞', '管線都通往南邊的主祭壇。關掉三座，封住大門的力量就會消失。']); else if (n === 2) await talk(['蓋倫', '管子裡的光變暗了。再一座。']); else await talk(['', '（牆內的嗡鳴停了。南邊傳來石門震動的聲音。）'], ['萊恩', '去主祭壇。這一切該結束了。']); saveGame(); return; }
  if (id === 'altar3') return F('boss3') ? CH3.ending() : null;
}

// ----- 居民 -----
Object.assign(NPC, {
  async hunter() {
    if (F('elite3') && F('qKing') && !F('kingDone')) { S.flags.kingDone = 1; await talk(['沼澤獵人', '沼王倒了？我爺爺追了牠一輩子，連一片鱗都沒摸到。'], ['沼澤獵人', '拿去。這筆錢本來是要請聖堂的人來除害的。還好沒請。']); S.gold += 600; toast('獲得 600 金幣'); giveItem('hipotion', 3); addBond('garren', 2); addBond('silas', 2); addBond('liya', 2); return; }
    if (!F('qKing')) { S.flags.qKing = 1; await talk(['沼澤獵人', '要去修道院？路過南邊的泥灘時腳步放輕點，「沼王」就睡在那裡。'], ['沼澤獵人', '牠喝了修道院排出來的水，一年長大一倍。皮厚得很，得用刺的，或是冰和雷。'], ['沼澤獵人', '有人敢動手的話，賞金 600。另外，毒霧是從泥地裡的氣孔冒出來的，堵住氣孔霧就會散。']); return toast('接下懸賞：沼王'); }
    await say('沼澤獵人', F('kingDone') ? '沼澤安靜多了。晚上居然聽得到青蛙叫，普通大小的那種。' : '沼王在南邊的泥灘。打不過就跑，牠懶得追。');
  },
  async nun3() { const c = await ask('接待修女', F('boss3') ? '鐘聲停了……我們一直以為自己在救人。請至少讓我替各位鋪床。' : '願星火照看您。朝聖者可以在客房休息，隨喜奉獻即可。', ['休息（奉獻 30 G）', '不用了']); if (c !== 0) return; S.gold = Math.max(0, S.gold - 30); await fade(1); healAll(); S.dead = {}; S.flags.gifted = 0; saveGame(); AU.sfx('heal'); await wait(700); await fade(0); toast('體力完全恢復，進度已儲存'); },
  async shop3() { await say('行腳商', '聖水一瓶五十！……不買？那普通的藥水呢？這個真的有效。'); await shop('朝聖者雜貨', ['potion', 'hipotion', 'ether', 'herb', 'ration', 'mead', 'page', 'dice', 'candle']); },
  async smith3() { await say('流動鐵匠', '修道院要我打一批手術刀。我問他們要切什麼，他們就不讓我進門了。'); await shop('朝聖者武具', ['ryan3', 'garren3', 'liya3', 'silas3'].concat(hasSophia() ? ['sophia3'] : []), true); },
  async wife() {
    if (F('wifeDone')) return say('朝聖的婦人', '他還很虛弱，可是手是暖的。這樣就夠了。');
    if (F('pd3')) { S.flags.wifeDone = 1; await talk(['朝聖的婦人', '他回來了……瘦了好多，可是他回來了！'], ['朝聖的婦人', '修女們說他已經蒙主寵召，要我節哀，還要我為此奉獻。'], ['賽拉斯:angry', '連喪事都能收錢。黑市的人聽了都會臉紅。'], ['朝聖的婦人', '這是我帶來奉獻的錢。我想交給真正救了他的人。']); S.gold += 350; toast('獲得 350 金幣'); giveItem('candle', 1); addBond('sophia', 3); addBond('silas', 2); return; }
    if (!F('qWife')) { S.flags.qWife = 1; await talk(['朝聖的婦人', '我丈夫半個月前進去接受治療，他們說家屬不能探望。'], ['朝聖的婦人', '他左手戴著草編的戒指。如果你們見到他，請告訴他我還在這裡等。']); return toast('接下委託：等待的妻子'); }
    await say('朝聖的婦人', '雨下幾天，我就等幾天。');
  },
  async bell() {
    if (F('hymnDone')) return say('敲鐘人', '孩子們今晚又唱歌了。唱錯了三個地方。那是我聽過最好的聖歌。');
    if (hymns() === 3) { S.flags.hymnDone = S.flags.qHymn = 1; await talk(['敲鐘人', '這是……孩子們唱的那首歌！你們把三頁都找回來了。'], ['敲鐘人', '以前每個禮拜天，他們都在鐘樓下面唱。後來一個一個被叫去「治療」，就再也沒有聲音了。'], [hasSophia() ? '蘇菲亞' : '萊恩', '歌還在。等孩子們回來，請您再教他們一次。']); S.gold += 300; toast('獲得 300 金幣'); giveItem('hipotion', 2); giveItem('candle', 1); addBond('sophia', 3); addBond('liya', 2); return; }
    if (!F('qHymn')) { S.flags.qHymn = 1; await talk(['敲鐘人', '修道院裡以前有唱詩班，十幾個孩子。瑪格麗特修女來了以後，歌聲就停了。'], ['敲鐘人', '樂譜被撕成三頁，散落在裡頭。我這把年紀，只想再聽一次那首歌。']); return toast('接下委託：沉默的唱詩班'); }
    await say('敲鐘人', `樂譜一共有三頁。（已找到 ${hymns()}/3）`);
  },
  async kid3() { await say('朝聖的男孩', F('boss3') ? '剛才有十二個小孩從裡面跑出來！他們問我要不要一起玩。' : '姊姊進去治病了。她說好了會在窗戶那邊跟我揮手，可是窗戶一直沒有開。'); },
  async pat3() { await say('病患', F('miracle') ? '昨天「痊癒」的那個人，今天早上怎麼叫都叫不醒……' : '輪到我的時候，聖女也會讓我手上的石頭消失吧？'); },
  async pat1() { await say('病患', '每天抽一點，他們說這樣就不痛了。的確不痛了。什麼都感覺不到了。'); },
  async oldminer() {
    if (F('minerDone')) return say('老礦工', '哨子我掛在床頭。哪天又被埋住了，我就吹，你可要來啊，爵士。');
    if (F('whistle')) { S.flags.minerDone = S.flags.qMiner = 1; await talk(['老礦工', '我的哨子！'], ['老礦工', '……你是蓋倫爵士。鐵脊礦坑，十六年前，我站在最前排。那把十字鎬是我的。'], ['蓋倫:shock', '……'], ['蓋倫', '盾上那道凹痕，我一直沒有修。'], ['老礦工', '那天你把盾放下了。所有騎士裡，只有你放下了。我三個兒子才能活著回家。'], ['蓋倫', '……我以為自己只是逃走了。'], ['老礦工', '逃走的人不會記十六年。拿去，這是當年礦工們湊給你的，一直找不到人收。']); S.gold += 400; toast('獲得 400 金幣'); giveItem('mead', 1); addBond('garren', 5); return; }
    if (!F('qMiner')) { S.flags.qMiner = 1; await talk(['老礦工', '那邊那位大個子……我是不是在哪裡見過你？'], ['蓋倫', '……你認錯人了。'], ['老礦工', '是嗎。唉，他們把我的哨子收走了，跟其他人的東西一起丟到地下去。那是我唯一的家當。']); return toast('接下委託：老礦工的哨子'); }
    await say('老礦工', '黃銅做的哨子，吹起來有點破音。聽說收走的東西都堆在地下最裡面，牆後面的房間。');
  }
});

// ----- 主線 -----
const CH3 = {
  doors:['d3', 'd4', 'd5', 'd6'],
  // 每次移動時檢查：毒霧與劇情地點
  step(f, tx, ty) {
    const id = f.m.id, k = tx + ',' + ty; if (!F('ch3')) return null;
    for (const e of f.m.ents) if (e.kind === 'mist' && !e.gone) {
      const dx = Math.max(e.x - tx, 0, tx - e.x - e.w + 1), dy = Math.max(e.y - ty, 0, ty - e.y - e.h + 1);
      if (F('lantern') && dx + dy <= 2) { e.gone = true; S.flags[e.id] = 1; AU.sfx('buff'); toast('提燈的光驅散了毒霧'); }
      else if (!dx && !dy && f.mk !== k) { f.mk = k; S.party.forEach(h => { h.hp = Math.max(1, h.hp - Math.ceil(h.mhp * .05)); }); AU.sfx('ero'); f.quake = .15; if (!F('mistSeen')) { S.flags.mistSeen = 1; f.trail = []; return () => talk(['莉亞:shock', '別吸進去！這是星塵廢液蒸發的毒霧，走得越久傷得越重。'], ['賽拉斯', '有霧就有源頭。附近的泥地裡，應該有在冒氣的洞。'], ['莉亞', '找到的話，我可以把它凍起來。']); } toast('毒霧侵蝕著全隊'); }
    }
    if (f.mk !== k) f.mk = k;
    if (id === 'abbey' && !F('miracle') && ty <= 15 && tx >= 13 && tx <= 26) return CH3.miracle;
    if (id === 'lab' && !F('join3') && tx >= 19 && ty <= 12) return CH3.join;
    if (id === 'lab' && !F('boss3') && ty >= 31 && tx >= 13 && tx <= 36) return CH3.boss;
    return null;
  },
  async begin() {
    S.flags.ch3 = 1; S.night = false; S.dead = {}; S.flags.gifted = 0; healAll(); await fade(1); AU.play('camp');
    await slides(['第 3 章\n\n哭泣的蒼白修道院', '離開新月灣，往內陸走了六天。\n第三天起，雨就沒有停過。', '聖瑪麗亞修道院。\n據說那裡的聖女，能治好任何人的紋蝕。', '每個月，都有上百名病患走進大門。\n沒有人數過，走出來的有幾個。']);
    field = scene = new Field({ map:'marsh', x:4 * T + 8, y:19 * T + 8, dir:2 }); const f = field; f.trail = Array.from({ length:55 }, (_, i) => [f.x - Math.min(i, 26) * 1.1, f.y, 2]); f.cine = true; await fade(0, .8);
    await run(async () => { await wait(500); await talk(['賽拉斯', '霧、爛泥，還有不知道是什麼的叫聲。王子殿下的旅遊品味真獨特。'], ['莉亞:angry', '這霧是紫色的。跟下水道的廢液一樣。'], ['萊恩', '修道院在沼澤北邊。艾莉絲的日記上說，她會被送到那裡。'], ['蓋倫', '腳步放輕點。這種地方，活的東西通常都餓著肚子。']); S.flags.lit_marsh_fire = 1; });
    f.cine = false; saveGame();
  },
  async enter(id) {
    if (id === 'abbey' && !F('inAbbey')) { S.flags.inAbbey = 1; await run(() => talk(['蓋倫', '好大的教堂。這麼多石頭，得花多少人命才搬得上來。'], ['莉亞', '排隊的全是紋蝕病患。他們走了多遠的路啊……'], ['賽拉斯', '入口的奉獻箱有三個，都上了三道鎖。我對這裡的信仰深表敬意。'], ['萊恩', '教堂正門前聚了很多人。過去看看。'])); }
    if (id === 'cloister' && !F('inClo')) { S.flags.inClo = 1; await run(() => talk(['賽拉斯', '好安靜。這麼大的地方，連一聲咳嗽都沒有。'], ['萊恩', '紙條上寫著「書庫」。先穿過禮拜堂。'], ['莉亞', '戴鳥嘴面具的不是醫生。真正的醫生不會隨身帶著抽魔力的針筒。'])); }
    if (id === 'lab' && !F('inLab')) { S.flags.inLab = 1; await run(() => talk(['蘇菲亞', '這裡就是……地下？院長說，這裡只是存放葡萄酒的地方。'], ['蓋倫:angry', '這味道可不是酒。'], ['蘇菲亞', '前面有毒霧。請跟緊我，提燈的光可以把它推開。'])); }
  },
  async miracle() {
    const f = field; f.cine = f.pan = f.solo = true; f.x = 19 * T + 16; f.y = 18 * T + 8; f.dir = 3; f.trail = []; await fade(1, .5);
    const ga = actor('garren', 17, 18, 3), li = actor('liya', 22, 18, 3), si = actor('silas', 23, 19, 3), mg = actor('marg', 19, 14, 0), z1 = actor('zealot', 17, 14, 0), z2 = actor('zealot', 21, 14, 0), pt = actor('patient', 19, 16, 3), so = actor('sophia', 24, 14, 1), w1 = actor('woman', 15, 17, 3), w2 = actor('man', 24, 17, 3); f.focus = mg; f.cam(); await fade(0, .6); await wait(500);
    await talk(['瑪格麗特修女', '孩子們，不要害怕。你們的痛苦，是星火在考驗你們的虔誠。'], ['病患', '聖女大人，求求您。我的手……已經沒有感覺了。'], ['瑪格麗特修女', '把手給我。閉上眼睛，獻上你的一切。']);
    AU.sfx('buff'); flashT = .5; f.quake = .4; await wait(900); f.emote('✦', pt, '#d8a030'); await wait(900); await talk(['', '（病患手臂上的灰白結晶碎裂脫落。人群爆出歡呼，許多人跪了下來。）'], ['病患', '不痛了……真的不痛了！神蹟，這是神蹟！'], ['莉亞:angry', '……不對。'], ['莉亞:angry', '那不是治療。她把紋蝕連同那個人的魔力，一起抽走了。再過一天，他連站都站不起來。'], ['萊恩:shock', '這麼多人看著，她居然……'], ['瑪格麗特修女', '今日的恩典到此為止。其餘的人，請到病房等候。']);
    await Promise.all([walkTo(mg, 19, 13, 60), walkTo(z1, 18, 13, 60), walkTo(z2, 20, 13, 60), walkTo(pt, 19, 14, 40)]); drop(mg, z1, z2, pt); AU.sfx('block'); f.focus = null; await wait(500);
    await walkTo(so, 21, 17, 80); f.emote('！'); await wait(600); await talk(['見習修女', '……對、對不起！我沒看路。'], ['', '（年輕的修女撞上萊恩，把一張摺起的紙條塞進他手裡。）'], ['見習修女:shock', '請不要喝這裡的聖水。拜託了。']); const zz = actor('zealot', 26, 14, 1); await walkTo(zz, 23, 17, 100); await talk(['狂熱祈禱者', '蘇菲亞，妳又離開書庫了。院長要妳回房反省。'], ['見習修女', '……是。']); await Promise.all([walkTo(so, 30, 15, 70), walkTo(zz, 31, 16, 75)]); drop(so, zz);
    await talk(['萊恩', '「禁書庫裡有七十一個人的名字。他們都沒有痊癒。請救救剩下的人。」'], ['賽拉斯', '看來有人比我們更早發現帳目不對。'], ['蓋倫', '正門關上了。那位姑娘冒這麼大的險，我們可不能裝作沒看見。'], ['賽拉斯:smile', '西邊有一扇側門。交給專業的來。']);
    drop(ga, li, si, w1, w2); f.trail = Array.from({ length:55 }, (_, i) => [f.x, f.y + Math.min(i, 48) * .9, 3]); f.cine = f.pan = f.solo = false; S.flags.miracle = 1; saveGame();
  },
  async rescue(e) {
    const f = field; await talk(['', '（門從外面反鎖著。裡面傳來細微的、規律的低語，像是在禱告。）'], ['賽拉斯', '從外面鎖的。這叫「反省」？在我們那邊叫關人。']); AU.sfx('move'); await wait(350); AU.sfx('ok'); await wait(300); openDoor(e); await fade(1);
    f.cine = f.pan = f.solo = true; f.x = 10 * T + 8; f.y = 21 * T + 8; f.dir = 0; f.trail = []; const so = actor('sophia', 10, 23, 3), ga = actor('garren', 9, 20, 0), li = actor('liya', 12, 21, 0), si = actor('silas', 11, 20, 0); f.cam(); await fade(0); await wait(400);
    await talk(['見習修女:shock', '……你們真的來了。'], ['萊恩', '妳就是寫紙條的人？'], ['蘇菲亞', '蘇菲亞・晨曦，見習修女。我負責抄寫書庫的紀錄。上個月，我抄到同一個名字出現了兩次。'], ['蘇菲亞', '一次是「痊癒返家」，一次是「抽取完畢」。同一天。'], ['蘇菲亞', '我去問瑪格麗特修女，她說我累了，需要反省。然後門就鎖上了。'], ['萊恩', '我在找一個人。艾莉絲，銀色頭髮，也許是被押送來的。'], ['蘇菲亞:shock', '你是……萊恩？她說過你會來。她說你會先問別人有沒有受傷，才問她在哪裡。']); f.emote('！'); await wait(600);
    await talk(['', '（走廊傳來急促的腳步聲。）'], ['鳥嘴醫師', '見習修女擅離反省室。連同訪客，一併送往地下。'], ['蓋倫:angry', '到我後面去，姑娘。']);
    if (await battle(['doctor', 'zealot', 'doctor'], { bg:'bg_abbey', noFlee:true }) !== 'win') return;
    await talk(['蘇菲亞', '各位有沒有受傷？'], ['賽拉斯:smile', '哈，公主說的就是這句話吧。'], ['蘇菲亞', '地下的入口被幻術藏起來了。書庫東邊的牆，摸起來是溫的。我的提燈可以照出它原本的樣子。'], ['蘇菲亞', '請帶我一起去。我抄了三年的名字，至少要親眼看看他們。']);
    drop(so, ga, li, si); f.trail = Array.from({ length:70 }, (_, i) => [f.x, f.y - Math.min(i, 30) * .9, 0]); f.cine = f.pan = f.solo = false; S.flags.lantern = 1; healAll(); toast('蘇菲亞 同行（尚未參戰）'); toast('提燈可以驅散毒霧、照出幻影牆'); saveGame();
  },
  async join() {
    const f = field; await fade(1, .5); f.cine = f.pan = f.solo = true; f.x = 22 * T + 8; f.y = 9 * T + 8; f.dir = 3; f.trail = []; const so = actor('sophia', 24, 8, 3), ga = actor('garren', 21, 10, 3), li = actor('liya', 26, 9, 3), si = actor('silas', 27, 10, 3); f.focus = so; f.cam(); AU.play(null); await fade(0, .6); await wait(700);
    await talk(['', '（一排玻璃槽立在牆邊，紫色的液體緩緩冒著泡。每一座裡面，都有一個人。）'], ['蘇菲亞', '……瑪爾塔婆婆。她上個月「痊癒返家」了。我還替她寫了祝福卡。'], ['莉亞', '還有脈搏的只剩下幾個。其他人……魔力被抽得一點都不剩。'], ['賽拉斯:angry', '這些管子全部接到同一個地方。他們在用人灌滿什麼東西。'], ['蘇菲亞:shock', '每天早上，我都帶著他們禱告。我告訴他們不要怕，只要相信就會好起來。'], ['蘇菲亞:shock', '是我……是我叫他們相信的。']); AU.play('camp'); f.emote('…', so, '#4a5a8a'); await wait(1300);
    await talk(['', '（提燈掉在地上。蘇菲亞跪了下來，哭得說不出話。沒有人知道該說什麼。）']); await walkTo(ga, 23, 9, 40); await wait(600);
    await talk(['', '（蓋倫蹲下身，解下那條磨得起毛的舊披肩，輕輕披在她的肩上。）'], ['蓋倫', '十六年前，我奉命去鎮壓一場礦工的罷工。上頭說，那些人是暴徒。'], ['蓋倫', '我站在他們面前，才發現他們手裡拿的不是武器，是空的飯盒。'], ['蘇菲亞', '……您後來怎麼做了？'], ['蓋倫', '我放下盾牌，辭了官。然後花了很多年，後悔自己沒有早一天看清楚。'], ['蓋倫', '姑娘，我不懂神學。可是我見過神蹟。坍方的時候，一群人徒手挖了三天，把一個不認識的孩子挖出來。'], ['蓋倫:smile', '真正的神蹟，是人扶著人站起來。不是寫在哪一條教條裡的東西。'], ['', '（過了很久，蘇菲亞擦乾眼淚，重新撿起了提燈。）'], ['蘇菲亞', '……這裡面，還有人活著。'], ['蘇菲亞:angry', '我要帶他們出去。如果教會說這是叛逃，那就當我叛逃吧。'], ['萊恩', '歡迎妳，蘇菲亞。']);
    S.party.push(newHero('sophia', S.party[0].lv)); S.bond.sophia = 0; S.flags.join3 = 1; AU.sfx('buff'); toast('蘇菲亞 加入隊伍！'); await wait(600); await say('', '出戰隊伍最多 4 人，其餘待機。待機隊員戰鬥後獲得 70% 經驗值。\n可在選單「陣型」替換，戰鬥中也能用「換人」。'); const ms = S.party.slice(1), i = await listMenu({ x:170, y:90, w:140, noCancel:true, title:'先讓誰待機？', items:ms.map(h => ({ label:HEROES[h.id].name, right:HEROES[h.id].role })) }); ms[i].off = 1;
    addBond('sophia', 2); addBond('garren', 1); healAll(); drop(so, ga, li, si); f.focus = null; f.trail = Array.from({ length:55 }, (_, i) => [f.x, f.y + Math.min(i, 40) * .9, 3]); f.cine = f.pan = f.solo = false; AU.play(f.m.music); S.flags.pd1 = 1; giveItem('hipotion', 3); giveItem('ration', 1); saveGame();
    await talk(['蘇菲亞', '「星火祈禱」可以回復大家，也能清除紋蝕。「提燈庇護」則能預先擋下紋蝕。'], ['賽拉斯', '總算有個正牌的補師了。蓋倫的包紮技術跟他的湯一樣糟。'], ['蘇菲亞', '管線匯集在南邊的主祭壇，由三座輸送閥供應。關掉它們，門就會打開。']);
  },
  async boss() {
    const f = field, b = f.m.ents.find(e => e.id === 'boss3'); f.dir = 0; f.cine = f.pan = true; f.emote('！'); await wait(400); AU.play(null); f.focus = b; await wait(1200);
    await talk(['瑪格麗特修女', '蘇菲亞。我教妳讀書，教妳禱告，而妳帶著無紋者回來見我。'], ['蘇菲亞', '修女，請您停手。他們都是來求您救命的人。'], ['瑪格麗特修女', '他們註定會死。與其讓那點餘燼白白熄滅，不如獻給聖火，再替世人延續一百年。這就是慈悲。'], ['萊恩:angry', '妳問過他們願不願意嗎？'], ['瑪格麗特修女', '羔羊不需要被詢問。'], ['蘇菲亞:angry', '那麼，我也不再需要您的祝福了。'], ['瑪格麗特修女', '……祈禱者啊，為我歌唱。讓這些異端，在蒼白之中懺悔。'], ['賽拉斯', '看到那兩個祈禱的沒有？他們在替她撐護盾。先解決他們，不然打再多下都沒用。']); f.focus = null;
    if (await battle(['marg', 'zealot', 'zealot'], { bg:'bg_lab', noFlee:true, after:'camp' }) !== 'win') return; S.flags.boss3 = 1; b.gone = true; f.trail = [];
    await talk(['', '（鐵香爐落在地上，滾了幾圈。瑪格麗特靠著祭壇，灰白的結晶從她的指尖爬上來。）'], ['瑪格麗特修女', '原來……這就是他們感受到的東西。'], ['蘇菲亞', '……把手給我。'], ['瑪格麗特修女', '妳還要救我？'], ['蘇菲亞', '我不知道。但是我不想變成會先問「值不值得」的人。'], ['', '（提燈的光籠罩住她。結晶停在了手腕，沒有再往上爬。）'], ['蓋倫', '姑娘，妳比老夫這輩子見過的騎士都要勇敢。'], ['萊恩', '祭壇後面有聲音。……是小孩子？']);
    f.cine = f.pan = false; addBond('sophia', 2); addBond('garren', 1); addBond('liya', 1); addBond('silas', 1); toast('還有委託沒完成的話，先回去一趟再調查祭壇'); saveGame();
  },
  async ending() {
    if (await ask('', '祭壇後方的小門裡，傳來孩子們的聲音。（調查後將結束第 3 章）', ['打開小門', '先等等']) !== 0) return; const f = field; f.cine = f.pan = f.solo = true; f.x = 24 * T + 16; f.y = 35 * T + 8; f.dir = 3; f.trail = []; const so = actor('sophia', 27, 35, 1), ga = actor('garren', 21, 35, 2), li = actor('liya', 20, 34, 2), si = actor('silas', 29, 34, 1); AU.sfx('block'); await wait(500); const ks = [22, 23, 26, 27].map((x, i) => actor(i % 2 ? 'girl' : 'child', x, 36, 3)); await wait(700);
    await talk(['孩子', '蘇菲亞姊姊！銀頭髮的姊姊說，只要乖乖等著，妳就會來開門！'], ['蘇菲亞:shock', '一、二、三……十二個。全部都在。大家都還在！'], ['萊恩', '銀頭髮的姊姊……是艾莉絲？'], ['蘇菲亞', '三天前，她確實被押送到這裡。瑪格麗特修女正要把這些孩子送進玻璃槽。'], ['蘇菲亞', '她說：「我會乖乖走進主祭壇，不必你們動手。條件是，這十二個孩子一個都不能少。」'], ['蓋倫:shock', '公主她……是自願去的？'], ['蘇菲亞', '她明明有機會逃走的。鎖是開著的，我親手開的。她只是搖搖頭，把鑰匙塞進我手裡。'], ['萊恩', '……'], ['賽拉斯', '喂，王子。別把指環握得那麼緊，手會流血的。'], ['萊恩:smile', '她一直都是這樣。下棋的時候也是，總是先想好要保護哪顆棋子。']);
    AU.sfx('item'); toast('獲得 鏽蝕的矮人鑰匙'); await talk(['蘇菲亞', '這就是那把鑰匙。她要我轉告你：「在追上我之前，先去矮人的沉沒礦坑。」'], ['蘇菲亞', '「建國的歷史是從那裡開始說謊的。知道真相之後，你還願意來找我，我會很高興。」'], ['莉亞', '她連自己被關在哪裡都不說，卻把下一站寫得清清楚楚。'], ['萊恩', '因為她相信我們會走完這條路。……出發吧，去沉沒礦坑。'], ['蘇菲亞', '請等我一下。我想先跟孩子們一起，把那首歌唱完。']);
    S.flags.clear3 = 1; drop(so, ga, li, si, ...ks); f.solo = f.cine = f.pan = false; saveGame(); await fade(1, 1.2); AU.play('title'); const t = Math.floor(S.time / 60), B = k => bondLvOf(S.bond[k]);
    await slides(['第 3 章　哭泣的蒼白修道院\n\n— 完 —', `隊伍等級　Lv.${S.party[0].lv}　　遊玩時間　${t} 分鐘\n羈絆　蓋倫 Lv.${B('garren')}・莉亞 Lv.${B('liya')}・賽拉斯 Lv.${B('silas')}・蘇菲亞 Lv.${B('sophia')}\n委託　${['kingDone', 'wifeDone', 'hymnDone', 'minerDone'].filter(F).length}/4\n\n次回：沉沒地脈與巨人熔爐`]); await CH4.begin();
  }
};
const CAMP3 = [
  { b:['sophia'], l:[['', '（蘇菲亞雙手合十，對著營火低聲唸著什麼。唸了很久。）'], ['萊恩', '在禱告嗎？'], ['蘇菲亞', '在唸名字。七十一個。我怕自己有一天會忘記。'], ['萊恩', '……我可以一起記嗎？'], ['蘇菲亞:smile', '那麼，請從瑪爾塔婆婆開始。她很會烤蘋果派。']] },
  { b:['sophia', 'garren'], l:[['蘇菲亞', '蓋倫先生，您的披肩我洗好了。破掉的地方也補起來了。'], ['蓋倫:shock', '這個……繡的是什麼？'], ['蘇菲亞', '盾牌。旁邊那個是您。'], ['賽拉斯:smile', '我還以為是馬鈴薯。'], ['蓋倫:smile', '老夫覺得很像。明天就披上。']] },
  { b:['sophia', 'silas'], l:[['賽拉斯', '修女小姐，問妳個專業問題。偷壞人的錢算不算罪？'], ['蘇菲亞', '算。'], ['賽拉斯', '……連考慮都不考慮？'], ['蘇菲亞:smile', '不過，每個月放一袋麵包在黑市的角落，應該可以抵掉不少。'], ['賽拉斯:shock', '誰告訴妳的？！']] },
  { b:['liya', 'sophia'], l:[['莉亞', '聖堂說我是女巫，要把我燒掉。現在我跟修女睡同一個帳篷。'], ['蘇菲亞', '其實……小時候我偷看過您的論文。被沒收之前看了兩遍。'], ['莉亞:shock', '哪一篇？'], ['蘇菲亞', '《論霜晶之生成》。第三章的註腳非常好笑。'], ['莉亞:smile', '……妳是第一個看註腳的人。']] }
];
const quests3 = Q => {
  if (F('qKing')) Q.push(['懸賞：沼王', F('kingDone') ? '已領取賞金。' : F('elite3') ? '回去找沼澤獵人領取賞金。' : '打倒霧鎖沼澤南側泥灘的沼王。弱點：刺、冰、雷。', F('kingDone')]);
  if (F('qWife')) Q.push(['等待的妻子', F('wifeDone') ? '夫妻團聚了。' : F('pd3') ? '回修道院庭院告訴婦人。' : '婦人的丈夫半個月前進了修道院，左手戴著草編戒指。', F('wifeDone')]);
  if (F('qHymn')) Q.push(['沉默的唱詩班', F('hymnDone') ? '孩子們又開始唱歌了。' : hymns() === 3 ? '把樂譜交給庭院的敲鐘人。' : `在修道院裡尋找撕散的聖歌樂譜（${hymns()}/3）。`, F('hymnDone')]);
  if (F('qMiner')) Q.push(['老礦工的哨子', F('minerDone') ? '蓋倫收下了遲到十六年的謝意。' : F('whistle') ? '把哨子還給病房的老礦工。' : '哨子被丟在地下最裡面、牆後的房間。', F('minerDone')]);
};
// ----- 野外物件與天氣 -----
function drawEnt3(g, e, X, Y, cx, cy, t) {
  if (e.kind === 'mist') { for (let i = 0; i < e.w * e.h * 2; i++) { const x = e.x * T - cx + (i * 37 % (e.w * 16)) + Math.sin(t * .7 + i * 1.7) * 7, y = e.y * T - cy + (i * 23 % (e.h * 16)) + Math.cos(t * .5 + i) * 4, r = 15 + i % 4 * 4, q = g.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, 'rgba(150,70,205,.34)'); q.addColorStop(1, 'rgba(110,40,170,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } return; }
  if (e.kind === 'illu') { const hd = IMG['il_' + e.id], at = HD_IL[e.id]; if (hd && at) { g.imageSmoothingEnabled = true; g.drawImage(hd, at[0] * T - cx, at[1] * T - cy, hd.width / 1.5, hd.height / 1.5); g.imageSmoothingEnabled = false; if (F('lantern')) { g.fillStyle = `rgba(255,226,150,${.14 + Math.sin(t * 3) * .1})`; g.fillRect(e.x * T - cx, e.y * T - cy - 8, e.w * T, e.h * T + 8); } return; } const W = THEME[field.m.theme].wall, V = e.veil; g.fillStyle = W[3]; g.fillRect(V[0] * T - cx, V[1] * T - cy, V[2] * T, V[3] * T); const L = e.x * T - cx, U = e.y * T - cy, h = e.h * T, w = e.w * T; g.fillStyle = W[0]; g.fillRect(L, U - 8, w, h + 8); g.fillStyle = W[2]; for (let y = 0; y < h + 8; y += 4) { g.fillRect(L, U - 8 + y + 3, w, 1); for (let x = (y / 4 % 2) * 4; x < w; x += 8) g.fillRect(L + x, U - 8 + y, 1, 4); } if (F('lantern')) { g.fillStyle = `rgba(255,226,150,${.14 + Math.sin(t * 3) * .1})`; g.fillRect(L, U - 8, w, h + 8); } return; }
  if (!e.img) return; const cX = X + ((e.w || 1) - 1) * 8, im = { vent:F(e.id) ? 'ventIce' : 'vent', candle:F(e.id) || F('d4') ? 'candleOn' : 'candle', pod:F(e.id) ? 'podOpen' : 'pod', valve:F(e.id) ? 'valveOff' : 'valve' }[e.img] || e.img; spr(MISC[im], cX, Y + 1);
  if (e.img === 'vent' && !F(e.id)) for (let i = 0; i < 4; i++) { const p = (t * .5 + i / 4) % 1; g.fillStyle = `rgba(180,100,230,${.6 - p * .6})`; g.fillRect(X - 3 + Math.sin(t * 2 + i * 2) * 5, Y - 8 - p * 26, 3, 3); }
  if ((e.img === 'page' || e.img === 'whistle') && Math.sin(t * 3 + e.x) > .3) { g.fillStyle = '#fff6c8'; g.fillRect(X + 4, Y - 13, 1, 5); g.fillRect(X + 2, Y - 11, 5, 1); }
}
function weather3(g, m, t, cx, cy) {
  if (m.wx === 'rain') { g.fillStyle = 'rgba(190,205,240,.34)'; for (let i = 0; i < 70; i++) { const x = ((i * 71 - t * 60 - cx) % 500 + 500) % 500, y = ((i * 43 + t * (300 + i % 5 * 30) - cy) % 290 + 290) % 290; g.fillRect(x, y, 1, 7); g.fillRect(x - 1, y + 7, 1, 3); } for (let i = 0; i < 14; i++) { const p = (t * 1.6 + i * .31) % 1; if (p > .4) continue; const x = ((i * 89 - cx) % 500 + 500) % 500, y = ((i * 57 - cy) % 290 + 290) % 290; g.fillRect(x - p * 8, y, 2 + p * 16, 1); } }
  if (m.wx === 'rain' && m.id === 'marsh' || m.wx === 'bubble') for (let i = 0; i < 20; i++) { const p = (t * .22 + i * .137) % 1, x = ((i * 113 + Math.sin(t + i) * 8 - cx) % 500 + 500) % 500, y = ((i * 67 - p * 60 - cy) % 290 + 290) % 290, s = 1 + i % 3; g.fillStyle = `rgba(190,110,245,${(1 - p) * .6})`; g.fillRect(x, y, s + 1, s + 1); g.fillStyle = `rgba(240,210,255,${(1 - p) * .6})`; g.fillRect(x, y, 1, 1); }
  if (m.wx === 'dust') for (let i = 0; i < 24; i++) { const x = ((i * 97 + Math.sin(t * .3 + i) * 22 - cx) % 500 + 500) % 500, y = ((i * 61 + t * 5 - cy) % 290 + 290) % 290; g.fillStyle = `rgba(230,225,255,${.18 + Math.sin(t * 1.6 + i) * .12})`; g.fillRect(x, y, 1, 1); }
}

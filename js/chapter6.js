'use strict';
// ===== 終章：黎明之前的審判（劇情、居民、機關、深談、兩種結局）=====
const CH6_ASSETS = ['bg_capital','bg_abyss','bg_core','end_rain','end_guard','end_harbor','end_village','b_alice_atk','b_alice_low','p_king'].concat(...['husk','hound6','shade','prism','chainward','victor6','astra'].map(k => [k, 'm_' + k, 'f_' + k]), [...PROP6, ...MISC6].map(k => 'o6_' + k));
Object.assign(FACE, { 國王:'p_king', 瑪爾塔:FACE['瑪爾塔'] || 'p_martha' });
Object.assign(WALK, {
  king6:   { style:'slick', hair:'#a8aab4', skin:'#dcb08c', top:'#7a2434', arm:'#7a2434', glove:'#dcb08c', leg:'#3a3a5c', boot:'#2c2430', beard:'#dcdee6', cape:'#8a2438', neck:'#e8c46a', clasp:'#f4d880', robe:1, wide:1 },
  soldier6:{ style:'helm', hair:'#7a86ac', skin:'#1a1c2c', top:'#3c5a9c', arm:'#8a96b8', glove:'#4a5474', leg:'#46507a', boot:'#343a56', cape:'#2c4684', pad:'#a8b4d0', strap:'#d8b46a', wide:1, sword:1 }
});
const FIVE = ['garren', 'liya', 'silas', 'sophia', 'alice'], cuts6 = () => ['an1', 'an2', 'an3', 'an4'].filter(F).length, letters6 = () => ['le1', 'le2', 'le3'].filter(F).length, lamps6 = () => ['lm1', 'lm2', 'lm3', 'lm4'].filter(F).length, groups6 = () => ['gp1', 'gp2'].filter(F).length;
const lv6 = k => bondLvOf(S.bond[k] || 0), trueOk = () => FIVE.every(k => lv6(k) >= 5) && F('steamDone');
const objective6 = () => F('clear6') ? '旅程已經結束。再次走向星核，可以看看另一個選擇' : F('astraDone') ? '走向星核，決定世界的明天' : !F('met6') ? '和營地裡前來支援的人們談談（灰燼村村長）' : !F('rub6') ? (groups6() < 2 ? `救出兩側街區受困的人（${groups6()}/2）` : '回到中央大道，和大家一起搬開倒塌的石牆') : !F('dk6') ? (F('kingMet') ? '調查王座後方的石門' : '穿過廣場進入王城，尋找國王') : cuts6() < 4 ? `斬斷星核深淵的鎖鏈錨點（${cuts6()}/4）` : !F('inEdge') ? '踏上星橋，前往深淵之緣' : !F('dg6') ? '在最後的營火旁和夥伴們說說話，準備好就打開北側的門' : '走向星核';

// ----- 圖片場景：全螢幕插畫配字幕。fx：rain 金色星雨、smoke 蒸汽、ember 地底火光 -----
async function scenes(ls) {
  const s = { i:0, a:0, t:0, update(dt) { this.t += dt; this.a = Math.min(1, this.a + dt * 1.2); }, draw() {
    const g = G2, c = ls[this.i], im = IMG[c.img]; g.fillStyle = '#060818'; g.fillRect(0, 0, VW, VH); g.globalAlpha = this.a; const z = 1.04 + Math.sin(this.t * .12) * .02; if (im) g.drawImage(im, 240 - 240 * z, 135 - 135 * z, VW * z, VH * z);
    if (c.fx === 'rain') for (let i = 0; i < 120; i++) { const v = 26 + i % 5 * 14, x = ((i * 97 - this.t * v * .35) % 500 + 500) % 500, y = (i * 53 + this.t * v) % 280, l = 3 + i % 4 * 2; g.fillStyle = i % 4 ? `rgba(255,214,130,${.35 + i % 3 * .2})` : 'rgba(255,250,224,.9)'; g.fillRect(x, y, 1, l); g.fillRect(x - 1, y + l, 3, 1); }
    if (c.fx === 'smoke') for (let i = 0; i < 16; i++) { const p = (this.t * .08 + i / 16) % 1, q = 7 + p * 22; g.fillStyle = `rgba(244,240,236,${.5 * (1 - p)})`; g.beginPath(); g.arc(267 + p * 70 + Math.sin(i * 2) * 4, 122 - p * 86, q * .6, 0, 7); g.fill(); }
    if (c.fx === 'ember') for (let i = 0; i < 40; i++) { const p = (this.t * .14 + i * .173) % 1; g.fillStyle = `rgba(255,${190 + i % 3 * 25},110,${Math.sin(p * 3.14) * .8})`; g.fillRect(240 + Math.sin(i * 7) * 110 + Math.sin(this.t + i) * 6, 235 - p * 190, 1 + i % 2, 1 + i % 2); }
    if (c.cast) c.cast.forEach(([k, x, y, f], i) => { g.fillStyle = 'rgba(14,20,30,.4)'; g.beginPath(); g.ellipse(x, y - 1, 25, 5, 0, 0, 7); g.fill(); spr(IMG[k], x, y, { flip:f, sy:1 + Math.sin(this.t * 2 + i) * .01 }); });
    if (c.text) { const L = c.text.split('\n'), h = L.length * 19 + 22, q = g.createLinearGradient(0, VH - h - 26, 0, VH); q.addColorStop(0, 'rgba(6,8,24,0)'); q.addColorStop(.35, 'rgba(6,8,24,.82)'); q.addColorStop(1, 'rgba(6,8,24,.94)'); g.fillStyle = q; g.fillRect(0, VH - h - 26, VW, h + 26); L.forEach((l, k) => txt(l, 240, VH - h + 8 + k * 19, { size:12, align:'center', bold:false, col:'#f6eed4' })); txt('▼', 466, 262, { size:8, align:'right', col:'#d9bd7a' }); }
    g.globalAlpha = 1; } };
  scene = s; for (s.i = 0; s.i < ls.length; s.i++) { s.a = ls[s.i].keep ? 1 : 0; await fade(0, .8); if (ls[s.i].talk) await talk(...ls[s.i].talk); else await new Promise(r => { const m = push({ kind:'slide', draw() { hit(0, 0, VW, VH, () => m.key('ok')); }, key(k) { if (k === 'ok' || k === 'no') { pop(m); r(); } } }); }); const n = ls[s.i + 1]; if (!n || !n.keep) await fade(1, .7); if (!n) break; }
}

// ----- 機關 -----
const ANCHORS = {
  an1:{ who:'garren', act:'讓蓋倫擊碎錨點', el:'打', pre:[['蓋倫', '這鎖鏈比城牆的樑還粗。……老夫扛了十六年王家的盾，今天就用它來砸王家的鎖。']], mem:[['', '（錨點碎裂。一段不屬於任何人的記憶，流進了所有人的心裡。）'], ['', '（——很冷的夜晚。一顆小小的星星落在雪地上，看見一群人圍在一起發抖。它好奇地靠了過去，讓自己亮了一點。）'], ['', '（人們笑了。那是它第一次，聽見別人說「謝謝」。）'], ['蘇菲亞', '……它是自己走過來的。沒有人抓它。'], ['蓋倫', '是啊。它本來是來幫忙的。']] },
  an2:{ who:'liya', act:'讓莉亞凍裂錨點', el:'冰', pre:[['莉亞', '迴路在外殼底下。凍到最脆，再輕輕一敲。……忍一下，很快就不痛了。']], mem:[['', '（——人越來越多，火也要越來越大。國王說：「別走，好嗎？我的孩子們還會冷。」）'], ['', '（星星點了點頭。於是第一道鎖鏈，是它自己伸出手接過來的。）'], ['莉亞:shock', '……它答應了？'], ['萊恩', '它答應的是一道。後來的十一道，沒有人問過它。']] },
  an3:{ who:'silas', act:'讓賽拉斯拆開錨點', el:'刺', pre:[['賽拉斯', '十二道鎖，同一個鎖匠的手藝。……做工很細。做的人，手一直在抖。']], mem:[['', '（——矮人鐵匠跪在鎖鏈前面，把臉埋在手裡。國王站在他身後，什麼也沒有說。）'], ['', '（星星問：「春天來了嗎？」沒有人敢回答它。）'], ['賽拉斯', '……連鎖匠都知道這是錯的。'], ['艾莉絲', '知道是錯的，還是做了。然後把它寫成神話。這就是我們的歷史課本。']] },
  an4:{ who:'sophia', act:'讓蘇菲亞為它祈禱', el:'光', pre:[['蘇菲亞', '我不想用力氣。請讓我，好好跟它說一次話。']], mem:[['', '（她把提燈放在鎖鏈旁邊，輕輕唱起修道院的搖籃曲。鎖鏈一環一環，自己鬆開了。）'], ['', '（——三百年。它一直數著每一個在火光旁邊長大的孩子。數到後來，它已經分不清自己是在哭，還是在發光。）'], ['', '（「有人來了。」它說。「有人，走到這裡來了。」）'], ['蘇菲亞', '……它一直在等。不是等誰來救它，是等誰來跟它說說話。']] }
};
const LETTERS = {
  le1:[['', '（花盆底下壓著一封信。封蠟是銀月的徽記，日期是訂婚典禮的前一天。）'], ['', '（「給明天的我：如果計畫順利，妳會被抓走。別怕。棋盤上最安全的位置，是對手以為已經吃掉的那一格。」）'], ['萊恩', '……她在被抓走以前，就已經決定要被抓走了。'], ['艾莉絲:shock', '等、等等，那是——為什麼這裡的花盆沒有碎？！']],
  le2:[['', '（信塞在衛兵室的磚縫裡，字跡比上一封潦草。）'], ['', '（「我試算了四十七種可能。每一種的最後一步，都需要他自己走過來。我沒有辦法替他走。這是整個計畫裡，我最討厭的一步。」）'], ['蓋倫:smile', '公主殿下，您的臉很紅。'], ['艾莉絲', '是火光。這條街到處都是火光。']],
  le3:[['', '（露台欄杆的夾層裡，最後一封信。信紙上只有兩行。）'], ['', '（「如果他沒有來，也沒關係。」）'], ['', '（下一行被劃掉了，但還是看得見：「有關係。我會很難過。」）'], ['萊恩', '……'], ['艾莉絲', '……你可以不要唸出聲音嗎。']]
};
async function interact6(e) {
  const id = e.id, f = field;
  if (e.img === 'letter6') { e.gone = true; S.flags[id] = 1; S.flags.qLet = 1; f.m.block(e.x, e.y, 1, 1, 0); AU.sfx('item'); toast(`找到沒有寄出的信（${letters6()}/3）`); await talk(...LETTERS[id]); if (letters6() === 3) await CH6.balcony(); saveGame(); return; }
  if (e.img === 'lamp6') { if (F(id)) return say('', '街燈亮著溫暖的光。'); if (await ask('', '熄滅的星紋街燈。燈罩裡還留著一點點餘溫。', ['讓蘇菲亞點亮它', '離開']) !== 0) return; S.flags[id] = S.flags.qLamp = 1; f.emote('✦', null, '#d8a030'); AU.sfx('buff'); await wait(500); toast(`點亮了街燈（${lamps6()}/4）`); if (lamps6() === 1) await talk(['蘇菲亞', '不用星紋石，只用燈油也能亮的。小一點、暗一點，可是是自己的光。']); if (lamps6() === 4) await talk(['萊恩', '整條街都看得見路了。'], ['莉亞:smile', '去跟那孩子說吧。他大概從剛剛就一直踮著腳在看。']); saveGame(); return; }
  if (id === 'gp1') { if (F(id)) return say('', '瓦礫已經清開了。'); if (!F('met6')) return say('', '瓦礫堆底下好像有聲音。先去營地問問情況，多找些人手吧。'); if (await ask('', '倒塌的樑柱底下，有人在敲打求救。', ['讓蓋倫撐起樑柱', '離開']) !== 0) return;
    f.cine = true; f.emote('！', null, '#c07030'); await wait(400); for (let i = 0; i < 3; i++) { AU.sfx('hit'); f.quake = .5; await wait(380); } AU.sfx('block'); S.flags[id] = 1; const a = actor('soldier6', e.x, e.y + 1, 0), b = actor('soldier6', e.x + 1, e.y + 1, 0); await wait(400);
    await talk(['王城士兵', '咳、咳……得救了。你是……二王子？'], ['王城士兵', '我認得你。婚宴那晚，我站在門口，聽見大家在笑「那個無紋的」。我也跟著笑了。'], ['萊恩', '你的腿還能走嗎？'], ['王城士兵', '……可以。殿下，請下命令吧。'], ['萊恩:smile', '不是命令。是拜託。中央大道的石牆，靠我們六個人搬不動。'], ['王城士兵', '那就不只六個人。第三小隊，全員起立！']); toast(`救出受困的士兵（${groups6()}/2）`); walkTo(a, 21, 28, 110); await walkTo(b, 20, 28, 110); drop(a, b); f.cine = false; saveGame(); return; }
  if (id === 'gp2') { if (F(id)) return say('', '火已經熄了，牆上還結著薄薄的冰。'); if (!F('met6')) return say('', '紫色的火焰封住了屋子。先去營地問問情況吧。'); if (await ask('', '紫色的星火封住了門口，裡面傳來孩子的哭聲。', ['讓莉亞凍住火焰', '離開']) !== 0) return;
    f.cine = true; f.emote('✦', null, '#4a90e0'); AU.sfx('冰'); await wait(600); AU.sfx('glass'); flashT = .15; S.flags[id] = 1; const a = actor('woman', e.x, e.y + 1, 0), b = actor('child', e.x + 1, e.y + 1, 0), c = actor('man', e.x - 1, e.y + 1, 0); await wait(400);
    await talk(['王城居民', '冰……？妳是，通緝令上的那個冰之女巫？'], ['莉亞', '對，散播瘟疫、吃小孩、會走路的災難。要不要出來？'], ['小女孩', '姊姊的手好冰喔。好舒服。'], ['莉亞:shock', '……'], ['王城居民', '那張通緝令，是我印的。我開印刷鋪。……對不起。我連問都沒有問過，就印了三千張。'], ['莉亞', '那你欠我三千張。等天亮了，印點別的吧。'], ['王城居民', '好。……我們也來搬石頭。我別的不行，力氣是推印刷機練出來的。']); toast(`救出受困的居民（${groups6()}/2）`); walkTo(a, 34, 28, 100); walkTo(b, 35, 28, 100); await walkTo(c, 33, 27, 110); drop(a, b, c); f.cine = false; saveGame(); return; }
  if (id === 'rub6') { if (groups6() < 2) return talk(['蓋倫', '整面城牆都倒在路上了。老夫一個人，就算年輕二十歲也推不動。'], ['艾莉絲', '兩側的街區還有人受困。先去救人。人手，會自己來的。']); return CH6.lift(e); }
  if (id === 'dk6') { if (!F('kingMet')) return say('', '王座後方有一扇沉重的石門，門上刻著十二道鎖鏈。旁邊好像有人受了傷。'); if (await ask('', '石門後面傳來低沉的脈動，像很慢、很慢的心跳。', ['推開石門', '先等等']) !== 0) return; f.quake = 1; openDoor(e); saveGame(); return talk(['賽拉斯', '往下的樓梯，沒有盡頭那種。'], ['艾莉絲', '三百年來，每一任國王都坐在這扇門的正上方。每天晚上都聽得見它的聲音，然後告訴自己，那是風。'], ['萊恩', '走吧。這次，去聽它說完。']); }
  if (id === 'dg6') { if (await ask('艾莉絲', '門的另一邊就是星核。踏進去以後，就沒有回頭路了。……大家都說完想說的話了嗎？', ['打開最後的門', '再待一會']) !== 0) return; f.quake = .6; openDoor(e); saveGame(); return talk(['萊恩', '六個人一起進去。'], ['蓋倫', '六個人一起出來。'], ['賽拉斯:smile', '這種台詞，通常要扣一成當作不吉利的稅。……這次免收。']); }
  if (e.img === 'anchor6') { if (F(id)) return say('', '斷裂的錨點。殘存的鎖環上，刻著已經看不清楚的誓詞。'); const A = ANCHORS[id]; if (await ask('', '粗大的星紋鎖鏈從虛空中垂下，釘在古老的錨點上，隨著心跳一緊一鬆。', [A.act, '離開']) !== 0) return;
    f.cine = true; await talk(...A.pre); if (A.who === 'sophia') { AU.sfx('heal'); f.emote('♪', null, '#d8a030'); await wait(1000); } else { AU.sfx(A.el === '冰' ? '冰' : 'move'); await wait(450); AU.sfx(A.el === '打' ? 'hit' : 'slash'); } f.quake = 1; flashT = .25; AU.sfx('glass'); S.flags[id] = 1; for (const b of f.m.ents) if (b.kind === 'sbr' && b.an.every(F)) f.m.block(b.x, b.y, b.w, b.h, 0); await wait(700);
    await talk(...A.mem); toast(cuts6() < 4 ? `斬斷鎖鏈錨點（${cuts6()}/4）　星橋浮現了` : '四座錨點全部斬斷　通往深淵之緣的星橋浮現了'); addBond(A.who, 2); if (cuts6() === 4) await talk(['', '（深淵的最深處，有一道聲音，很輕地嘆了一口氣。緊接著，紫色的火光沖天而起。）'], ['艾莉絲', '是維克多。他感覺到了。'], ['萊恩', '……走。別讓它一個人等。']); f.cine = false; saveGame(); return; }
  if (id === 'star6') return F('astraDone') ? CH6.choice() : null;
}

// ----- 居民 -----
Object.assign(NPC, {
  async elder6() { if (!F('met6')) return CH6.meet(); await say('村長', F('rub6') ? '去吧，孩子。灰燼村的人都在這裡守著，一步也不退。' : '兩側的街區還有人困著。士兵也好、貴族也好，凍僵的手摸起來都是一樣的。'); },
  async martha6() {
    if (F('elite6') && F('qStar6') && !F('star6Done')) { S.flags.star6Done = 1; await talk(['瑪爾塔', '初代鎖衛的核心……三百年前的東西，你們真的把它拆了。'], ['瑪爾塔', '賽拉斯。你欠我的債，從今天起一筆勾銷。'], ['賽拉斯:shock', '……婆婆，妳是不是生病了？'], ['瑪爾塔', '囉嗦。天亮以後，自己的命自己賺。']); S.gold += 3000; toast('獲得 3000 金幣'); giveItem('phoenix', 3); addBond('silas', 5); return; }
    if (F('met6') && !F('qStar6')) { S.flags.qStar6 = 1; await talk(['瑪爾塔', '最後一筆生意。王城底下有一尊「初代鎖衛」，是當年專門看守星核的。'], ['瑪爾塔', '牠不分敵我，只認鎖鏈。留著牠，待會你們會被從背後捅一刀。怕打、怕雷、怕風，拆掉牠，3000 金幣。']); toast('接下懸賞：初代鎖衛'); }
    else await say('瑪爾塔', '今天全部成本價。……別問了，再問就漲回去。'); await shop('地下黑市・王城分店', ['hipotion', 'megaether', 'phoenix', 'herb', 'ration', 'bouquet', 'mead', 'page', 'dice', 'candle']);
  },
  async balin6() {
    if (!F('steamDone') && F('elite6')) { S.flags.steamDone = 1; await talk(['巴林:shock', '等等，你背後那個……初代鎖衛的核心？！'], ['巴林', '芙蕾雅的圖紙，一直缺最後一塊。她寫著：「壓力要從外面鎖住，不是從裡面燒。」老頭子看了十年，看不懂。'], ['巴林', '……這顆核心就是答案。原來祖先打的鎖，反過來用，就是一座爐子。'], ['艾莉絲', '不需要星塵，只需要水和煤。我可以幫忙算剩下的部分。'], ['巴林', '哈……哈哈！芙蕾雅，妳聽見了嗎！']); toast('巴林完成了「蒸汽核心」'); addBond('garren', 3); saveGame(); return; }
    await talk(...(F('steamDone') ? [['巴林', '看見那個冒煙的大傢伙沒有？芙蕾雅的蒸汽爐。沒用半點星塵，已經煮了三百碗熱湯。'], ['巴林', '我的祖先替你的祖先打了十二道鎖。今天，我帶著我女兒的圖紙，來還這筆債。'], ['巴林', '小子，不管你在底下怎麼選，上面的爐子，矮人會想辦法讓它一直燒著。']] : [['巴林', '我的祖先替你的祖先打了十二道鎖。今天我帶了六十把鎚子來，能砸的，我們都替你砸開。'], ['巴林', '只是……要是那顆星真的滅了，我們拿什麼過冬？我這個老頭子，答不出來。'], ['巴林', '芙蕾雅的圖紙還缺一塊。要是能拆開一尊初代的星紋機關，看看裡面……唉，說說而已。']])); if (!F('balinGift') && F('met6')) { S.flags.balinGift = 1; await say('巴林', '帶著。礦坑裡最後的存貨，喝了嗆鼻，但救命。'); giveItem('hipotion', 6); } },
  async smith6() { await say('矮人鐵匠', '銀月的細劍、聖堂的提燈、什麼都修！公主殿下那把備用劍也太委屈了，換一把吧。'); await shop('矮人行腳武器鋪', ['garren5', 'liya5', 'silas5', 'sophia5', 'alice5'], true); },
  async cap6() { await talk(...(F('rub6') ? [['逃兵隊長', '街道由我們守住。這次，我會看清楚自己守的是誰。'], ['蓋倫', '……把背挺直，隊長。你現在站的位置，很像樣。']] : [['逃兵隊長', '聖堂騎士、王城衛兵、灰燼村的礦工，現在站在同一條線上。沒有人問誰有星紋。'], ['逃兵隊長', '街上的石像鬼，以前是我的同袍。……請讓他們安息。']])); },
  async folk6() { await say('王城居民', F('gp2') ? '印刷鋪的老闆說，天亮要印新的告示。標題他想好了：「我們錯了」。' : '我從窗戶看過你好幾次，殿下。從來沒有想過，會是你回來。'); },
  async boy6() {
    if (F('lampDone')) return say('男孩', '我把這條街的燈都數過了，四盞。等春天，我要數到一百盞！');
    if (lamps6() === 4) { S.flags.lampDone = S.flags.qLamp = 1; await talk(['男孩', '亮了！全部都亮了！'], ['蘇菲亞:smile', '不會熄的喔。只要有人記得加油，它就會一直亮著。'], ['男孩', '那我來加！我每天都來加！'], ['男孩', '這是格雷姆的項圈上掉下來的鈴鐺，還有村裡大家要我帶來的。給你們！']); S.gold += 1200; toast('獲得 1200 金幣'); giveItem('megaether', 3); addBond('sophia', 5); addBond('liya', 3); return; }
    if (!F('qLamp')) { S.flags.qLamp = 1; await talk(['萊恩:shock', '你不是灰燼村的……格雷姆的小主人？'], ['男孩', '嗯！村長說大家都要來，我就來了。可是這裡好黑，比我們村子還黑。'], ['男孩', '街上有四盞燈，都不亮了。姊姊的燈會亮，可不可以分一點給它們？']); return toast('接下委託：四盞街燈'); }
    await say('男孩', `西邊一盞、東邊一盞，廣場還有兩盞。（已點亮 ${lamps6()}/4）`);
  },
  async king6() { return CH6.king(); },
  async gd6() { await say('王城士兵', '醫官說陛下撐得過去。……殿下，歡迎回家。'); },
  async gd7() { await say('王城士兵', '審判長從天上墜下來，穿過王座直接落到底下。陛下是為了推開我們，才被石頭壓到的。'); },
  e_garren:() => CH6.deep('garren'), e_liya:() => CH6.deep('liya'), e_silas:() => CH6.deep('silas'), e_sophia:() => CH6.deep('sophia'), e_alice:() => CH6.deep('alice')
});

// ----- 最後的營火：依羈絆等級變化的深談。lo 低、mid 中、hi 為 Lv.5 專屬劇情 -----
const DEEP = {
  garren:{ w:'garren6', lo:[['蓋倫', '殿下……不，萊恩。老夫話不多，只說一句。這次，老夫會站在對的那一邊。']], mid:[['蓋倫', '這面盾十六年的凹痕，每一道老夫都說得出來歷。'], ['蓋倫', '最新的這一道，是灰燼村。那是第一道，讓老夫覺得驕傲的。']],
    hi:[['蓋倫', '……那晚陛下把你交給我的時候，說的不是「保護王子」。'], ['蓋倫', '他說：「蓋倫，那孩子沒有劍。你當他的盾，當到他找到為止。」'], ['萊恩', '……你從來沒有告訴過我。'], ['蓋倫:smile', '因為你早就找到了。不是破曉無紋，是在灰燼村拆披風的那一晚。'], ['蓋倫', '這是老家城門的鐵做的。門板沒守住，老夫把鉸鏈撿了回來，重新打過。'], ['蓋倫', '這次的門，老夫不會再讓它倒了。等回去……陪老夫去看看那十九座墳吧。老夫想帶花去。']] },
  liya:{ w:'liya6', lo:[['莉亞', '別一臉要去送死的樣子。你要是死了，我替你保管的那句話要還給誰？']], mid:[['莉亞', '你還記得嗎？你說想讓「祈禱春天早點來」這種事，變得不必要。'], ['莉亞:smile', '我本來是打算拿來笑你的。結果，我每天都在想那個畫面。']],
    hi:[['莉亞', '我燒掉研究的那天，留下了一頁。上面只有一個算式。'], ['莉亞', '「紋蝕，是星核的眼淚結成的晶。」要讓它停下來，不是治好人，是讓它別再哭了。'], ['莉亞', '我一直不敢說。因為說出來，就等於承認我那十九個病人，一開始就救不了。'], ['萊恩', '妳握著他們的手，直到最後。他們沒有一個人是自己走的。'], ['莉亞:shock', '……你這個人，真的很會在奇怪的時候說奇怪的話。'], ['莉亞:smile', '我在第十九座墳旁邊，種了一棵樹。沒有第二十座墳。這根杖，是那棵樹第一根自己掉下來的枝條。'], ['莉亞', '走吧，笨蛋王子。去叫它別哭了。']] },
  silas:{ w:'silas6', lo:[['賽拉斯', '先說好，這趟結束以後要加錢。……活著回來再談。']], mid:[['賽拉斯', '我丟這枚硬幣丟了十年，兩面都是正面。你知道為什麼嗎？'], ['賽拉斯', '因為我怕輸。可是最近，我居然開始想看看另一面了。']],
    hi:[['賽拉斯', '……硬幣，你丟丟看。'], ['', '（硬幣翻了幾圈，落在萊恩的掌心。是反面。）'], ['萊恩:shock', '這枚有兩面。'], ['賽拉斯:smile', '昨天換的。普通的銅幣，一枚就值一枚。我妹妹以前最喜歡這種。'], ['賽拉斯', '她問過我：「哥哥，不贏也可以嗎？」我那時候沒有回答她。'], ['賽拉斯', '我現在想好了。可以。只要有人在你輸的時候，不會走開。'], ['賽拉斯', '這對刀是用我全部的欠條熔的鉛換的。別擔心，沒有利息。你欠我的，也沒有。']] },
  sophia:{ w:'sophia6', lo:[['蘇菲亞', '我一直在想，要替大家祈禱什麼才好。最後只想到一句：請讓明天來。']], mid:[['蘇菲亞', '以前院長教我的禱詞，每一句都是「請原諒我」。'], ['蘇菲亞:smile', '最近我改了。我現在都說「謝謝」。']],
    hi:[['蘇菲亞', '萊恩先生。我寫了一段禱詞。是第一次，不是從書上背下來的。'], ['蘇菲亞', '「願冷的人有火，願火不必是誰的命。」'], ['蘇菲亞', '「願做錯事的人還有路可以走回來。願走在前面的人，偶爾回頭看看。」'], ['萊恩', '……很好的禱詞。'], ['蘇菲亞', '還有最後一句，是只給我自己的。「願我不再害怕自己想要什麼。」'], ['蘇菲亞:smile', '我想要活下去。想要看海，想要吃瑪爾塔婆婆說的那種很甜的橘子。想要和大家一起，變成老奶奶。'], ['蘇菲亞', '這盞燈我重新做過了。裡面沒有星塵，只有燈油和我的名字。請讓我，用它照著您走。']] },
  alice:{ w:'alice6', lo:[['艾莉絲', '計畫的最後一步，我留白了。……很不習慣。可是我想，這一步應該大家一起寫。']], mid:[['艾莉絲', '我以前覺得，把所有事情都算好，就不會有人受傷。'], ['艾莉絲', '後來才發現，被我算在外面的那些人，一直在找我。'], ['艾莉絲:smile', '以後有事，我會先說。……至少說八成。']],
    hi:[['', '（她伸出左手。乾枯的野花戒指，又掉了一片花瓣。）'], ['艾莉絲', '你那天說，「不靠魔法，也能照亮別人的心」。'], ['艾莉絲', '我被鎖在塔頂的時候，每天晚上都把這句話拆開來想。結論是，這句話沒有任何邏輯。'], ['萊恩', '……對不起？'], ['艾莉絲:smile', '所以我決定不用邏輯了。這是我這輩子，第一次沒有備案。'], ['艾莉絲', '如果底下的答案會把我們分開，我不會事先告訴你我算到什麼。我會直接問你：「怎麼辦？」'], ['萊恩', '然後我會說：「一起想。」'], ['艾莉絲', '嗯。這就夠了。……這把劍，我把那天對你說的「向北」刻在劍脊上。以後換你說方向，我來開路。']] }
};
const CAMP6 = [
  { b:['alice', 'liya'], l:[['莉亞', '所以，妳早就讀過我全部的論文了？'], ['艾莉絲', '第三章的註腳十七，有一個算錯的小數點。'], ['莉亞:shock', '……那個註腳，全大陸只有我自己知道是錯的。'], ['艾莉絲:smile', '現在有兩個人了。']] },
  { b:['alice', 'silas'], l:[['艾莉絲', '賽拉斯先生，下一盤棋吧。賭注是明天的早餐。'], ['賽拉斯', '公主殿下，我可是靠作弊吃飯的。'], ['艾莉絲', '我知道。你袖子裡有兩枚騎士。放回來三枚，我們再開始。'], ['賽拉斯:shock', '……三枚？！我自己都只記得兩枚。']] },
  { b:['alice', 'garren', 'sophia'], l:[['蓋倫:smile', '公主殿下小時候，把老夫的盾牌藏了三天。'], ['蘇菲亞', '藏在哪裡了呢？'], ['艾莉絲', '他背上。用披風蓋著。'], ['蓋倫:shock', '……老夫背著它找了三天？！']] },
  { b:['alice', 'garren', 'liya', 'silas', 'sophia'], l:[['萊恩', '六個人圍著火，有點擠。'], ['賽拉斯', '你可以坐遠一點。'], ['萊恩:smile', '不要。'], ['艾莉絲', '……王城的宴會廳有一百二十張椅子。我從來沒有一次，覺得它是滿的。']] }
];

// ----- 主線 -----
const CH6 = {
  step(f, tx, ty) { if (!f.m.ch6) return null; if (f.m.id === 'core' && !F('astraDone') && ty <= 21) return F('vic6') ? CH6.boss2 : CH6.boss1; return null; },
  async begin() {
    S.flags.ch6 = S.flags.lantern = 1; S.flags.grav = 0; S.night = false; S.dead = {}; S.flags.gifted = 0; if (!S.party.some(h => h.id === 'alice')) { const a = newHero('alice', S.party[0].lv); a.weapon = 'alice0'; a.off = 1; S.party.push(a); S.bond.alice = 14; } healAll(); await fade(1); AU.play('edge');
    await slides(['終章\n\n黎明之前的審判', '離開雪山的第三天，他們看見了王城。\n星塵的火柱貫穿王座，\n三百年不曾熄滅的聖火，染成了紫色。', '天空沒有星星。\n所有的星光，都落在地底下。', '逃離這裡的那一晚，有兩個人。\n現在走回來的，是六個人。']);
    field = scene = new Field({ map:'capital', x:27 * T + 8, y:40 * T + 8, dir:3 }); const f = field; f.trail = Array.from({ length:70 }, (_, i) => [f.x + (i % 2), Math.min(f.y + Math.min(i, 30) * .4, 41 * T + 8), 3]); f.cine = true; f.quake = .8; await fade(0, .8);
    await run(async () => { await wait(600); await talk(['萊恩', '……我回來了。'], ['賽拉斯', '這就是王城？我以為會更……金光閃閃一點。'], ['艾莉絲', '上次看到它的時候，我正被人扛在肩膀上帶走。從這個角度看，順眼多了。'], ['蓋倫', '有火光。前面有人紮營……還不少人。'], ['萊恩:shock', '那是，灰燼村的旗子？']); AU.sfx('buff'); toast('艾莉絲 正式加入隊伍！'); await talk(['艾莉絲', '那麼，重新自我介紹一次。艾莉絲・銀月，擅長下棋、開鎖、寫報告，還有細劍。'], ['艾莉絲:smile', '請多指教。這次，我不會一個人走在前面了。']); });
    f.cine = false; S.flags.lit_capital_fire = 1; toast('在「陣型」可以讓艾莉絲出戰，戰鬥中也能隨時換人'); saveGame();
  },
  async enter(id) {
    if (id === 'throne' && !F('inThrone')) { S.flags.inThrone = 1; await run(() => talk(['', '（王座歪倒在一旁。地板的正中央，有一個還在冒著紫光的大洞。）'], ['蓋倫:shock', '……陛下！'])); }
    if (id === 'abyss' && !F('inAbyss')) { S.flags.inAbyss = 1; await run(async () => { const f = field; f.cine = f.pan = true; await wait(400); f.focus = { px:28 * T, py:26 * T }; await wait(1700); f.focus = null; await wait(700); await talk(['蘇菲亞', '……好漂亮。'], ['莉亞', '星塵、水晶，還有三百年份的眼淚。整座王城，就蓋在這上面。'], ['艾莉絲', '看那些鎖鏈。十二道，每一道都釘在錨點上。這片深淵只剩四座錨點還撐著。'], ['萊恩', '斬斷它們，路就會出來。它會幫我們的。'], ['賽拉斯', '你怎麼知道？'], ['萊恩', '……它剛剛，把光往旁邊讓了一點。']); f.cine = f.pan = false; S.flags.lit_abyss_fire = 1; saveGame(); }); }
    if (id === 'edge' && !F('inEdge')) { S.flags.inEdge = 1; await run(async () => { const f = field; f.cine = true; await wait(400); await talk(['', '（深淵的盡頭，一塊小小的石台上，有一圈很舊的爐石。）'], ['蓋倫', '有人在這裡生過火。……很久以前。'], ['艾莉絲', '初代國王的日記寫過。建造鎖鏈的前一晚，他和那顆星星，在這裡坐了一整夜。'], ['萊恩', '……那我們也在這裡坐一下吧。最後一次營火。'], ['', '（六個人圍著火坐下來。可以自由地和每一位夥伴說話。）']); f.cine = false; S.flags.lit_edge_fire = 1; saveGame(); }); }
  },
  async meet() {
    const f = field; f.cine = true; await talk(['村長', '……你比離開的時候，高了一點。'], ['萊恩', '村長？你們怎麼會……從灰燼村走到這裡，要十天。'], ['村長', '十二天。路上多背了幾個人。'], ['村長', '灰燼村的人說，那個年輕人替我們留住了一個冬天。這次換我們。']);
    const m = f.m.ents.find(e => e.id === 'martha6'), b = f.m.ents.find(e => e.id === 'balin6'); f.pan = true; f.focus = m; await wait(700); await talk(['瑪爾塔', '別誤會，我是來收帳的。王城要是沉了，我三成的客戶就沒了。'], ['賽拉斯:smile', '婆婆，妳帶了四十個人和兩船藥來收帳。'], ['瑪爾塔', '……利息。']); f.focus = b; await wait(700); await talk(['巴林', '矮人欠這座城一筆三百年的債。六十把鎚子，隨你使喚。']); f.focus = null; await wait(500);
    await talk(['艾莉絲', '……不在計畫裡。'], ['萊恩', '嗯？'], ['艾莉絲', '這些人，我一個都沒有算到。我的計畫裡，走到這裡的只有我們。'], ['蘇菲亞:smile', '那是因為他們不是棋子呀，艾莉絲小姐。'], ['村長', '中央大道被城牆壓住了。兩側的街區還有人困在裡面，你們先救人，我們把路口守住。']); f.cine = f.pan = false; S.flags.met6 = 1; toast('救出西側與東側街區受困的人'); saveGame();
  },
  async lift(e) {
    const f = field; f.cine = f.solo = true; await fade(1, .4); f.x = 28 * T; f.y = 26 * T; f.dir = 3; f.trail = []; const A = [['garren', 26, 25], ['soldier6', 25, 26], ['soldier6', 26, 27], ['balin', 28, 26], ['man', 29, 25], ['woman', 30, 26], ['liya', 29, 27], ['silas', 27, 27], ['captain5', 24, 27], ['sophia', 31, 27], ['alice', 28, 27]].map(([w, x, y]) => actor(w, x, y, 3)); f.cam(); await fade(0, .5);
    await talk(['', '（士兵、印刷匠、礦工、矮人、逃兵。沒有人喊口令，每個人都把手放上了同一塊石頭。）'], ['蓋倫', '聽老夫數到三！一——二——']); for (let i = 0; i < 4; i++) { AU.sfx('hit'); f.quake = .7; await wait(420); } AU.sfx('block'); f.quake = 1.4; flashT = .15; e.gone = true; S.flags.rub6 = 1; f.m.block(e.x, e.y, e.w, e.h, 0); await wait(900);
    await talk(['王城居民', '動了……真的動了！'], ['王城士兵', '殿下，請往前走。後面交給我們。這次，我們不會再站在門口笑了。'], ['萊恩', '……謝謝你們。'], ['莉亞', '喂，你的眼睛。'], ['萊恩:smile', '灰塵太大了。'], ['蓋倫', '（用力點頭）灰塵太大了。']); await fade(1, .4); drop(...A); f.solo = f.cine = false; f.trail = Array.from({ length:70 }, (_, i) => [f.x, Math.min(f.y + i, 31 * T), 3]); await fade(0, .4); toast('通往王城的大道打開了'); saveGame();
  },
  async balcony() { // 艾莉絲的個人事件：沒有寄出的信
    const f = field; f.cine = f.solo = f.pan = true; const a = actor('alice', Math.floor(f.x / T) - 1, Math.floor((f.y - 2) / T), 0); f.dir = 1; a.dir = 2; await wait(600);
    await talk(['艾莉絲', '……三封都被你找到了。'], ['艾莉絲', '那些信是寫給我自己的。想到害怕的地方，就寫下來，藏好，然後假裝我不怕。'], ['萊恩', '「如果他沒有來，也沒關係。」'], ['艾莉絲', '劃掉的那行，你也看到了吧。'], ['萊恩', '嗯。']); f.emote('…', a, '#4a5a8a'); await wait(1000);
    await talk(['艾莉絲', '從小，大家都說我聰明。所以我以為，把難過的部分自己收起來，就是聰明。'], ['艾莉絲', '在塔頂的時候我才發現，我把每一個人都放進了計畫裡，卻沒有告訴任何一個人。蓋倫受傷的那晚，我早就算到了。我沒有說。']); const c = await ask('艾莉絲', '……你會生氣嗎？', ['「會。所以下次要告訴我。」', '「不會。妳一個人撐了很久。」']);
    await talk(...(c === 0 ? [['艾莉絲:shock', '……會生氣啊。'], ['艾莉絲:smile', '太好了。大家都只會說「公主殿下英明」。從來沒有人，對我生過氣。']] : [['艾莉絲:shock', '……'], ['艾莉絲', '你這樣說，我會很想哭的。明明還有一整座深淵要下去。']]), ['', '（四個腦袋從矮牆後面冒了出來。）'], ['賽拉斯', '那個，我們沒有在偷聽。'], ['莉亞', '他有。我是來把他拖走的。'], ['蘇菲亞', '艾莉絲小姐，我們也想知道。難過的部分，以後請分給我們一點。'], ['蓋倫:smile', '老夫受傷那晚的事，早就不痛了。倒是藏盾牌那次，老夫要申訴。'], ['艾莉絲:smile', '……好。以後的計畫書，封面會寫上六個人的名字。']);
    drop(a); f.cine = f.solo = f.pan = false; S.flags.letDone = 1; AU.sfx('buff'); toast('完成：沒有寄出的信'); addBond('alice', 12);
  },
  async king() {
    if (F('kingMet')) return say('國王', F('astraDone') ? '……做你認為對的事。這次，父親不會攔你。' : '別擔心我。這點傷，比不上這十幾年坐在上面聽它哭。');
    const f = field; f.cine = true; await talk(['國王', '……蓋倫。你把他帶回來了。'], ['蓋倫', '陛下……不。是他把老夫帶回來的。'], ['國王', '萊恩。你的無紋，不是缺陷。你出生的那天，星核第一次停止了哭聲。整整一個晚上。'], ['國王', '我知道那代表什麼。鑰匙出現了，鎖就會被打開。而我……害怕寒冬，更害怕失去你。所以我告訴所有人，你什麼都不是。'], ['萊恩', '……']); f.emote('…', null, '#4a5a8a'); await wait(1000);
    await talk(['萊恩', '我小時候一直以為，您不看我，是因為我讓您丟臉。'], ['國王', '……我不敢看。怕一看，就會把真相說出來。'], ['萊恩', '我現在還不知道，要怎麼原諒您。'], ['萊恩', '可是，請您活著。等我上來，再罵您一整晚。'], ['國王', '……好。我等你罵。'], ['', '（國王摘下歪斜的王冠，遞了過來。）'], ['國王', '拿去。初代國王用它許下了誓言。'], ['萊恩', '先放在您那裡吧。我是去道歉的，戴著這個不太像話。'], ['艾莉絲', '陛下，王座後面的石門，是通往星核深淵的路吧。'], ['國王', '……妳果然什麼都知道。去吧。維克多就在底下。那個孩子，是當年我父親拒絕的人。']); f.cine = false; S.flags.kingMet = 1; addBond('garren', 2); saveGame();
  },
  async deep(id) {
    const D = DEEP[id], n = HEROES[id].name; if (F('fin_' + id)) return say(n + (id === 'alice' || id === 'garren' ? ':smile' : ''), { garren:'該說的都說了。剩下的，用盾牌說。', liya:'火快小了。……再坐一下下就好。', silas:'硬幣我收好了。回來再丟一次給你看。', sophia:'我會一直把燈舉高的。', alice:'向北。……或者，你想去哪裡都行。' }[id]);
    if (!F('deep_' + id)) { S.flags['deep_' + id] = 1; await talk(...(lv6(id) >= 3 ? D.mid : D.lo)); addBond(id, id === 'alice' ? 8 : 6); if (lv6(id) >= 5) { await wait(400); } }
    if (lv6(id) < 5) { await say(n, { garren:'老夫還有話想說，不過……等你更了解老夫這個老頭子再說吧。', liya:'還有一件事……算了，下次。', silas:'剩下的故事要收費。交情夠了，可以打折。', sophia:'還有一段話，我還沒有勇氣說出口。', alice:'剩下的兩成……再給我一點時間。' }[id]); return toast(`與${n}的羈絆達到 Lv.5，可以聽到更多（目前 Lv.${lv6(id)}）`); }
    field.cine = true; AU.sfx('buff'); await talk(...D.hi); field.cine = false; S.flags['fin_' + id] = 1; S.weapons.push(D.w); S.party.find(h => h.id === id).weapon = D.w; AU.sfx('item'); toast(`${n} 獲得最終武器「${WEAPONS[D.w].name}」`); saveGame();
  },
  async boss1() {
    const f = field; f.dir = 3; f.cine = f.pan = f.solo = true; f.x = 20 * T; f.y = 22 * T; f.trail = []; const st = f.m.ents.find(e => e.id === 'star6'), v = actor('victor', 19, 15, 3); v.px += 8; const A = [['garren', 17, 23], ['liya', 23, 23], ['silas', 25, 22], ['sophia', 15, 22], ['alice', 21, 22]].map(([w, x, y]) => actor(w, x, y, 3)); AU.play(null); f.focus = st; await wait(1700);
    await talk(['', '（那是一顆星星。小得讓人說不出話。十二道鎖鏈穿過它，把它懸在半空。）'], ['蘇菲亞', '……它在哭。'], ['維克多', '是啊。它每天都在哭。']); f.focus = v; v.dir = 0; await wait(600);
    await talk(['維克多', '我聽了四十年。一開始會睡不著。後來我想，只要它還在哭，就代表火還在燒。'], F('vicDone') ? ['萊恩', '克勞斯。霜河村的老修士，今天也替三百零七個人點了燈。'] : ['萊恩', '維克多。你的身體已經撐不住了。'], ['維克多', F('vicDone') ? '……那就告訴他，今晚的燈，不必留我的。' : '身體？那是柴。早該燒掉的東西。'], ['艾莉絲', '你把自己接進了星核。再這樣下去，你連名字都不會剩下。'], ['維克多', '名單上，從來就只有數字。'], ['維克多', '來吧。讓我看看你們走過的路，值不值得一個冬天！']);
    f.quake = 1.4; flashT = .4; AU.sfx('ero'); AU.sfx('howl'); await wait(900); drop(v, ...A); f.focus = null; if (await battle(['victor6'], { bg:'bg_core', noFlee:true, after:'edge', song:'proxy' }) !== 'win') return; S.flags.vic6 = 1; f.solo = false; saveGame(); return CH6.boss2(true);
  },
  async boss2(after) {
    const f = field; f.dir = 3; f.cine = f.pan = f.solo = true; f.x = 20 * T; f.y = 20 * T; f.trail = []; const st = f.m.ents.find(e => e.id === 'star6'), A = [['garren', 17, 21], ['liya', 22, 21], ['silas', 24, 20], ['sophia', 15, 20], ['alice', 20, 20]].map(([w, x, y]) => actor(w, x, y, 3)); f.cam(); await wait(500);
    if (after === true) { const v = actor('victor', 19, 17, 0); v.px += 8; await wait(500); await talk(['', '（水晶從他身上一片一片剝落。底下，是一個很瘦、很疲倦的老人。）'], ['維克多', '……原來，我燒了四十年，也只有這麼一點點火。'], ['蘇菲亞', '克勞斯先生。火不用很大的。能讓旁邊的人不冷，就夠了。'], ['維克多:shock', '……媽媽，也說過一樣的話。'], ['', '（他把最後一點餘溫捧在手心，輕輕推向六個人。所有的傷口都暖了起來。）']); healAll(); AU.sfx('heal'); toast('全隊的體力與魔力完全恢復'); await talk(['維克多', '拿去……那裡很冷。別讓它，也一個人坐在爐子旁邊。']); AU.sfx('buff'); flashT = .3; drop(v); await wait(900); await talk(['', '（維克多化成了細細的星塵。遠遠的，好像有三百零七個人，一起說了一聲「你回來了」。）']); S.flags.vic6 = 1; }
    else healAll(); f.focus = st; f.quake = 1.6; AU.sfx('howl'); flashT = .3; await wait(1000); await talk(['艾莉絲:shock', '火源斷了……鎖鏈在自己收緊！它要被扯碎了！'], ['', '（「好痛。好冷。春天來了嗎？春天來了嗎？春天——」）'], ['萊恩', '阿斯特拉！'], ['', '（第一次，有人叫了它的名字。哭聲停了一瞬，然後變成了撕裂天空的悲鳴。）'], ['萊恩', '我們不是來打倒你的。……再撐一下，我們把鎖鏈，全部斬斷！']);
    f.focus = null; drop(...A); if (await battle(['astra'], { bg:'bg_core', noFlee:true, after:'edge', song:'final' }) !== 'win') return; S.flags.astraDone = 1; f.x = 20 * T; f.y = 16 * T; f.cam(); const B = [['garren', 16, 18], ['liya', 22, 18], ['silas', 24, 17], ['sophia', 14, 17], ['alice', 20, 16]].map(([w, x, y]) => actor(w, x, y, 3)); await wait(900);
    await talk(['', '（十二道鎖鏈化成光塵，慢慢地飄落。星星浮在半空，第一次，安安靜靜的。）'], ['', '（「……不痛了。」）'], ['蘇菲亞', '嗯。不痛了。'], ['莉亞', '……可是它好小。三百年，它把自己燒得只剩這麼一點。'], ['艾莉絲', '鎖鏈的根還留在地脈裡。用王血可以修補，讓火再燒下去。或者，連根斬斷，放它走。'], ['蓋倫', '放它走，世上的魔法就全沒了。'], ['', '（「你們，會冷嗎？」星星小聲地問。）'], ['萊恩', '……讓我想一下。']); drop(...B); f.solo = f.cine = f.pan = false; f.trail = Array.from({ length:70 }, (_, i) => [f.x, Math.min(f.y + i, 26 * T), 3]); toast('走向星核，決定世界的明天'); saveGame();
  },
  async choice() {
    const ok = trueOk(), c = await ask('', '小小的星星，在掌心的高度靜靜發著光。', ['修補成溫和的「共生契約」', '斬斷所有的鎖鏈，放它自由', '再想一想']); if (c !== 0 && c !== 1) return;
    if (c === 1 && !ok) { const low = FIVE.filter(k => lv6(k) < 5).map(k => HEROES[k].name); await talk(['萊恩', '……我想放你走。'], ['', '（「可是，你們會冷。」星星說。「我看得見。外面，還是冬天。」）'], ...(F('steamDone') ? [] : [['艾莉絲', '沒有了聖火，能代替它過冬的東西，我們現在一樣也拿不出來。如果有一種完全不靠魔力的爐子……']]), ...(low.length ? [['萊恩', '而且，我還沒有把握，能和大家一起撐過那個冬天。']] : [])); toast((F('steamDone') ? '' : (F('elite6') ? '需要蒸汽核心：把鎖衛的核心帶給營地的巴林　' : '需要蒸汽核心：打倒初代鎖衛後，找營地的巴林　')) + (low.length ? `需要更深的羈絆：${low.join('、')}` : '')); return; }
    if (await ask('', c ? '斬斷鎖鏈，讓魔法永遠離開這個世界。' : '以王血重訂契約，讓火溫柔地繼續燒下去。', ['這就是我的答案', '再想一想']) !== 0) return; saveGame(); return c ? CH6.dawn() : CH6.keeper();
  },
  stats() { const t = Math.floor(S.time / 60); return `隊伍等級　Lv.${S.party[0].lv}　　遊玩時間　${t} 分鐘\n羈絆　${FIVE.map(k => `${HEROES[k].name} Lv.${lv6(k)}`).join('・')}\n終章委託　${['letDone', 'lampDone', 'star6Done'].filter(F).length}/3`; },
  async finish(k) { S.flags.clear6 = S.flags['end_' + k] = 1; saveGame(); const e = store.get('starmark_end') || {}; e[k] = 1; store.set('starmark_end', e); },
  async keeper() { // 標準結局：微光的繼承者
    const f = field; f.cine = true; await talk(['萊恩', '契約，重新訂一次。這次會先問你。'], ['', '（「我可以說不要嗎？」）'], ['萊恩', '可以。任何時候都可以。'], ['', '（星星想了很久。「……那，不要那麼多人。一點點，我可以。」）'], ['艾莉絲', '需要有人當緩衝。沒有星紋的人，才不會被它燒傷。一直待在它的身邊。'], ['萊恩', '嗯。我知道。'], ['艾莉絲', '……怎麼辦？'], ['萊恩', '一起想。妳在上面想，我在下面想。總有一天會想出來的。']); await CH6.finish('std'); await fade(1, 1.2); AU.play('dawn');
    await scenes([{ img:'end_guard', fx:'ember', text:'微光的繼承者\n\n十二道鎖鏈，換成了一條細細的線。\n線的一頭繫著星星，另一頭，繫在萊恩的手腕上。' }, { img:'end_guard', fx:'ember', keep:1, text:'星火變小了，卻不再哭泣。\n萊恩留在王城的地底，替它擋風，陪它說話，\n告訴它，今天外面開了什麼花。' }, { img:'end_rain', text:'地面上，艾莉絲廢除了星紋的階級。\n蓋倫重建城門，莉亞的藥鋪不收錢，\n賽拉斯管帳，蘇菲亞在街角教孩子點燈。' }, { img:'end_rain', keep:1, text:'每天晚上，她都會走到王座後面的石階，坐下來。\n隔著長長的地脈，敲三下牆壁。\n很遠的地方，會有人敲三下回來。' }, { img:'end_guard', fx:'ember', text:'「等我找到能代替魔法的東西，就下去接你。」\n「不急。這裡很暖。……不過，還是快一點。」' }]);
    await slides(['終章　黎明之前的審判\n\n結局　微光的繼承者', CH6.stats(), (F('steamDone') ? '' : '矮人長老的手上，有一張女兒留下、還沒完成的圖紙。\n') + (FIVE.every(k => lv6(k) >= 5) ? '' : '還有一些話，沒有在營火旁說完。\n') + '也許，還有另一個黎明。', '星紋之誓：失落王冠\n\n— 完 —\n\n感謝你走完這趟旅程']); toTitle();
  },
  async dawn() { // 真結局：無紋的新黎明
    const f = field; f.cine = f.solo = true; const A = [['garren', 16, 17], ['liya', 23, 17], ['silas', 25, 16], ['sophia', 14, 16], ['alice', 20, 15]].map(([w, x, y]) => actor(w, x, y, 3)); await wait(400);
    await talk(['萊恩', '阿斯特拉。外面還是冬天，我們會冷。'], ['', '（「……那，我再撐一下——」）'], ['萊恩', '不用。會冷沒關係。'], ['蓋倫', '老夫會劈柴。'], ['莉亞', '我會熬藥。'], ['賽拉斯', '我會去跟有錢人「借」棉被。'], ['蘇菲亞', '我會點燈。用燈油的那種。'], ['艾莉絲', '矮人的蒸汽爐，加上銀月的數學。我算過了，會很辛苦。但是過得去。'], ['萊恩:smile', '你照顧我們三百年了。接下來，我們自己來。']); f.emote('…', { px:20 * T, py:11 * T }, '#d8a030'); await wait(1200);
    await talk(['', '（「真的，可以走了嗎？」）'], ['萊恩', '嗯。春天快來了。這次是真的。'], ['', '（萊恩舉起破曉無紋。艾莉絲的手，覆上了他握劍的手。）'], ['艾莉絲', '一起。'], ['萊恩', '一起。']); AU.play(null); for (let i = 0; i < 12; i++) { AU.sfx('slash'); AU.sfx('glass'); flashT = .08; f.quake = .4; await wait(Math.max(130, 420 - i * 34)); } flashT = .8; AU.sfx('heal'); await wait(900); drop(...A); await CH6.finish('true'); await fade(1, 1.2); AU.play('dawn');
    await scenes([{ img:'end_rain', fx:'rain', text:'無紋的新黎明\n\n那一夜，奧瑞利亞大陸下起了金色的雨。\n雨落在石化的手上，手指就動了。落在墳上，就開出了花。' }, { img:'end_rain', fx:'rain', keep:1, text:'「謝謝。火光旁邊，很溫暖。」\n星星繞著大陸飛了一圈，像是在數每一扇亮著燈的窗。\n然後往很遠、很遠的地方，回家去了。' }, { img:'end_rain', keep:1, text:'魔法消失了。\n沒有有紋，也沒有無紋。\n那年冬天很長。可是沒有一個人，是自己熬過去的。' }, { img:'end_harbor', fx:'smoke', text:'五年後\n\n矮人的機械與銀月的科學，在新月灣的港口相遇。\n第一艘不靠星塵的蒸汽船，拉響了汽笛。' }, { img:'end_village', text:'灰燼村的煙囪，比從前多了三倍。\n沒有王冠的萊恩，和艾莉絲一起走在開滿花的路上。', cast:[['b_ryan', 214, 238], ['b_alice', 276, 238]] },
      { img:'end_village', keep:1, cast:[['b_garren', 72, 176], ['b_silas', 146, 170], ['b_ryan', 212, 178], ['b_alice', 276, 178], ['b_liya', 344, 172], ['b_sophia', 414, 176]], talk:[['賽拉斯:smile', '遲到了！新酒館開張第一天，老闆居然最後一個到。'], ['萊恩:smile', '路上遇到男孩，他硬要帶我們去看他種的花。'], ['艾莉絲:smile', '一整片。都長到格雷姆的牌子那麼高了。'], ['莉亞', '第十九座墳旁邊的樹，今年也開花了。……沒有第二十座。'], ['蘇菲亞:smile', '我把橘子帶來了！是海邊的，很甜的那種。'], ['蓋倫', '（用力擤鼻涕）……是花粉。老夫對花粉過敏。'], ['莉亞:smile', '是是是，花粉太大了。'], ['賽拉斯', '好啦，敬什麼？敬國王？'], ['萊恩', '沒有國王了。'], ['艾莉絲', '那就敬，不靠魔法也亮著的每一盞燈。'], ['萊恩:smile', '敬大家。……敬春天。']] }, { img:'end_village', keep:1, cast:[['b_garren', 72, 176], ['b_silas', 146, 170], ['b_ryan', 212, 178], ['b_alice', 276, 178], ['b_liya', 344, 172], ['b_sophia', 414, 176]], text:'杯子碰在一起，發出很清脆的聲音。\n像是很久以前，某一道鎖鏈斷掉的聲音。' }]);
    await slides(['終章　黎明之前的審判\n\n真結局　無紋的新黎明', CH6.stats(), '願冷的人有火，\n願火不必是誰的命。', '星紋之誓：失落王冠\n\n— 完 —\n\n感謝你走完這趟旅程']); toTitle();
  }
};
const quests6 = Q => {
  if (letters6()) Q.push(['沒有寄出的信', F('letDone') ? '艾莉絲把難過的部分，分給了大家。' : `在王城的街區尋找艾莉絲的信（${letters6()}/3）。西側、東側、廣場各一封。`, F('letDone')]);
  if (F('qLamp')) Q.push(['四盞街燈', F('lampDone') ? '男孩每天都會來加燈油。' : lamps6() === 4 ? '回營地告訴男孩。' : `點亮王城的街燈（${lamps6()}/4）。西側、東側各一盞，廣場兩盞。`, F('lampDone')]);
  if (F('qStar6')) Q.push(['懸賞：初代鎖衛', F('star6Done') ? '已領取賞金。' : F('elite6') ? '回營地找瑪爾塔領賞金。' : '打倒星核深淵中央平台的鎖衛。弱點：打、雷、風。', F('star6Done')]);
  if (F('inEdge')) Q.push(['最後的營火', `和夥伴深談，羈絆 Lv.5 可取得最終武器（${FIVE.filter(k => F('fin_' + k)).length}/5）。`, FIVE.every(k => F('fin_' + k))]);
};
// ----- 野外物件與天氣 -----
function drawEnt6(g, e, X, Y, cx, cy, t) {
  const cX = X + ((e.w || 1) - 1) * 8;
  if (e.kind === 'sbr') { const on = e.an.every(F); e.k = (e.k ?? (on ? 1 : 0)) + ((on ? 1 : 0) - (e.k ?? (on ? 1 : 0))) * .06; for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) { const x = (e.x + i) * T - cx, y = (e.y + j) * T - cy, n = i * 5 + j * 3 + e.x; if (e.k > .02) { g.globalAlpha = e.k * .9; if (IMG.fx_sbr) g.drawImage(IMG.fx_sbr, x, y, 16, 16); else { g.fillStyle = '#3a2c78'; g.fillRect(x, y + 1, 16, 15); g.fillStyle = '#6a56c0'; g.fillRect(x + 1, y + 1, 14, 12); g.fillStyle = '#8a78e0'; g.fillRect(x + 1, y + 1, 14, 2); g.fillStyle = '#ffd98a'; g.fillRect(x + 7, y + 4, 2, 6); g.fillRect(x + 5, y + 6, 6, 2); } g.globalAlpha = e.k * (.12 + Math.sin(t * 3 + n) * .1); g.fillStyle = '#fff2c0'; g.fillRect(x, y, 16, 16); g.globalAlpha = 1; } if (n % 2) { const p = (t * .35 + n * .17) % 1; g.fillStyle = `rgba(255,220,150,${(.25 + e.k * .5) * (1 - p)})`; g.fillRect(x + n * 7 % 14, y + 10 - p * 18, 1, 2); } } return; }
  if (e.kind === 'crack') return spr(MISC.rubble6, e.x * T - cx + e.w * 8, (e.y + e.h) * T - cy + 3); if (e.kind === 'door') return spr(MISC.door6, cX, Y + 2);
  if (e.img === 'star6') { const by = Y - 26 + Math.sin(t * 1.6) * 4, done = F('astraDone'), n = done ? 0 : 12; for (let i = 0; i < n; i++) { const a = i * Math.PI / 6 + .26; for (let q = 3; q < 24; q++) { const r = q * 8, x = cX + Math.cos(a) * r, y = by - 22 + Math.sin(a) * r * .75 + Math.sin(t * 2 + i + q * .3); g.fillStyle = '#161430'; g.fillRect(x - 3, y - 2, 7, 5); g.fillStyle = q % 2 ? '#8a90b8' : '#b89858'; g.fillRect(x - 2, y - 1, 5, 3); } }
    const q = g.createRadialGradient(cX, by - 24, 4, cX, by - 24, 62); q.addColorStop(0, done ? 'rgba(255,226,150,.75)' : 'rgba(196,130,255,.6)'); q.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = q; g.fillRect(cX - 62, by - 86, 124, 124); if (done) { const s = 1 + Math.sin(t * 3) * .08; g.save(); g.translate(cX, by - 24); g.rotate(Math.sin(t * .7) * .12); g.scale(s, s); for (const [c, r0, r1] of [['#c8862c', 15, 6], ['#ffd670', 12, 5], ['#fff6d4', 7, 3]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? r1 : r0; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); } g.restore(); } else spr(IMG.m_astra, cX, by + 6); for (let i = 0; i < 8; i++) { const p = (t * .3 + i / 8) % 1; g.fillStyle = `rgba(255,226,150,${1 - p})`; g.fillRect(cX + Math.sin(i * 4 + t) * 24, by - 20 + p * 34, 2, 2); } return; }
  if (e.img === 'letter6') { spr(MISC.letter6, X, Y - 1); if (Math.sin(t * 3 + e.x) > .3) { g.fillStyle = '#fff6c8'; g.fillRect(X + 5, Y - 15, 1, 5); g.fillRect(X + 3, Y - 13, 5, 1); } return; }
  const on = F(e.id), im = { anchor6:on ? 'anchor6Off' : 'anchor6', lamp6:on ? 'lamp6On' : 'lamp6', heap6:on ? 'heap6Off' : 'heap6', blaze6:null }[e.img];
  if (e.img === 'blaze6') { spr(MISC.heap6Off, cX, Y + 2); if (!on) { for (let i = 0; i < 26; i++) { const p = (t * 1.1 + i * .137) % 1, x = cX + Math.sin(i * 5.1) * 17 * (1 - p * .5), y = Y - p * 36, z = Math.round(7 * (1 - p)) + 1; g.fillStyle = p < .3 ? '#ffe9ff' : p < .55 ? '#d08cff' : i % 2 ? '#8a44d0' : '#5a2a9c'; g.globalAlpha = 1 - p * .6; g.fillRect(x - z / 2 | 0, y - z | 0, z, z); } g.globalAlpha = 1; } else for (let i = 0; i < 6; i++) { const x = cX - 18 + i * 7, h = 7 + i * 5 % 9; g.fillStyle = '#8ad0f4'; g.fillRect(x, Y - h, 5, h); g.fillStyle = '#e4f8ff'; g.fillRect(x, Y - h, 2, h); } return; }
  if (im) spr(MISC[im], cX, Y + 2);
  if (e.img === 'anchor6' && !on) { for (let q = 1; q < 14; q++) { const x = cX + Math.sin(q * .3 + t) * 1.5, y = Y - 34 - q * 9; g.globalAlpha = Math.max(0, 1 - q / 14); g.fillStyle = '#161430'; g.fillRect(x - 4, y - 4, 9, 9); g.fillStyle = q % 2 ? '#8a90b8' : '#b89858'; g.fillRect(x - 3, y - 3, 7, 7); g.fillStyle = '#241c44'; g.fillRect(x - 1, y - 1, 3, 3); } g.globalAlpha = 1; const k = Math.pow(Math.max(0, Math.sin(t * 2.4)), 6); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(cX, Y - 16, 1, cX, Y - 16, 30); q.addColorStop(0, `rgba(190,110,255,${.25 + k * .5})`); q.addColorStop(1, 'rgba(120,60,220,0)'); g.fillStyle = q; g.fillRect(cX - 30, Y - 46, 60, 60); g.globalCompositeOperation = 'source-over'; }
  if (e.img === 'lamp6' && on) { g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(cX, Y - 38, 2, cX, Y - 38, 52); q.addColorStop(0, 'rgba(255,196,110,.6)'); q.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = q; g.fillRect(cX - 52, Y - 90, 104, 104); g.globalCompositeOperation = 'source-over'; }
}
// 深淵：星雲、緩慢旋轉的星塵與漂浮水晶（畫在平台下方的虛空裡）
function weather6(g, m, t, cx, cy) {
  if (m.theme !== 'abyss') return; const vd = (X, Y) => X >= 0 && Y >= 0 && X < VW && Y < VH && voidAt(m, X + cx, Y + cy);
  for (let y = 0; y < 18; y++) for (let x = 0; x < 31; x++) { const X = x * 16 - cx % 16, Y = y * 16 - cy % 16; if (!vd(X + 8, Y + 8) || !vd(Math.max(0, X), Math.max(0, Y))) continue; const u = (X + cx) / 90, v = (Y + cy) / 70, n = Math.sin(u + t * .05) * Math.cos(v * 1.3 - t * .04) + Math.sin(u * .6 - v + 2) * .6; if (n > .1) { g.fillStyle = `rgba(118,56,190,${Math.min(.34, n * .24)})`; g.fillRect(X, Y, 16, 16); } else if (n < -.5) { g.fillStyle = `rgba(190,120,40,${Math.min(.16, (-n - .5) * .2)})`; g.fillRect(X, Y, 16, 16); } }
  const ox = m.w * T / 2 - cx, oy = m.h * T / 2 - cy; for (let i = 0; i < 260; i++) { const a = i * 2.39996 + t * (.012 + i % 5 * .004), r = 20 + i * 2.1, X = ox + Math.cos(a) * r, Y = oy + Math.sin(a) * r * .85; if (!vd(X, Y)) continue; g.globalAlpha = .45 + Math.sin(t * 2 + i) * .35; g.fillStyle = i % 4 ? '#cdb2ff' : '#ffdc94'; const z = i % 9 ? 1 : 2; g.fillRect(X | 0, Y | 0, z, z); } g.globalAlpha = 1;
  for (let i = 0; i < 22; i++) { const wx = i * 211 % (m.w * T), wy = i * 157 % (m.h * T), X = wx - cx, Y = wy - cy + Math.sin(t * .8 + i) * 5; if (!vd(X - 7, Y) || !vd(X + 7, Y) || !vd(X, Y - 12) || !vd(X, Y + 12)) continue; const q = i % 3 === 0, w = 4 + i % 3, h = 9 + i % 4 * 2, [a, b, c] = q ? ['#a8702a', '#ffd070', '#fff2c0'] : ['#4a3498', '#8c6ce0', '#dccbff']; g.fillStyle = a; g.beginPath(); g.moveTo(X, Y - h); g.lineTo(X + w, Y - h * .2); g.lineTo(X, Y + h * .8); g.lineTo(X - w, Y - h * .2); g.fill(); g.fillStyle = b; g.beginPath(); g.moveTo(X, Y - h); g.lineTo(X, Y + h * .8); g.lineTo(X - w, Y - h * .2); g.fill(); g.fillStyle = c; g.fillRect(X - 1 | 0, Y - h * .6 | 0, 1, h * .7 | 0); }
}
function weather6top(g, m, t, cx, cy) {
  if (m.wx === 'ash6') { for (let i = 0; i < 70; i++) { const p = i % 3, x = ((i * 89 + t * (14 + p * 8) - cx) % 500 + 500) % 500, y = p ? ((i * 53 + t * (12 + p * 6) - cy) % 290 + 290) % 290 : 290 - ((i * 47 + t * 30 + cy) % 290 + 290) % 290; g.fillStyle = p ? `rgba(190,186,214,${.25 + p * .12})` : `rgba(210,140,255,${.4 + Math.sin(t * 5 + i) * .3})`; g.fillRect(x | 0, y | 0, 1 + i % 2, 1 + i % 2); } }
  if (m.wx === 'cosmos') for (let i = 0; i < 34; i++) { const a = i * .9 + t * .06, r = 40 + i * 8, X = 240 + Math.cos(a) * r, Y = 135 + Math.sin(a) * r * .6; g.globalAlpha = .3 + Math.sin(t * 1.6 + i) * .25; g.fillStyle = i % 3 ? '#d6c0ff' : '#ffe2a0'; g.fillRect(X | 0, Y | 0, 1 + i % 2, 1 + i % 2); } g.globalAlpha = 1;
}

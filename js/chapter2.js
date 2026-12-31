'use strict';
// ===== 第 2 章：黃金與鏽鐵的港都（劇情、居民、機關）=====
const CH2_ASSETS = ['bg_port','bg_sewer','bg_ship','houseC','houseD','shipimg','b_silas','b_silas_atk','b_silas_low','p_silas','p_silas_smile','p_silas_shock','p_silas_angry','p_martha']
  .concat(...['rat','slime','thug','drone','knight2','sludge','ix'].map(k => [k, 'm_' + k, 'f_' + k]));
Object.assign(FACE, { 賽拉斯:'p_silas', 銀髮青年:'p_silas', 獨眼瑪莎:'p_martha' });
Object.assign(WALK, {
  silas:  { style:'short', hair:'#c3c8d6', skin:'#efc09a', top:'#2c2a38', arm:'#3a3648', glove:'#1e1c28', leg:'#262430', boot:'#17151f', neck:'#7a4aa8', cape:'#4c3270', strap:'#6a4a30', sword:1 },
  dockman:{ style:'scarf', hair:'#3a2a22', skin:'#c98f68', top:'#e0d6c0', arm:'#c98f68', glove:'#c98f68', leg:'#3f5678', boot:'#3f2c20', hood:'#b8433a', wide:1 },
  sailor: { style:'short', hair:'#2c2430', skin:'#d9a07a', top:'#2f5a88', arm:'#e8e4d8', glove:'#d9a07a', leg:'#e0d8c4', boot:'#3a2a20', neck:'#d8a03a' },
  martha: { style:'slick', hair:'#a8a4ac', skin:'#d9a884', top:'#2c4468', arm:'#2c4468', glove:'#2c2430', leg:'#223654', boot:'#241c20', robe:1, trim:'#e0b050', clasp:'#f2c84c' },
  martha2:{ style:'scarf', hair:'#7a3a28', skin:'#efbd98', top:'#4f6a4a', arm:'#e8dcc4', glove:'#efbd98', leg:'#4f6a4a', boot:'#3f2c20', hood:'#d8a03a', apron:'#e4d8bc', robe:1 },
  girl:   { style:'scarf', hair:'#8a5430', skin:'#f4c8a4', top:'#c86a4a', arm:'#c86a4a', glove:'#f4c8a4', leg:'#a8523a', boot:'#4a3222', hood:'#f0dcb0', small:1, robe:1 },
  captive:{ style:'short', hair:'#5a4a40', skin:'#e4b48e', top:'#8a8070', arm:'#8a8070', glove:'#e4b48e', leg:'#6a6054', boot:'#4a3e34' },
  thug:   { style:'slick', hair:'#c98f68', skin:'#c98f68', top:'#5e3c28', arm:'#c98f68', glove:'#3a2820', leg:'#3a3a48', boot:'#241c20', beard:'#3a2620', strap:'#8a6a40', wide:1 }
});
const hasSophia = () => S.party.some(h => h.id === 'sophia');
const hasSilas = () => S.party.some(h => h.id === 'silas');
const cages = () => ['cg1', 'cg2', 'cg3'].filter(F).length, lamps = () => ['lp1', 'lp2', 'lp3'].filter(F).length;
const objective2 = () => F('clear2') ? '第 2 章已完成' : !F('witness') ? '找碼頭的水手打聽銀髮扒手' : !F('silas') ? (field.m.id === 'port' ? (S.night ? '從東側的階梯進入地下水道' : '在旅店休息到晚上，等地下水道開門') : '追進地下水道，尋找黑市') : !F('martha') ? '向黑市的獨眼瑪莎打聽黑潮號' : !F('pier') ? (S.night ? '打開新月灣南端的碼頭鐵門' : '等到晚上，再去南端碼頭的鐵門') : cages() < 3 ? `救出黑潮號上的無紋者（${cages()}/3）` : !F('boss2') ? '前往船尾的船長室' : '調查船長室的書桌';

// ----- 機關 -----
async function interact2(e) {
  if (e.kind === 'door') {
    if (!hasSilas()) return say('', '厚重的鐵門上了鎖，鎖孔細得只有專家才打得開。');
    if (e.id === 'pier') { if (!F('martha')) return talk(['賽拉斯', '黑潮號就停在後面。不過先去問問瑪莎，不知道船上有什麼就闖進去，那叫送死。']); if (!S.night) return talk(['賽拉斯', '大白天當著守衛的面撬鎖？你們王族的教育真特別。晚上再來。']); }
    if (e.id === 'd2' && cages() < 3) return talk(['萊恩', '船上還有人被關著。先把他們都放出來，再去船長室。'], ['賽拉斯', '……隨你。反正鎖都是我在開。']);
    if (e.id === 'd1' && await ask('', '鐵門後傳來黏稠的水聲。', ['讓賽拉斯開鎖', '離開']) !== 0) return;
    AU.sfx('move'); await wait(350); AU.sfx('ok'); await wait(250); AU.sfx('block');
    if (e.id === 'pier') { S.flags.pierSeen = 1; field.emote('！'); await wait(700); await talk(['走私打手', '喂！今晚碼頭不開放參觀！'], ['賽拉斯:smile', '放心，我們是來搬貨的。']); if (await battle(['thug', 'thug'], { bg:'bg_port', noFlee:true }) !== 'win') return; }
    e.gone = true; S.flags[e.id] = 1; field.m.block(e.x, e.y, e.w, 1, 0); toast('賽拉斯打開了鎖'); return;
  }
  if (e.kind === 'trap') { e.gone = true; S.flags[e.id] = 1; AU.sfx('block'); S.gold += 15; toast('賽拉斯拆除了陷阱，零件賣了 15 金幣'); return; }
  if (e.kind === 'lamp') {
    if (F(e.id)) return say('', '燈火穩穩地燒著。'); if (!F('qLamp')) return say('', '一盞熄滅的港口燈。'); if (!S.night) return say('莉亞', '白天點燈也沒人看得見。晚上再來吧。');
    AU.sfx('火'); field.burn.push({ x:e.px - 16, y:e.py - 40, t:.7 }); S.flags[e.id] = 1; await wait(500); toast(`點亮了港口燈（${lamps()}/3）`); if (lamps() === 3) await talk(['莉亞:smile', '三盞都亮了。從海上看過來，應該就像有人在等門吧。']); return;
  }
  if (e.kind === 'cage') {
    if (e.opened) return say('', '空蕩蕩的鐵籠。'); AU.sfx('ok'); await wait(300); AU.sfx('block'); e.opened = true; S.flags[e.id] = 1; const n = cages();
    if (n === 1) await talk(['無紋者', '你們……不是來換籠子的？'], ['萊恩', '門開了。沿著走廊出去，碼頭有人接應。'], ['無紋者', '他們說我們身上沒有星紋，所以「容量最大」。這是什麼意思？'], ['莉亞:shock', '……容量。他們把人當成容器。']);
    else if (n === 2) await talk(['無紋者', '孩子們被關在另一邊，求求你們。'], ['賽拉斯:angry', '（一言不發，把鎖頭狠狠砸在地上。）']);
    else { await talk(['無紋者', '我女兒還在新月灣等我！謝謝你們，謝謝……'], ['賽拉斯', '全部放出來了。接下來是船尾，船長室。'], ['蓋倫:smile', '小子，你剛才開鎖的手在抖。'], ['賽拉斯', '……船在晃而已。']); addBond('silas', 2); saveGame(); } return;
  }
  if (e.kind === 'desk') { if (F('boss2')) return CH2.ending(); return; }
}
async function trapHit(e) { e.gone = true; S.flags[e.id] = 1; AU.sfx('hit'); field.quake = .5; S.party.forEach(h => h.hp = Math.max(1, h.hp - Math.ceil(h.mhp * .12))); toast('踩到陷阱！全隊受到傷害'); if (!F('trapSeen')) { S.flags.trapSeen = 1; await wait(400); await talk(['萊恩:shock', '地板裡有尖刺！'], ['蓋倫', '看不見的機關最麻煩。要是隊上有個懂這行的人就好了。']); } }

// ----- 居民 -----
Object.assign(NPC, {
  async inn2() {
    const to = S.night ? '早上' : '晚上', c = await ask('旅店老闆', S.night ? '夜裡的新月灣最漂亮。要睡到早上嗎？' : '要小睡到晚上？懂門道的客人都這麼做。', [`休息到${to}（20 G）`, '不用了']); if (c !== 0) return;
    if (S.gold >= 20) S.gold -= 20; else await say('旅店老闆', '錢不夠？那就幫我搬兩箱貨抵房錢吧。'); await fade(1); healAll(); S.dead = {}; S.night = !S.night; AU.sfx('heal'); await wait(700); field.load('port', field.x, field.y, 0); field.busy = true; saveGame(); await fade(0); toast(`到了${to}。體力完全恢復，進度已儲存`);
  },
  async smith2() { await say('武器商', S.night ? '晚上的價錢跟白天一樣。我可是正派商人，至少到關店為止。' : '海鋼，泡在鹽水裡也不生鏽。北境來的？那你更該換一把。'); await shop('海鋼武器鋪', ['ryan2', 'garren2', 'liya2'].concat(hasSilas() ? ['silas2'] : []), true); },
  async shop2() { await say('雜貨商', '藥水、乾糧，還有給同伴的小禮物。買越多我越不多問。'); await shop('港口雜貨', Object.keys(ITEMS).filter(k => !['candle', 'hipotion', 'megaether', 'phoenix'].includes(k) && (k !== 'dice' || hasSilas()))); },
  async tavern() {
    if (F('elite2') && F('qSludge') && !F('sludgeDone')) { S.flags.sludgeDone = 1; await talk(['酒館老闆娘', '今早的井水居然是透明的！你們真的把那團東西清掉了？'], ['酒館老闆娘', '這是全街湊的賞金。今晚的酒也算我的，別跟我客氣。']); S.gold += 400; toast('獲得 400 金幣'); giveItem('ether', 3); addBond('silas', 3); addBond('garren', 1); return; }
    if (!F('qSludge')) { S.flags.qSludge = 1; await talk(['酒館老闆娘', '看你們帶著傢伙，接不接懸賞？地下水道南邊的鐵門後，有一團「廢液巨獸」。'], ['酒館老闆娘', '聖堂把星塵廢液往下倒，牠就越長越大。冰和雷有用，刀劍砍下去只會黏住。'], ['酒館老闆娘', '門是鎖著的，得找個會開鎖的。賞金 400，活著回來再領。']); return toast('接下懸賞：廢液巨獸'); }
    await say('酒館老闆娘', F('sludgeDone') ? '新月灣的規矩：付過錢的是客人，幫過忙的是自己人。' : '廢液巨獸在地下水道南邊的鐵門後。記得帶上會開鎖的人。');
  },
  async lampman() {
    if (F('lampDone')) return say('老燈塔看守', '昨晚有三艘漁船平安進港。船長們說，好久沒看到新月灣的燈了。');
    if (lamps() === 3) { S.flags.lampDone = 1; await talk(['老燈塔看守', '亮了……三盞都亮了。我老伴的船出海那晚，要是也有這些燈就好了。'], ['萊恩', '……以後每晚都會亮的。'], ['老燈塔看守', '這是她留下的東西，拿去吧。放在我這裡，也只是積灰塵。']); S.gold += 200; toast('獲得 200 金幣'); giveItem('page', 1); giveItem('ration', 2); addBond('liya', 3); return; }
    if (!F('qLamp')) { S.flags.qLamp = 1; await talk(['老燈塔看守', '商會說星紋石太貴，把港口燈全停了。現在船得摸黑進港。'], ['莉亞', '點火而已，不需要星紋石。燈在哪裡？'], ['老燈塔看守', '西邊、碼頭口，還有東邊，一共三盞。晚上點，海上才看得見。']); return toast('接下委託：港口的燈'); }
    await say('老燈塔看守', `西邊、碼頭口、東邊，三盞燈。晚上去點吧。（${lamps()}/3）`);
  },
  async sailor() {
    if (!F('witness')) { S.flags.witness = 1; await talk(['水手', '銀頭髮、紫圍巾？那是賽拉斯。你的錢包啊，現在大概已經在黑市換過三手了。'], ['萊恩', '黑市在哪裡？'], ['水手', '地下。東邊那道階梯通往舊水道，不過鐵蓋只有晚上才會打開。'], ['蓋倫', '那就先去旅店歇一會兒，等天黑。']); saveGame(); return; }
    await say('水手', F('pier') ? '黑潮號今晚沒出海？真稀奇。' : F('silas') ? '你們居然跟賽拉斯走在一起？摸摸看錢包還在不在。' : '東邊的階梯，晚上才開。被坑了別說是我講的。');
  },
  async girl() {
    if (F('girlDone')) return say('小女孩', '爸爸在睡覺。他說等他醒了，要帶我去買糖漬橘子！');
    if (cages() === 3) { S.flags.girlDone = 1; await talk(['小女孩', '爸爸回來了！他說有個銀頭髮的哥哥把鎖打開了！'], ['賽拉斯:shock', '……認錯人了吧。'], ['小女孩', '這是我存的！給你！'], ['賽拉斯', '一枚銅幣？我收費可是很貴的，小鬼。'], ['賽拉斯:smile', '……這次就算妳付清了。'], ['', '（他把那枚銅幣收進了胸前的口袋，而不是錢袋。）']); addBond('silas', 4); giveItem('potion', 3); return; }
    S.flags.qGirl = 1; await say('小女孩', '你們有看到我爸爸嗎？他去碼頭搬貨，已經三天沒有回家了。穿制服的人說，沒有星紋的人都去北邊工作了。');
  },
  async dock() { await say('港口守衛', '南邊碼頭今天不開放。黑潮號在裝貨，商會的命令，別問我裝的是什麼。'); },
  async martha() {
    if (!F('martha')) { S.flags.martha = 1; await talk(['獨眼瑪莎', '賽拉斯，你居然帶著三個付不起錢的客人來見我。'], ['賽拉斯', '他們付過了。用很蠢的方式。'], ['獨眼瑪莎', '呵。那就聽好：黑潮號明天破曉出航，貨單上寫著「空箱六十口」。空箱可不會在夜裡哭。'], ['萊恩:angry', '那些箱子裡是人。'], ['獨眼瑪莎', '守著船的是台「看守者 IX 型」，舊帝國的魔導裝甲。它會輪流切換兩種裝甲：一種刀槍不入，一種魔法無效。'], ['獨眼瑪莎', '看準它的切換時機，用雷打進去。整台機器會癱掉兩回合。'], ['賽拉斯', '切換的時機我看得出來。剩下的就靠那位女巫小姐了。'], ['獨眼瑪莎', '南端碼頭的鐵門，晚上守備最鬆。這條情報……記在賽拉斯的帳上。']); saveGame(); return; }
    await say('獨眼瑪莎', F('boss2') ? '整座港口都在說，有人把看守者拆成了廢鐵。我可什麼都沒聽見。' : '它亮橘光時用魔法，亮藍光時用刀劍。別搞反了，年輕人。');
  },
  async dealer() { await say('黑市商人', '別摸、別問、別講價。'); await shop('黑市', ['potion', 'ether', 'herb', 'ration', 'dice']); },
  async kid2() { await say('地下孤兒', F('silas') ? '賽拉斯哥哥每個月都偷偷放一袋麵包在這裡。他說講出去就要收我們保密費。' : '新來的？借過，別踩到我的床。'); },
  async gambler() { await say('賭客', '賽拉斯那枚銀幣兩面都是正面。我輸了半年才發現！'); }
});

// ----- 主線 -----
const CH2 = {
  async begin() {
    S.flags.ch2 = 1; S.flags.lit_port_fire = 1; S.night = false; S.dead = {}; healAll(); await fade(1); AU.play('camp');
    await slides(['第 2 章\n\n黃金與鏽鐵的港都', '離開北境的雪原，向南走了九天。\n空氣漸漸有了鹽的味道。', '自由港「新月灣」。\n在這裡，什麼都有價錢，\n包括沉默，包括人。']);
    field = scene = new Field({ map:'port', x:4 * T + 8, y:15 * T + 8, dir:2 }); const f = field; f.busy = true; f.cine = f.pan = true; f.trail = Array.from({ length:40 }, (_, i) => [f.x - i * 1.1, f.y, 2]); await fade(0, .8);
    await run(async () => {
      await wait(400); await talk(['蓋倫', '聞到了嗎？鹽、魚，還有太多人擠在一起的味道。'], ['莉亞:shock', '那片藍色的……全部都是水？'], ['萊恩:smile', '那是海。艾莉絲說，箱子的線索就在這座港口。']);
      const s = actor('silas', 14, 15, 1); await walkTo(s, 5, 15, 95); AU.sfx('hit'); f.emote('！'); await wait(700); await talk(['銀髮青年:smile', '哎呀，抱歉抱歉。碼頭的路就是這麼窄。'], ['萊恩', '沒關係，你沒受傷吧？'], ['銀髮青年', '……你人真好。在這裡，這可不是稱讚。']); await walkTo(s, 20, 15, 130); drop(s);
      const n = Math.floor(S.gold / 2); S.gold -= n; S.flags.stolen = n; await talk(['蓋倫:angry', '殿下，你的錢包！'], ['萊恩:shock', '……少了一半。'], ['莉亞', '只偷一半？這扒手還挺有原則的。'], ['蓋倫', '找人問問吧。碼頭的水手什麼都看在眼裡。']); toast(`被偷走了 ${n} 金幣`);
    }); f.cine = f.pan = false; saveGame();
  },
  async enter(id) {
    if (id === 'sewer' && !F('inSewer')) { S.flags.inSewer = 1; await run(() => talk(['莉亞:angry', '這個螢光……是星塵廢液。他們直接往水道裡倒。'], ['蓋倫', '腳邊當心。有人在這裡設了機關，不想讓外人走太深。'])); }
    if (id === 'ship' && !F('inShip')) { S.flags.inShip = 1; await run(() => talk(['賽拉斯', '歡迎登上黑潮號。甲板下有三個囚籠，船長室在最裡面。'], ['萊恩', '先救人。'], ['賽拉斯', '我就知道你會這麼說。地上有尖刺的地方我會標出來，別踩。'])); }
    if (id === 'market' && !F('silas')) await CH2.join();
  },
  async join() {
    const f = field; await run(async () => {
      f.cine = f.pan = true; f.solo = true; const ga = actor('garren', 3, 14, 2), li = actor('liya', 3, 12, 2), s = actor('silas', 27, 14, 1), t1 = actor('thug', 32, 13, 1), cp = actor('captive', 31, 12, 0); await wait(400); f.focus = s; await wait(1200);
      await talk(['黑市商人', '六十口「空箱」，今晚上船，運往北方。數量點清楚了。'], ['無紋者', '拜託，我還有女兒……'], ['走私打手', '閉嘴。沒有星紋的東西，輪不到你說話。']); f.focus = null; await wait(700);
      await talk(['萊恩:angry', '那些箱子裡裝的是人！']); ga.dir = li.dir = 2; await Promise.all([walkTo(s, 8, 13, 110)]); await talk(['銀髮青年', '別衝動，好人先生。你那點正義感在這裡一斤賣不到三個銅板。'], ['萊恩', '你是偷我錢包的人。你一直都知道這裡在賣什麼？'], ['賽拉斯', '賽拉斯・影步。我知道，所有人都知道。知道不值錢，會管閒事的人才會變成貨物。'], ['賽拉斯:smile', '這樣吧，打個賭。如果這座城裡有誰肯不收錢就救一個陌生人，錢包連本帶利還你。'], ['', '（頭頂傳來鐵鍊斷裂的聲音。）']);
      AU.sfx('hit'); f.quake = 1; f.emote('！', s); await wait(500); await talk(['賽拉斯:shock', '——貨櫃！'], ['萊恩:angry', '趴下！']); flashT = .4; AU.sfx('hit'); f.quake = 1.4; AU.sfx('die'); s.px += 22; f.x += 40; await wait(1100);
      await talk(['', '（木箱碎了一地。萊恩把賽拉斯推開，自己的肩膀被鐵角劃開一道口子。）'], ['賽拉斯:shock', '你瘋了嗎？我剛剛才偷了你的錢！'], ['萊恩', '我知道。……所以，我算賭贏了嗎？'], ['賽拉斯', '……'], ['走私打手', '是賽拉斯！那小子手上有帳本，連同那幾個人一起處理掉！']);
      drop(cp); S.party.push(newHero('silas', S.party[0].lv)); S.bond.silas = 0; if (S.weapons.includes('silas2')) S.party[3].weapon = 'silas2'; const r = await battle(['thug', 'rat', 'thug'], { bg:'bg_sewer', noFlee:true }); if (r !== 'win') return; drop(t1);
      await talk(['蓋倫', '身手不錯。你這種人，怎麼會惹上聖堂？'], ['賽拉斯', '因為我記帳。半年份的走私帳本，誰付錢、誰收貨，一筆都沒漏。'], ['賽拉斯', '拿去。這筆救命債利息太貴，我可不想欠太久。'], ['莉亞:smile', '所以你要跟我們走？'], ['賽拉斯:smile', '別誤會，這是雇傭關係。事成之後，王子殿下付我一座寶庫。'], ['萊恩:smile', '一座寶庫沒有。一間不必再偷東西的房子，可以嗎？'], ['賽拉斯', '……這種話別隨便說。會有人當真的。'], ['賽拉斯', '先去見瑪莎。黑市裡沒有她不知道的事。']);
      drop(ga, li, s); f.cine = f.pan = f.solo = false; f.trail = Array.from({ length:55 }, (_, i) => [f.x - Math.min(i, 48) * 1.1, f.y, 2]); S.flags.silas = 1; const n = Math.ceil((S.flags.stolen || 0) * 1.2) + 20; S.gold += n; healAll(); AU.sfx('buff'); toast('賽拉斯 加入隊伍！'); toast(`拿回了 ${n} 金幣（含利息）`); giveItem('potion', 2); saveGame(); toast('開鎖、拆陷阱、弱點洞察 已可使用');
    });
  },
  async boss() {
    const f = field, b = f.m.ents.find(e => e.kind === 'boss'); f.dir = 3; f.cine = f.pan = true; f.emote('！'); await wait(400); AU.play(null); f.focus = b; await wait(1000); AU.sfx('block'); f.quake = .8; await wait(500); flashT = .2; AU.sfx('buff'); await wait(900); f.focus = null; await wait(400);
    await talk(['看守者 IX 型', '偵測到　未授權人員。　執行　清除協定。'], ['賽拉斯', '橘光是物理裝甲，用魔法；藍光是魔導護盾，用刀劍。我用「弱點洞察」能看出它下一回合要換成哪一種。'], ['莉亞', '也就是說，等它換成橘光的那一刻，用雷把它的護盾打穿就行了？'], ['賽拉斯:smile', '正是如此。被雷電擊破的話，它會癱瘓得更久。'], ['蓋倫:angry', '那就讓老夫來當它的靶子！']);
    if (await battle(['ix'], { bg:'bg_ship', noFlee:true, after:'camp' }) !== 'win') return; S.flags.boss2 = 1; b.gone = true; f.trail = [];
    await talk(['', '（巨大的機械跪倒在地，鏡片裡的光一明一滅，最後熄滅了。）'], ['蓋倫', '老夫的盾……又多了三個凹痕。'], ['賽拉斯:shock', '我們真的把看守者拆了。……我是不是該漲價？'], ['萊恩', '書桌上有東西。過去看看。']); f.cine = f.pan = false; addBond('silas', 2); addBond('garren', 1); addBond('liya', 1); saveGame();
  },
  async ending() {
    await talk(['', '（桌上攤著黑潮號的付款單，旁邊壓著一頁撕下來的日記。字跡是艾莉絲的。）'], ['賽拉斯', '帳本上的付款印章，我一直查不出是誰的。這張單子上有同一個印。'], ['萊恩:shock', '……這是索拉里斯王國，財政大臣的印。'], ['蓋倫:angry', '王城裡的人在出錢？！把自己的百姓裝進箱子裡？'], ['萊恩', '不是聖堂闖進了王城。是王城裡有人，替他們開了門。'], ['莉亞', '日記上寫了什麼？'], ['萊恩', '「第三十七天。他們要把我轉送到聖瑪麗亞修道院。那裡有一位聖女，據說能讓聖火說話。」'], ['萊恩', '「如果你找到這一頁，代表你也找到了那個嘴硬的小偷。請對他好一點，他其實是個好人。」'], ['賽拉斯:shock', '她見過我？！……那個在貨艙裡跟我買紙筆的女人，是公主？'], ['萊恩:smile', '她付了你多少？'], ['賽拉斯', '……一枚耳墜。我一直沒捨得賣。'], ['萊恩', '走吧。下一站，聖瑪麗亞修道院。']);
    S.flags.clear2 = 1; saveGame(); await fade(1, 1.2); AU.play('title'); const t = Math.floor(S.time / 60);
    await slides(['第 2 章　黃金與鏽鐵的港都\n\n— 完 —', `隊伍等級　Lv.${S.party[0].lv}　　遊玩時間　${t} 分鐘\n羈絆　蓋倫 Lv.${bondLvOf(S.bond.garren)}・莉亞 Lv.${bondLvOf(S.bond.liya)}・賽拉斯 Lv.${bondLvOf(S.bond.silas)}\n委託　${['lampDone', 'sludgeDone', 'girlDone'].filter(F).length}/3\n\n次回：哭泣的蒼白修道院`]); await CH3.begin();
  }
};
const CAMP2 = [
  { b:['silas'], l:[['萊恩', '你一直在拋那枚銀幣。'], ['賽拉斯:smile', '猜猜看，正面還是反面？'], ['萊恩', '正面。兩面都是正面，賭客告訴我的。'], ['賽拉斯:shock', '……新月灣的人嘴巴越來越不牢了。'], ['賽拉斯', '這是我師父留下的。他說，連老天都不站在你這邊時，就自己做一枚會贏的硬幣。']] },
  { b:['silas', 'garren'], l:[['蓋倫', '小子，你值夜時離火堆太遠了。'], ['賽拉斯', '職業習慣。離光近的人看不見黑暗裡的東西。'], ['蓋倫:smile', '坐過來點。黑暗那邊，今晚由老夫看著。'], ['賽拉斯', '……只坐一下。']] },
  { b:['silas', 'liya'], l:[['莉亞:angry', '我的魔導書少了一頁！賽拉斯！'], ['賽拉斯:smile', '冤枉啊，這次真的不是我。'], ['蓋倫:shock', '……這張不是用來生火的嗎？'], ['莉亞:angry', '蓋、倫！']] },
  { b:['liya', 'silas'], l:[['莉亞', '那些被關的人，身上完全沒有星紋。跟萊恩一樣。'], ['萊恩', '聖堂說「容量最大」。如果真是這樣，那我……'], ['賽拉斯', '那你就是全大陸最貴的箱子。所以別亂跑，我可賠不起。'], ['萊恩:smile', '這算是在關心我嗎？'], ['賽拉斯', '這叫做保護投資。']] }
];
const quests2 = Q => {
  if (F('qLamp')) Q.push(['港口的燈', F('lampDone') ? '三盞燈每晚都亮著。' : lamps() === 3 ? '回去告訴老燈塔看守。' : `晚上點亮西邊、碼頭口、東邊的港口燈（${lamps()}/3）。`, F('lampDone')]);
  if (F('qSludge')) Q.push(['懸賞：廢液巨獸', F('sludgeDone') ? '已領取賞金。' : F('elite2') ? '回酒館領取賞金。' : '打倒地下水道南側鐵門後的廢液巨獸。弱點：冰、雷。', F('sludgeDone')]);
  if (F('qGirl')) Q.push(['沒回家的父親', F('girlDone') ? '父女團聚了。' : cages() === 3 ? '去看看新月灣的小女孩。' : '小女孩的父親在碼頭失蹤，也許在黑潮號上。', F('girlDone')]);
};
// ----- 野外物件與天氣 -----
function drawEnt2(g, e, X, Y, cx, cy, t) {
  const cX = X + ((e.w || 1) - 1) * 8;
  if (e.kind === 'door') { for (let i = 0; i < e.w; i++) g.drawImage(MISC.door, X - 9 + i * T, Y - 29, MISC.door.width, MISC.door.height); spr(MISC.lock, cX, Y - 8); }
  else if (e.kind === 'cage') spr(e.opened ? MISC.cageOpen : MISC.cage, cX, Y + 2); else if (e.kind === 'lamp') spr(F(e.id) ? MISC.lampOn : MISC.lamp, X, Y + 1);
  else if (e.kind === 'stairs') spr(MISC.stairs, cX, Y + 3); else if (e.kind === 'desk') spr(MISC.desk, cX, Y + 2);
  else if (e.kind === 'trap') { if (hasSilas()) { spr(MISC.trap, X, Y); if (Math.sin(t * 5) > 0) txt('!', X, Y - 12, { size:8, align:'center', col:'#ffb060', stroke:'#241722' }); } else { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(X - 6, Y - 9, 12, 1); g.fillRect(X - 6, Y - 2, 12, 1); } }
}
function weather2(g, m, t, cx, cy, night) {
  if (m.wx === 'gull') { for (let y = Math.max(m.cliff + 2, cy / T | 0); y <= (cy + VH) / T; y++) for (let x = cx / T | 0; x <= (cx + VW) / T; x++) { if (x >= m.w || y >= m.h || m.terr[y * m.w + x] !== 2) continue; const s = Math.sin(t * 1.4 + x * 2.3 + y * 5.1); if (s > .55) { g.fillStyle = night ? `rgba(255,190,110,${(s - .5) * .8})` : `rgba(225,245,255,${(s - .5) * 1.2})`; g.fillRect(x * T - cx + (x * 7 + y * 3) % 10, y * T - cy + (x * 5 + y * 11) % 14, 5, 1); } } }
}
function weather2top(g, m, t, cx, cy, night) {
  if (m.wx === 'gull' && !night) for (let i = 0; i < 3; i++) { const x = ((i * 211 + t * (26 + i * 7) - cx * .6) % 620 + 620) % 620 - 60, y = 30 + i * 34 + Math.sin(t + i) * 8, f = Math.round(Math.sin(t * 6 + i) * 2); g.fillStyle = '#f4f6ff'; g.fillRect(x, y, 3, 1); g.fillRect(x - 3, y - 1 - f, 3, 1); g.fillRect(x + 3, y - 1 - f, 3, 1); g.fillRect(x - 5, y - f, 2, 1); g.fillRect(x + 6, y - f, 2, 1); }
  else if (m.wx === 'drip') for (let i = 0; i < 12; i++) { const p = (t * .9 + i * .37) % 1.6, x = ((i * 83 - cx) % 500 + 500) % 500, y = ((i * 47 - cy) % 290 + 290) % 290; g.fillStyle = 'rgba(170,225,230,.55)'; if (p < .5) g.fillRect(x, y - 40 + p * 80, 1, 4); else if (p < .7) g.fillRect(x - 3, y, 7, 1); }
  else if (m.wx === 'mote') for (let i = 0; i < 26; i++) { const x = ((i * 97 + Math.sin(t * .4 + i) * 20 - cx) % 500 + 500) % 500, y = ((i * 61 - t * 6 - cy) % 290 + 290) % 290; g.fillStyle = `rgba(255,205,130,${.16 + Math.sin(t * 2 + i) * .12})`; g.fillRect(x, y, 1, 1); }
}

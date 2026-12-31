'use strict';
// ===== 第 5 章：逆行的星辰之塔（劇情、居民、機關）=====
const CH5_ASSETS = ['bg_fort','bg_keep','bg_tower','bg_altar5','b_alice','p_alice','p_alice_smile','p_alice_shock','p_alice_angry','p_victor'].concat(...['warden','judge','gargoyle','armor','colossus5','victor'].map(k => [k, 'm_' + k, 'f_' + k]), ['pillar5','banner5','statue5','tent5','ballista5','fortgate','fortgateOpen','winch','crack5','cell5','cell5Open','seal5','seal5Off','relief5','conduit','conduitOff','gsw','gswOn','vent5','vent5Ice','altar5','door5','rock5'].map(k => 'o5_' + k));
Object.assign(FACE, { 艾莉絲:'p_alice', 維克多:'p_victor', 逃兵隊長:'p_captain' });
Object.assign(WALK, {
  alice:   { style:'pony', hair:'#e2e6f4', skin:'#f8d6ba', top:'#2c3c78', arm:'#2c3c78', glove:'#e8eaf4', leg:'#2a3462', boot:'#8d94ac', trim:'#e8eaf4', neck:'#eef0f8', clasp:'#9fd0ff', robe:1, sword:1 },
  victor:  { style:'slick', hair:'#b8bac4', skin:'#dcb494', top:'#26242e', arm:'#26242e', glove:'#3a3844', leg:'#201e28', boot:'#16141c', beard:'#c4c6ce', cape:'#6a1a30', neck:'#6a1a30', clasp:'#dfe4f4', robe:1, wide:1, scepter:1 },
  captain5:{ style:'short', hair:'#1e1a26', skin:'#dcab88', top:'#6a5a4c', arm:'#50566a', glove:'#2c303e', leg:'#30343f', boot:'#22242c', cape:'#5a6078', neck:'#8a8474', pad:'#6a7086', wide:1 },
  monk5:   { style:'hood', hair:'#cfcac0', skin:'#d8a884', top:'#5a6078', arm:'#5a6078', glove:'#d8a884', leg:'#4e546a', boot:'#3a2e28', hood:'#4e546a', beard:'#e0dcd4', robe:1, cane:1 },
  boy5:    { style:'short', hair:'#a87a4a', skin:'#f4c8a4', top:'#5a6890', arm:'#5a6890', glove:'#8a5a3a', leg:'#4a4e66', boot:'#3a2e28', neck:'#b03a48', small:1 },
  warden:  { style:'helm', hair:'#3e4e88', skin:'#10121e', top:'#35437a', arm:'#4a5a94', glove:'#c0c8dc', leg:'#2c3764', boot:'#1e2648', cape:'#6a1a30', pad:'#c0c8dc', strap:'#8a2a40', wide:1, sword:1 }
});
const Prisoners = () => ['pr1', 'pr2', 'pr3'].filter(F).length, diaries = () => ['dy1', 'dy2', 'dy3'].filter(F).length, conds = () => ['cd3', 'cd4'].filter(F).length;
const objective5 = () => F('clear5') ? '第 5 章已完成' : !F('metCap') ? '和補給營的逃兵隊長談談' : !F('dr1') ? (!F('vr1') ? '往東穿過雪坡，找到升起城門的絞盤' : '到東側高台轉動絞盤，升起要塞大門') : !F('df3') ? '用西側房間的石塊壓住三塊壓力板' : !F('df4') ? (F('sealGot') ? '用星紋令牌打開北側的封印門' : '在東翼找到打開封印門的星紋令牌') : !F('gravSeen') ? '踏入逆星高塔' : conds() < 2 ? `切換重力，破壞剩下的魔力導管（${conds()}/2）` : !F('dt5') ? '從塔心登上塔頂' : !F('boss5') ? '前往塔頂祭壇，救出艾莉絲' : '走向祭壇';

// ----- 重力反轉：畫面翻轉半圈，浮石重新排列 -----
async function flipGravity(f) {
  AU.sfx('ero'); f.quake = .5; const n = 14; f.roll = 0; for (let i = 1; i <= n; i++) { f.roll = i / n; if (i === n / 2) { flashT = .12; setGravity(f, F('grav') ? 0 : 1); AU.sfx('glass'); } await wait(45); } f.roll = 0; toast(F('grav') ? '重力反轉了：浮石向上聚攏' : '重力恢復了：浮石落回原位');
}
function setGravity(f, g) { S.flags.grav = g; for (const e of f.m.ents) if (e.kind === 'gbr') f.m.block(e.x, e.y, e.w, e.h, e.g === g ? 0 : 5); }

// ----- 機關 -----
async function interact5(e) {
  const id = e.id, f = field;
  if (e.kind === 'stone') return F(e.pz) ? say('', '石塊穩穩地壓在壓力板上。') : void pushStone(f, e, f.dir);
  if (e.img === 'lever') { if (F(e.pz)) return say('', '拉桿已經卡死了。'); if (await ask('', '牆上的拉桿。似乎可以讓石塊回到原位。', ['拉下拉桿', '離開']) !== 0) return; AU.sfx('block'); f.quake = .4; await fade(1, .25); resetStones(e.pz); await fade(0, .25); return; }
  if (e.img === 'gsw') { if (!F('gravSeen')) return CH5.firstFlip(); return flipGravity(f); }
  if (e.kind === 'crack') { if (await ask('', '牆面佈滿裂痕，後面傳來風聲。', ['讓蓋倫撞開', '離開']) !== 0) return; f.emote('！', null, '#c07030'); await wait(500); for (let i = 0; i < 2; i++) { AU.sfx('hit'); f.quake = .5; await wait(420); } AU.sfx('glass'); f.quake = 1; e.gone = true; S.flags[id] = 1; f.m.block(e.x, e.y, e.w, e.h, 0); toast('蓋倫撞開了裂牆'); await wait(350); return id === 'kr1' ? talk(['蓋倫:smile', '哈！老夫的肩膀，比攻城鎚便宜。'], ['賽拉斯', '也比攻城鎚吵。整座山都知道我們來了。']) : talk(['蓋倫', '後面有動靜。是導管的嗡嗡聲。'], ['莉亞:smile', '撞得好。下次換撞聖堂的帳房。']); }
  if (e.kind === 'illu') { f.emote('✦', null, '#d8a030'); AU.sfx('buff'); flashT = .15; await wait(600); e.gone = true; S.flags[id] = 1; f.m.block(e.x, e.y, e.w, e.h, 0); toast('幻影牆消失了'); return id === 'il7' ? talk(['蘇菲亞', '牆後面有呼吸聲。很小、很小的。']) : talk(['蘇菲亞', '又是假的牆。藏起來的，通常是不想讓信徒看見的東西。']); }
  if (e.kind === 'flow') return say('', e.cold ? '星塵的急流凍成了紫色的冰，可以踩過去。' : '外洩的星塵匯成急流，從破裂的管口湧出來。得先堵住源頭。');
  if (e.img === 'vent5') { if (F(id)) return say('', '破裂的管口結了厚厚的冰。'); if (await ask('', '星塵從破裂的管口不斷湧出，流向北側的走道。', ['讓莉亞凍結管口', '離開']) !== 0) return; f.emote('✦', null, '#4a90e0'); AU.sfx('冰'); await wait(600); AU.sfx('glass'); flashT = .15; S.flags[id] = 1; for (const x of f.m.ents) if (x.pipe === id) { x.cold = true; f.m.block(x.x, x.y, x.w, x.h, 0); } toast('北側的星塵急流凍結了'); saveGame(); return talk(['莉亞', '凍住了。這些全是從那孩子身上抽出來的，多流一滴我都心疼。']); }
  if (e.img === 'winch') { if (F('dr1')) return say('', '絞盤已經卡在最高的位置。'); if (!F('metCap')) return say('', '巨大的城門絞盤，上了一道軍用鎖。守軍裡應該有人知道解法。'); if (await ask('', '巨大的城門絞盤，要四個衛兵才轉得動。', ['讓蓋倫轉動絞盤', '離開']) !== 0) return; for (let i = 0; i < 4; i++) { AU.sfx('block'); f.quake = .4; await wait(420); } openDoor(f.m.ents.find(x => x.id === 'dr1')); S.flags.dr1 = 1; toast('遠方傳來鐵鍊聲，要塞大門升起了'); await talk(['賽拉斯:shock', '那不是要四個人才轉得動嗎？'], ['蓋倫', '年輕人，老夫年輕時一個人就抵四個。現在……大概三個半。'], ['萊恩', '大門開了。燒掉階梯上的枯藤，就能直接上去。']); saveGame(); return; }
  if (e.img === 'cell5') { if (F(id)) return say('', '牢門敞開著，裡面只剩下一條薄毯。'); return CH5.free(id); }
  if (e.img === 'seal5') { if (F('sealGot')) return say('', '台座上空無一物。'); S.flags.sealGot = 1; AU.sfx('item'); toast('取得「星紋令牌」'); saveGame(); return talk(['賽拉斯', '審判長專用的令牌，就這樣放在台子上？'], ['', '（台座下壓著一張紙條，字跡端正：「替你把看守的班表改了。東翼這一刻鐘沒有人。」）'], ['萊恩:shock', '……是艾莉絲的字。'], ['莉亞', '被關在塔頂，還能改人家的班表。你未婚妻到底是什麼人？'], ['萊恩:smile', '是那種下棋時，會先幫你想好怎麼輸的人。']); }
  if (e.img === 'relief5') return talk(['', '（石刻上，一群衣衫單薄的人圍著一爐將熄的火。爐邊刻著：「獻於冬境・霜河村，三百零七人。」）'], ['萊恩', '三百零七人……這不是聖人的名字，是一個村子。'], ['蘇菲亞', '聖堂的經文裡，從來沒有提過這塊碑。']);
  if (e.img === 'diary') { e.gone = true; S.flags[id] = 1; f.m.block(e.x, e.y, 1, 1, 0); AU.sfx('item'); toast(`找到殘破的日記（${diaries()}/3）`); return CH5.diary(id); }
  if (e.img === 'pup') { e.gone = true; S.flags.pup5 = 1; f.m.block(e.x, e.y, 1, 1, 0); AU.sfx('item'); toast('找到雪地幼犬「小麥」'); return talk(['', '（一團白色的毛球從木箱後面探出頭，搖搖晃晃地走過來，咬住了萊恩的披風。）'], ['蓋倫:smile', '脖子上有條紅巾。這小傢伙是有人養的。'], ['萊恩', '……格雷姆小時候，大概也是這個樣子吧。'], ['莉亞', '這次牠會平安回家。走，抱好牠。']); }
  if (e.img === 'conduit') return CH5.conduit(id);
  if (id === 'altar5') return F('boss5') ? CH5.ending() : null;
  if (id === 'dr1') return say('', '要塞的鐵閘門緊緊關著。門邊的鐵鍊一路連向東側的高台。');
  if (id === 'df3') return say('', '厚重的石門。齒輪連向西側房間的三塊壓力板。');
  if (id === 'df5') { if (await ask('', '通往東翼的鐵柵門，掛著三道鎖。', ['讓賽拉斯開鎖', '離開']) !== 0) return; for (let i = 0; i < 3; i++) { AU.sfx('move'); await wait(320); } AU.sfx('ok'); await wait(250); openDoor(e); return talk(['賽拉斯:smile', '第三道鎖是假的。掛著嚇小偷用的。'], ['蘇菲亞', '那您有被嚇到嗎？'], ['賽拉斯', '……零點五秒。']); }
  if (id === 'df4') { if (!F('sealGot')) return say('', '門上刻著雙頭權杖的徽記，中央有個令牌形狀的凹槽。'); f.emote('✦', null, '#4a90e0'); AU.sfx('buff'); await wait(500); f.quake = .7; openDoor(e); saveGame(); return talk(['', '（封印散去。門縫裡灌進來的風，是從下往上吹的。）'], ['蘇菲亞:shock', '我的頭髮……往上飄了。'], ['莉亞', '地脈被硬扯到了天上，連重量都分不清方向。逆星高塔，名字取得真老實。']); }
  if (id === 'dt5') { if (conds() < 2) return talk(['莉亞', `門被導管的魔力撐住了。塔裡還有導管在運轉。（已破壞 ${conds()}/2）`], ['萊恩', '西邊和東邊的最上層，還有光。先把那兩座關掉。']); f.quake = .8; openDoor(e); return talk(['蓋倫', '門開了。上面就是塔頂。'], ['萊恩', '……三個月又十一天。'], ['賽拉斯', '你居然有在數。'], ['萊恩', '把該準備的都準備好。這一次，我不想再遲到了。']); }
}

// ----- 居民 -----
Object.assign(NPC, {
  async cap5() {
    if (!F('metCap')) return CH5.meetCap();
    if (Prisoners() === 3 && !F('prisDone')) { S.flags.prisDone = 1; await talk(['逃兵隊長', '三個都回來了。……我親手寫的押送單，總算能劃掉了。'], ['蓋倫', '劃掉名字，不代表就沒發生過。'], ['逃兵隊長', '我知道。所以我要一個一個去問他們，還需要我做什麼。問到他們肯罵我為止。'], ['蓋倫', '……哼。這句話，老夫當年花了十年才說出口。'], ['逃兵隊長', '這是我十二年的薪餉。沒有一枚是我想留著的，請拿去用。']); S.gold += 1800; toast('獲得 1800 金幣'); giveItem('phoenix', 2); addBond('garren', 4); addBond('liya', 2); return; }
    if (!F('qPris')) { S.flags.qPris = 1; await talk(['逃兵隊長', '還有一件事……要塞裡關著三個人。押送單是我簽的。'], ['逃兵隊長', '東翼的牢房。我沒有臉拜託你們，但是他們撐不了太久。']); return toast('接下委託：三張押送單'); }
    await say('逃兵隊長', F('prisDone') ? '那位老太太今天罵了我一頓，然後分了我半塊麵包。' : `東翼的牢房在鐵柵門後面。（已救出 ${Prisoners()}/3）`);
  },
  async martha5() {
    if (F('elite5') && F('qStar5') && !F('starDone')) { S.flags.starDone = 1; await talk(['瑪爾塔', '墜星巨像倒了？那東西的核心，光是碎片就夠我買下一條街。'], ['賽拉斯:smile', '婆婆，妳每次說這種話，我的那份都特別少。'], ['瑪爾塔', '這次不會。拿去，一枚都沒扣。……活著回來，比什麼都貴。']); S.gold += 2200; toast('獲得 2200 金幣'); giveItem('megaether', 3); addBond('silas', 4); addBond('garren', 2); return; }
    if (F('metCap') && !F('qStar5')) { S.flags.qStar5 = 1; await talk(['賽拉斯:shock', '瑪爾塔婆婆？！妳怎麼會在雪山上？'], ['瑪爾塔', '有個銀髮丫頭三個月前就付清了訂金：「冬至前，在聖堂山腳下開一間店。客人只有五個。」'], ['瑪爾塔', '順便告訴你們，塔的正中央睡著一尊「墜星巨像」。聖堂拿牠守門。敲碎了，我出 2200。']); toast('接下懸賞：墜星巨像'); }
    else await say('瑪爾塔', '雪山價，不二價。……看什麼看，給你們的已經是成本了。'); await shop('補給營雜貨', ['potion', 'hipotion', 'ether', 'megaether', 'phoenix', 'herb', 'ration', 'mead', 'page', 'dice', 'candle']);
  },
  async smith5() { await say('矮人鐵匠', F('steamDone') ? '巴林長老叫我把蒸汽爐扛上來試試。看，雪地裡也燒得起來！武器？當然有，最好的！' : '巴林長老說你們會需要好傢伙。我扛著鐵砧爬了四天山，拜託買一把吧。'); await shop('矮人行腳武器鋪', ['garren5', 'liya5', 'silas5', 'sophia5'], true); },
  async monk5() {
    if (F('vicDone')) return say('老修士', '我每天替霜河村的人點一盞燈。今天多點了一盞，給那個還沒有死、卻早就凍僵了的孩子。');
    if (diaries() === 3) { S.flags.vicDone = S.flags.qDiary = 1; await talk(['老修士', '這是……維克多的字。'], ['老修士', '四十年前的冬天，北方霜河村的聖火熄了。那年他十九歲，跑了三天三夜到王城求援。'], ['萊恩', '王城……沒有派人去？'], ['老修士', '王城說，聖火的份額有限，邊境的村子不在名單上。他帶著空空的雙手走回去，全村三百零七人，都坐在爐子邊，凍成了冰。'], ['莉亞', '……他想造一個不會熄滅的聖火。不管要燒掉多少人。'], ['蘇菲亞', '他不是不懂得痛。他是太懂了，才再也不敢停下來。'], ['老修士', '請阻止他。如果還來得及，請告訴他，霜河村有人還記得。我就是那個，出去砍柴而活下來的人。']); giveItem('phoenix', 2); giveItem('megaether', 3); addBond('sophia', 4); addBond('liya', 2); saveGame(); return; }
    if (!F('qDiary')) { S.flags.qDiary = 1; await talk(['老修士', '我是霜河村的人。你們大概沒聽過，地圖上早就沒有那個地方了。'], ['老修士', '維克多……大審判長年輕時有寫日記的習慣。後來他把日記撕成三份，丟在再也不去的地方。'], ['老修士', '要是撿到了，請讓我看看。我想知道，那孩子是從哪一天開始不哭的。']); return toast('接下委託：撕碎的日記'); }
    await say('老修士', `日記撕成了三份。一份在防線西邊的瞭望台，一份在要塞的書庫，一份帶進了高塔。（已找到 ${diaries()}/3）`);
  },
  async boy5() {
    if (F('pupDone')) return say('見習馴犬師', '小麥睡著了。牠作夢的時候腳會動，一定是在雪地裡跑。');
    if (F('pup5')) { S.flags.pupDone = S.flags.qPup = 1; await talk(['見習馴犬師', '小麥！！你這個笨蛋、笨蛋！我還以為你被做成……'], ['萊恩', '牠很勇敢。一路上都沒有叫。'], ['見習馴犬師', '聖堂把狗分成兩種，能打的，跟拿去灌星塵的。小麥太小了，兩種都不是，所以他們說……不用留。'], ['見習馴犬師', '我抱著牠跑，結果牠從我懷裡跳出去，自己跑進了塔裡。大概是想去找牠媽媽。'], ['莉亞', '……以後誰再對牠做那種事，叫他先來問我。'], ['見習馴犬師', '這是我偷偷存的，給你們！還有，小麥說謝謝。你看，牠在搖尾巴！']); S.gold += 700; toast('獲得 700 金幣'); giveItem('hipotion', 5); addBond('liya', 3); addBond('garren', 2); addBond('sophia', 1); return; }
    if (!F('qPup')) { S.flags.qPup = 1; await talk(['見習馴犬師', '請問，你們要進塔嗎？可不可以……幫我找小麥？'], ['見習馴犬師', '牠是一隻白色的小狗，脖子上綁著紅巾。牠跟著運貨的車跑進逆星高塔，就沒有再出來了。'], ['蓋倫', '……狗啊。放心，小子，這種委託，我們沒有一次會拒絕。']); return toast('接下委託：小麥回家'); }
    await say('見習馴犬師', '小麥很會躲。牠最喜歡躲在別人看不見的地方。');
  }
});

// ----- 主線 -----
const CH5 = {
  doors:['dr1', 'df3', 'df4', 'df5', 'dt5'],
  step(f, tx, ty) {
    if (!f.m.ch5) return null; if (f.m.id === 'fort') pushHold(f); if (f.m.id === 'apex' && !F('boss5') && ty <= 17) return CH5.boss; return null;
  },
  async solved() { const f = field, e = f.m.ents.find(x => x.id === 'df3'); S.flags.pz3 = 1; AU.sfx('ok'); await wait(300); f.quake = .7; openDoor(e); toast('壓力板全部壓下，北側石門打開了'); await wait(400); await talk(['蓋倫', '聖堂的人也學矮人那一套，用石頭當鑰匙。'], ['賽拉斯', '抄來的鎖最好開。走吧。']); saveGame(); },
  async begin() {
    S.flags.ch5 = S.flags.lantern = 1; S.flags.grav = 0; S.night = false; S.dead = {}; S.flags.gifted = 0; healAll(); await fade(1); AU.play('camp');
    await slides(['第 5 章\n\n逆行的星辰之塔', '地脈的盡頭，是北境最高的雪山。\n灰燼聖堂把要塞蓋在懸崖上，\n又在懸崖下，倒掛了一座塔。', '塔尖朝著深淵，\n星塵沿著塔身往天上流。\n聽說在那裡，連眼淚都會往上掉。', '三個月又十一天。\n萊恩沒有告訴任何人，他一直在數日子。']);
    field = scene = new Field({ map:'ridge', x:4 * T + 8, y:31 * T + 8, dir:2 }); const f = field; f.trail = Array.from({ length:70 }, (_, i) => [f.x - Math.min(i, 26) * 1.1, f.y, 2]); f.cine = true; await fade(0, .8);
    await run(async () => { await wait(500); await talk(['賽拉斯', '好冷。我的牙齒在幫我打節拍。'], ['莉亞', '霜之魔女在這裡，你居然跟我抱怨冷？'], ['蘇菲亞', '前面有篝火……還有帳篷。這種地方，怎麼會有人紮營？'], ['蓋倫', '老夫的眼睛要是沒花，那個矮個子扛著的是鐵砧。'], ['萊恩:smile', '……看來有人比我們早到了。過去看看吧。']); });
    f.cine = false; S.flags.lit_ridge_fire = 1; saveGame();
  },
  async enter(id) {
    if (id === 'fort' && !F('inFort')) { S.flags.inFort = 1; await run(() => talk(['萊恩', '這就是聖堂的心臟……比我想的還要安靜。'], ['賽拉斯', '守軍有一半被調去了塔頂。不是在準備慶典，就是在準備大麻煩。'], ['蘇菲亞', '這裡的每一塊石頭，都刻著星火的經文。可是我一句也不想唸。'])); }
    if (id === 'spire' && !F('inSpire')) { S.flags.inSpire = 1; await run(async () => { const f = field; f.cine = f.pan = true; await wait(500); f.focus = { px:28 * T, py:26 * T }; await wait(1500); f.focus = null; await wait(700); await talk(['賽拉斯:shock', '地板呢？！我們的地板呢？！'], ['莉亞', '石頭在往天上掉。整座塔是倒過來的，我們正站在它的天花板上。'], ['蓋倫', '……老夫決定，從現在起只看前面。'], ['萊恩', '那邊有個發光的東西，像是控制重量用的。去看看。']); f.cine = f.pan = false; S.flags.lit_spire_fire = 1; saveGame(); }); }
    if (id === 'apex' && !F('inApex')) { S.flags.inApex = 1; await run(() => talk(['', '（風停了。碎石懸在半空，一動也不動。祭壇的方向，傳來鎖鏈輕輕晃動的聲音。）'], ['萊恩', '……我聽得出來。那是她在打拍子。她等人不耐煩的時候，都會這樣。'], ['蓋倫:smile', '那就別讓人家再等了，殿下。'])); }
  },
  async meetCap() {
    await talk(['逃兵隊長', '……是你們。'], ['莉亞:angry', '灰燼村的聖堂隊長！把人抓進礦坑的那個！'], ['', '（他卸下空無一物的劍鞘，放在雪地上，雙膝跪了下來。）'], ['逃兵隊長', '那天之後，我去看了礦坑。第一次，不是站在上面看，是走到底下去看。'], ['逃兵隊長', '我簽了十二年的名字，從來不知道那些字的另一頭是人。'], ['莉亞', '……現在才知道，太晚了。'], ['逃兵隊長', '是。所以我不是來求原諒的，我是來帶路的。'], ['蓋倫', '丫頭，讓他說吧。老夫也當過那種只看命令的人。']);
    field.emote('…', null, '#4a5a8a'); await wait(900); await talk(['逃兵隊長', '要塞的閘門要用東側高台的絞盤升起來。這是軍用鎖的鑰匙。'], ['逃兵隊長', '還有，銀月公主還活著。塔裡有四座魔力導管，兩座莫名其妙地壞了，審判長查了十天都查不出原因。'], ['逃兵隊長', '每次修好的隔天，公主的耳墜就會少一顆星紋石。沒有人敢往那裡想。'], ['萊恩:smile', '……那就沒錯，她好得很。'], ['萊恩', '剩下的兩座交給我們。']); S.flags.metCap = 1; toast('取得「絞盤的鑰匙」'); saveGame();
  },
  async free(id) {
    if (!F('df5')) return; if (await ask('', '牢房裡有人影動了一下。', ['讓賽拉斯開鎖', '離開']) !== 0) return; AU.sfx('move'); await wait(400); AU.sfx('ok'); await wait(250); S.flags[id] = 1;
    await talk(...{ pr1:[['老太太', '又要抽血？……不是？你們是誰家的孩子，怎麼穿這麼少？'], ['蘇菲亞:smile', '我們來接您回家。外面有熱湯，慢慢走就好。']], pr2:[['年輕礦工', '我不走！我走了，他們會去抓我妹妹！'], ['賽拉斯', '押送單已經作廢了。寫單子的人，正跪在外面的雪裡。'], ['年輕礦工', '……真的？那我可以，揍他一拳嗎？'], ['賽拉斯:smile', '排隊。前面還有一位女巫。']], pr3:[['年邁的學者', '不必替我開鎖，先看牆壁。我算了二十天，把儀式的算式都刻在上面了。'], ['莉亞:shock', '「抽取量超過臨界時，星核將於塔頂墜落。」……他們瘋了，這座塔會塌！'], ['年邁的學者', '審判長知道。他每天都來問我，塔塌下去的時候，會不會痛。']] }[id]);
    toast(`救出了囚犯（${Prisoners()}/3）`); if (id === 'pr1') { healAll(); toast('老太太分了一點乾糧，全隊恢復體力'); } if (id === 'pr3') giveItem('megaether', 2); saveGame();
  },
  async diary(id) {
    await talk(...{ dy1:[['', '（紙頁泛黃，字跡稚嫩：「第十一天。爐火又小了一點。媽媽說，王城很快會送新的火種來。媽媽從來不騙人。」）'], ['蘇菲亞', '……是小孩子寫的。']], dy2:[['', '（「王城說，霜河村不在名單上。我問他，名單在哪裡，我可以把名字加上去。他笑了，說孩子，名單上從來沒有名字，只有數字。」）'], ['萊恩', '……這是王室的官員說的話。']], dy3:[['', '（「我回到家了。大家都坐在爐子旁邊等我。沒有人說話。我把手伸進爐子裡，灰是冷的。」）'], ['', '（最後一行，字跡變得工整而冰冷：「既然星火會熄滅，就造一個不會熄滅的。用什麼當柴，都可以。」）'], ['莉亞', '這個人……跟我一樣，看過整個村子死掉。'], ['蓋倫', '差別只在那之後，有沒有人拉妳一把。']] }[id]);
    if (diaries() === 3) await talk(['萊恩', '三份都齊了。拿去給營地的老修士看吧。']); else if (!F('qDiary')) await talk(['萊恩', '是被撕下來的日記。應該還有其他部分。']);
  },
  async firstFlip() {
    const f = field; if (await ask('', '懸浮的水晶緩緩轉動，裡面的沙子同時往上、也往下流。', ['碰觸水晶', '離開']) !== 0) return; f.cine = true; await flipGravity(f); await wait(500); S.flags.gravSeen = 1;
    await talk(['賽拉斯:shock', '我的胃還在樓上！'], ['蘇菲亞:shock', '西邊的浮石橋散開了……可是東邊的石頭聚起來了。'], ['莉亞', '重力正常的時候一條路，反過來又是另一條。橋只會在其中一邊出現。'], ['萊恩', '每座平台上幾乎都有這種水晶。看清楚前面的橋是哪一種，再決定要不要翻。'], ['蓋倫', '老夫……可以用爬的嗎？']); f.cine = false; saveGame();
  },
  async conduit(id) {
    const f = field; if (id === 'cd1' || id === 'cd2') { if (F(id + 'see')) return say('', '壞掉的魔力導管。核心上插著一小片月牙形的銀。'); S.flags[id + 'see'] = 1;
      if (id === 'cd1') return talk(['莉亞', '核心從裡面燒斷了。……有人把一小片星紋石塞進了迴路，位置準得嚇人。'], ['', '（燒黑的外殼上，用針尖刻著一行小字：「一號。比預期簡單。晚餐的湯太鹹。」）'], ['萊恩:smile', '……她有寫日誌的習慣。'], ['賽拉斯', '她是被抓來的，還是來視察的？']);
      return talk(['', '（燒黑的外殼上刻著：「二號。手有點痛。如果你看到這個，代表你選了比較遠的那條路。笨蛋。」）'], ['萊恩', '……'], ['莉亞', '你在笑。'], ['萊恩:smile', '沒有。是風太大了。']); }
    if (F(id)) return say('', '導管的光已經熄滅了。'); if (await ask('', '魔力導管發出刺耳的嗡鳴，紫色的光往塔頂奔流。', ['破壞導管', '離開']) !== 0) return;
    f.cine = true; const n = conds(); if (!n) { await talk(['莉亞', '直接砸會爆炸。我先凍住迴路，蘇菲亞護住大家，剩下的——'], ['蓋倫', '剩下的老夫懂。敲下去。']); f.emote('✦', null, '#4a90e0'); AU.sfx('冰'); await wait(700); AU.sfx('hit'); } else { await talk(['萊恩', '這座讓我來。'], ['', '（破曉無紋沒有一絲猶豫，切開了三百年沒有人敢碰的鎖鏈紋路。）']); AU.sfx('slash'); }
    flashT = .4; f.quake = 1.2; await wait(300); AU.sfx('glass'); S.flags[id] = 1; toast(`破壞了魔力導管（${conds()}/2）`); await wait(700);
    if (conds() === 1) await talk(['', '（塔身深處，有什麼東西輕輕地、輕輕地，嘆了一口氣。）'], ['蘇菲亞', '它說……「不痛了」。那一邊，不痛了。'], ['萊恩', '還有一座。']); else await talk(['', '（四座導管全部熄滅。懸在空中的碎石晃了一晃。塔頂傳來一聲巨響。）'], ['賽拉斯', '上面的人發現了。'], ['萊恩', '那就不用再躲了。塔心的門應該開得了，走！']);
    f.cine = false; saveGame();
  },
  async boss() {
    const f = field, b = f.m.ents.find(e => e.id === 'boss5'); f.dir = 3; f.cine = f.pan = f.solo = true; b.hidden = true; f.x = 20 * T; f.y = 18 * T; f.trail = [];
    const al = actor('alice', 19, 9, 0), vi = actor('victor', 21, 11, 0), ga = actor('garren', 17, 19, 3), li = actor('liya', 22, 19, 3), si = actor('silas', 24, 18, 3), so = actor('sophia', 15, 18, 3); al.px = 20 * T; al.chain = 1; AU.play(null); f.focus = vi; await wait(1500);
    await talk(['維克多', '停下吧，孩子們。儀式一開始，就不能中斷。'], ['維克多', '索拉里斯的二王子。三百年來最完美的鑰匙，自己走了上來。'], ['萊恩', '放開她。']); vi.dir = 3; f.focus = al; await wait(900);
    await talk(['艾莉絲', '審判長大人，我說過了吧。'], ['艾莉絲:smile', '「他會來。會先皺眉頭，然後說一句很普通的話。」'], ['維克多', '……妳從一開始，就在等這一刻？']); f.focus = null; f.emote('！', null, '#d8a030'); await wait(700);
    AU.sfx('slash'); await walkTo(f_as(f), 20, 13, 220); vi.px += 34; flashT = .3; AU.sfx('slash'); f.quake = .8; await wait(180); AU.sfx('glass'); al.chain = 0; await wait(900);
    await talk(['', '（一劍。束縛祭壇的鎖鏈應聲而斷，碎成了滿天的光。）']); await walkTo(al, 19, 12, 60); al.dir = 2; f.dir = 1; await wait(500);
    await talk(['', '（她接過萊恩拋來的細劍，活動了一下手腕，然後抬起左手。指間套著一枚乾枯的野花戒指。）'], ['艾莉絲:smile', '你比我預估的晚了半天。'], ['萊恩', '……雪太大了。'], ['艾莉絲', '藉口。是繞去看我壞掉的第二座導管了吧。'], ['萊恩:smile', F('cd2see') ? '妳刻的字太小，看了很久。' : '……還有第二座？'], ['', '（兩個人看著對方，同時笑了出來。）'], ['賽拉斯', '不好意思打擾一下，那邊那位拿權杖的還在。'], ['艾莉絲', '各位，初次見面。細節晚點再說，先記住一件事：'], ['艾莉絲', '他每受到一次重創，就會展開「審判領域」。那時候千萬別用魔法打他，會被整個吃掉。'], ['莉亞', '……這個人我喜歡。講重點。']);
    vi.dir = 0; f.focus = vi; await wait(700); if (F('vicDone')) await talk(['蘇菲亞', '克勞斯先生。霜河村，還有一個人記得您。'], ['維克多:shock', '……！'], ['維克多', '……不要用那個名字叫我。那個孩子，早就跟他們一起坐在爐子旁邊了。']);
    await talk(['維克多', '一顆星的命，換一百萬人的冬天。這道算式，你們之中有誰算得出更好的答案？'], ['萊恩', '沒有。所以我要去問它，而不是替它決定。'], ['維克多', '天真。……那就讓灰燼來審判吧。']);
    drop(al, vi, ga, li, si, so); f.focus = null; if (await battle(['victor'], { bg:'bg_altar5', noFlee:true, after:'camp', song:'judge', ally:{ id:'alice', name:'艾莉絲', atk:92, mag:96 } }) !== 'win') return; S.flags.boss5 = 1; b.gone = true; f.trail = [];
    f.x = 20 * T; f.y = 16 * T; f.dir = 3; const a2 = actor('alice', 18, 15, 3), v2 = actor('victor', 20, 11, 0); v2.px -= 8; f.cam(); await wait(900);
    await talk(['維克多', '……是嗎。連妳的劍，也學會了他那種多餘的溫柔。'], ['艾莉絲', '你沒有輸給劍。你輸給了，一個人算了四十年。'], ['', '（維克多看著自己的手，悲涼地笑了一聲。）'], ['維克多', '你們見過三百零七個人，坐在爐子邊等一個人回家嗎？我見過。'], ['維克多', '所以，我不會停。就算只剩下我自己能當柴。']);
    AU.sfx('ero'); f.quake = 1.6; flashT = .4; await wait(900); await talk(['艾莉絲:shock', '緊急開關……！他要讓祭壇墜落，貫穿整條地脈！'], ['維克多', '星核深淵，就在你父親的王座正下方。我會親手讓它重新燃燒。用我這條，早該凍死在那個冬天的命。']);
    AU.sfx('buff'); flashT = .5; f.quake = 1.2; drop(v2); await wait(1100); await talk(['', '（一道白光貫穿塔心，往南方的王城直墜而去。維克多的身影，消失在光裡。）'], ['蓋倫', '王城底下……城裡還有幾十萬人！'], ['艾莉絲', '塔也撐不了多久。先到祭壇來，我有準備後路。'], ['賽拉斯:smile', '當然有。我已經不驚訝了。']);
    drop(a2); f.solo = f.cine = f.pan = false; f.m.ents.push({ id:'alice5', kind:'actor', who:'alice', px:21 * T + 8, py:8 * T + 14, x:21, y:8, dir:0, t:0 }); S.flags.boss5 = 1; toast('走向祭壇，離開逆星高塔'); AU.play('apex'); saveGame();
  },
  async ending() {
    if (await ask('', '祭壇後方，藏著一座小小的滑翔艇。（離開後將結束第 5 章）', ['離開高塔', '先等等']) !== 0) return; const f = field; f.cine = f.pan = f.solo = true; f.m.ents = f.m.ents.filter(e => e.id !== 'alice5'); f.x = 20 * T; f.y = 9 * T + 10; f.dir = 0; f.trail = [];
    const al = actor('alice', 21, 9, 1), ga = actor('garren', 17, 11, 2), li = actor('liya', 22, 11, 3), si = actor('silas', 24, 10, 1), so = actor('sophia', 18, 12, 3); f.quake = 1; AU.sfx('block'); await wait(900);
    await talk(['艾莉絲', '矮人的帆布，瑪爾塔的繩子，莉亞小姐，待會需要妳的風。'], ['莉亞', '妳連我會出現都算進去了？'], ['艾莉絲:smile', '灰燼村的冰之女巫，脾氣很差，心腸很好。我讀過妳被聖堂退回的每一份報告。'], ['莉亞:shock', '……那些，妳全部看完了？'], ['艾莉絲', '每一份都寫得很對。對不起，花了這麼久才讓別人也看見。']); await wait(400);
    await talk(['萊恩', '艾莉絲。……妳都知道。無紋的事、父王的事。'], ['艾莉絲', '嗯。'], ['萊恩', '為什麼不直接告訴我？'], ['艾莉絲', '因為告訴你的話，你就會為了我去做。'], ['艾莉絲', '我想知道的是，如果沒有人要求你，你自己會怎麼選。']); f.emote('…', null, '#4a5a8a'); await wait(1100);
    await talk(['萊恩', '……我選好了。去解開它的鎖鏈，然後想辦法一起過冬。'], ['艾莉絲:smile', '真巧。我的行李也是照著這個答案收的。'], ['蓋倫', '（用力擤鼻涕）……雪，跑進老夫眼睛裡了。'], ['賽拉斯', '塔要塌了！感動等上船再說！']); f.quake = 2; AU.sfx('howl'); flashT = .4; await wait(1200);
    S.flags.clear5 = 1; drop(al, ga, li, si, so); f.solo = f.cine = f.pan = false; f.quake = 0; saveGame(); await fade(1, 1.2); AU.play('title'); const t = Math.floor(S.time / 60), B = k => bondLvOf(S.bond[k]), all = ['garren', 'liya', 'silas', 'sophia'].every(k => B(k) >= 5);
    await slides(['逆星高塔在他們身後墜入深谷。\n這一次，碎石是往下掉的。', '第 5 章　逆行的星辰之塔\n\n— 完 —', `隊伍等級　Lv.${S.party[0].lv}　　遊玩時間　${t} 分鐘\n羈絆　蓋倫 Lv.${B('garren')}・莉亞 Lv.${B('liya')}・賽拉斯 Lv.${B('silas')}・蘇菲亞 Lv.${B('sophia')}\n委託　${['prisDone', 'starDone', 'vicDone', 'pupDone'].filter(F).length}/4${F('steamcore') ? '　　持有：無魔力蒸汽核心圖紙' : ''}\n\n${all && F('steamcore') ? '所有的羈絆與那張圖紙，也許能換來不一樣的結局。\n\n' : ''}次回：終章　黎明之前的審判`]); await CH6.begin();
  }
};
// 讓主角也能用 walkTo：把座標轉接到 Field
const f_as = f => ({ get px() { return f.x; }, set px(v) { f.x = v; }, get py() { return f.y; }, set py(v) { f.y = v; }, set dir(v) { f.dir = v; }, set walk(v) {} });
const CAMP5 = [
  { b:['garren', 'liya'], l:[['蓋倫', '丫頭，妳真的不恨那個隊長了？'], ['莉亞', '恨啊。只是恨一個跪在雪裡的人，手會很冷。'], ['蓋倫:smile', '哈……妳比老夫年輕時聰明多了。'], ['莉亞', '這句話請你說大聲一點，賽拉斯沒聽到。']] },
  { b:['silas', 'sophia'], l:[['賽拉斯', '修女小姐，要是重力反過來的時候我掉到天上去，妳會來撿我嗎？'], ['蘇菲亞', '會的。我會帶很長的繩子。'], ['賽拉斯:smile', '……妳認真想過了啊。'], ['蘇菲亞:smile', '繩子已經在行李裡了。']] },
  { b:['garren', 'silas'], l:[['賽拉斯', '大叔，你走浮石橋的時候，眼睛是閉著的吧。'], ['蓋倫', '老夫那是在用心眼看路。'], ['賽拉斯', '你踩到我三次。'], ['蓋倫', '……心眼也會老花。']], need:'gravSeen' },
  { b:['liya', 'sophia'], l:[['蘇菲亞', '莉亞小姐，艾莉絲小姐是怎麼樣的人呢？'], ['莉亞', '把敵人的要塞當自己家的廚房，還嫌湯太鹹的人。'], ['蘇菲亞:smile', '聽起來，和您會很合得來。'], ['莉亞', '……哼。先說好，我可沒有在期待。']], need:'cd1see' },
  { b:['garren', 'liya', 'silas', 'sophia'], l:[['萊恩', '明天，就到塔頂了。'], ['賽拉斯', '緊張嗎？要見未婚妻了。'], ['萊恩', '……我在想第一句話要說什麼。想了三個月，還是只想得到「放開她」。'], ['莉亞', '夠了啦，很帥了。'], ['蓋倫:smile', '老夫當年求婚時只說了「湯很好喝」。照樣成了。']], need:'gravSeen' }
];
const quests5 = Q => {
  if (F('qPris') || Prisoners()) Q.push(['三張押送單', F('prisDone') ? '三個人都平安離開了。' : Prisoners() === 3 ? '回補給營告訴逃兵隊長。' : `救出要塞東翼牢房的囚犯（${Prisoners()}/3）。`, F('prisDone')]);
  if (F('qStar5')) Q.push(['懸賞：墜星巨像', F('starDone') ? '已領取賞金。' : F('elite5') ? '回補給營找瑪爾塔領賞金。' : '打倒逆星高塔中央平台的巨像。弱點：雷、打、風。', F('starDone')]);
  if (F('qDiary') || diaries()) Q.push(['撕碎的日記', F('vicDone') ? '老修士替霜河村多點了一盞燈。' : diaries() === 3 ? '把日記交給補給營的老修士。' : `尋找維克多的日記（${diaries()}/3）。瞭望台、要塞書庫、高塔各一份。`, F('vicDone')]);
  if (F('qPup') || F('pup5')) Q.push(['小麥回家', F('pupDone') ? '小麥回到了主人身邊。' : F('pup5') ? '把小狗帶回補給營。' : '白色小狗跑進了逆星高塔，躲在看不見的地方。', F('pupDone')]);
};
// ----- 野外物件與天氣 -----
function drawEnt5(g, e, X, Y, cx, cy, t) {
  if (e.kind === 'illu') return drawEnt3(g, e, X, Y, cx, cy, t); if (e.kind === 'plate' || e.kind === 'stone') return drawEnt4(g, e, X, Y, cx, cy, t); const cX = X + ((e.w || 1) - 1) * 8;
  if (e.kind === 'gbr') { const on = e.g === (F('grav') ? 1 : 0), im = MISC.rock5, k = e.k = (e.k ?? (on ? 1 : 0)) + ((on ? 1 : 0) - (e.k ?? (on ? 1 : 0))) * .12; for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) { const n = i * 5 + j * 3 + e.x, dy = (1 - k) * (F('grav') ? -1 : 1) * (34 + n * 17 % 60), dx = (1 - k) * ((n * 13 % 30) - 15), bob = Math.sin(t * 1.6 + n * 1.7) * 1.3; g.globalAlpha = .28 + k * .72; if (k > .6) { g.fillStyle = `rgba(150,190,255,${.16 * k})`; g.fillRect(e.x * T + i * T - cx, e.y * T + j * T - cy + 2, 16, 13); } spr(im, Math.round(e.x * T + i * T + 8 - cx + dx), Math.round(e.y * T + j * T + 14 - cy + dy + bob), { flip:n % 2 }); } g.globalAlpha = 1; return; }
  if (e.kind === 'crack') { for (let i = 0; i < Math.max(1, e.w / 2); i++) spr(MISC.crack5, e.x * T - cx + (e.w === 1 ? 8 : i * 32 + 16), (e.y + e.h) * T - cy); return; }
  if (e.kind === 'door') return e.id === 'dr1' ? null : spr(e.stone ? MISC.door5 : MISC.door4, cX, Y + 2);
  if (e.kind === 'flow') { const L = e.x * T - cx, U = e.y * T - cy, w = e.w * T, h = e.h * T; if (drawFlow(g, e.cold ? 'fx_starc' : 'fx_star', L, U, w, h, e.cold ? 0 : t * 24)) return; g.fillStyle = e.cold ? '#8a7ad8' : '#4a2a90'; g.fillRect(L, U, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = e.cold ? ['#c8c0ff', '#6a5ab8', '#eef0ff'][i % 3] : ['#a070ff', '#3a1c70', '#e8d0ff'][i % 3]; const x = (i * 23 + (e.cold ? 0 : t * (18 + i % 3 * 9))) % (w - 7), y = i * 9 % (h - 2); g.fillRect(L + (x | 0), U + y, 7, 2); } return; }
  if (!e.img) return; const im = { cell5:F(e.id) ? 'cell5Open' : 'cell5', seal5:F('sealGot') ? 'seal5Off' : 'seal5', conduit:F(e.id) || e.id === 'cd1' || e.id === 'cd2' ? 'conduitOff' : 'conduit', gsw:F('grav') ? 'gswOn' : 'gsw', vent5:F(e.id) ? 'vent5Ice' : 'vent5' }[e.img] || e.img, fl = e.img === 'gsw' ? Math.sin(t * 2 + e.x) * 2 : 0; spr(MISC[im], cX, Y + 2 + fl);
  if (e.img === 'gsw') { for (let i = 0; i < 5; i++) { const p = (t * .5 + i / 5) % 1, q = F('grav') ? p : 1 - p; g.fillStyle = F('grav') ? `rgba(255,140,170,${1 - p})` : `rgba(150,215,255,${1 - p})`; g.fillRect(cX - 10 + i * 5, Y - q * 34, 2, 2); } }
  if (im === 'conduit') { g.fillStyle = `rgba(190,130,255,${.22 + Math.sin(t * 8) * .12})`; g.fillRect(cX - 7, Y - 40, 14, 32); for (let i = 0; i < 6; i++) { const p = (t * .9 + i / 6) % 1; g.fillStyle = `rgba(220,180,255,${1 - p})`; g.fillRect(cX - 8 + i * 3, Y - 34 - p * 50, 2, 4); } }
  if (im === 'conduitOff') for (let i = 0; i < 3; i++) { const p = (t * .4 + i / 3) % 1; g.fillStyle = `rgba(120,120,150,${.5 - p * .5})`; g.fillRect(cX - 5 + i * 5, Y - 40 - p * 18, 3, 3); }
  if (['diary', 'pup', 'seal5'].includes(e.img) && !F('sealGot' + (e.img === 'seal5' ? '' : '_')) && Math.sin(t * 3 + e.x) > .3) { g.fillStyle = '#fff6c8'; g.fillRect(X + 5, Y - 15, 1, 5); g.fillRect(X + 3, Y - 13, 5, 1); }
}
const LTN5 = t => { const p = t % 7.3; return p < .09 || p > .16 && p < .24 ? 1 : p < .5 ? .25 : 0; };
const voidAt = (m, x, y) => { const X = x / T | 0, Y = y / T | 0; for (let j = 0; j < 4; j++) if (Y - j >= 0 && m.terr[(Y - j) * m.w + X] !== 2) return false; return true; };
// 深淵：遠方星光與飄浮碎石。重力正常時落下，反轉時上升
function weather5(g, m, t, cx, cy) {
  if (m.theme !== 'spire') return; const up = m.grav ? F('grav') : 1, z = LTN5(t);
  for (let i = 0; i < 90; i++) { const X = (i * 137 % (m.w * T)) - cx, Y = (i * 211 % (m.h * T)) - cy; if (X < 0 || Y < 0 || X > VW || Y > VH) continue; if (!voidAt(m, X + cx, Y + cy)) continue; g.fillStyle = `rgba(190,205,255,${.3 + Math.sin(t * 2 + i) * .22 + z * .4})`; g.fillRect(X, Y, i % 7 ? 1 : 2, i % 7 ? 1 : 2); }
  for (let i = 0; i < 34; i++) { const v = 7 + i % 5 * 5, wx = (i * 173 + Math.sin(t * .3 + i) * 10) % (m.w * T), wy = (((i * 97 + (up ? -1 : 1) * t * v) % (m.h * T)) + m.h * T) % (m.h * T), X = wx - cx, Y = wy - cy; if (X < -10 || Y < -10 || X > VW + 10 || Y > VH + 10) continue; if (!voidAt(m, wx, wy)) continue; const s = 2 + i % 4; g.fillStyle = '#1c2244'; g.fillRect(X | 0, (Y | 0) + 1, s + 1, s); g.fillStyle = i % 5 ? '#4a5688' : '#8a5a9c'; g.fillRect(X | 0, Y | 0, s, s); g.fillStyle = '#8c9ccc'; g.fillRect(X | 0, Y | 0, s, 1); }
}
function weather5top(g, m, t, cx, cy) {
  if (m.wx === 'blizzard') { snow(t * 1.5, cx, cy, 130); g.fillStyle = 'rgba(225,235,255,.35)'; for (let i = 0; i < 22; i++) { const x = ((i * 89 - t * (190 + i % 4 * 40) - cx) % 540 + 540) % 540 - 20, y = ((i * 47 + t * 40 - cy) % 290 + 290) % 290; g.fillRect(x | 0, y | 0, 12, 1); } }
  if (m.wx === 'reverse' || m.wx === 'storm5') { const up = m.wx === 'storm5' || F('grav'); for (let i = 0; i < 40; i++) { const p = (t * (.09 + i % 4 * .03) + i * .173) % 1, x = ((i * 89 + Math.sin(t + i) * 10 - cx) % 500 + 500) % 500, y = ((i * 53 + (up ? -1 : 1) * p * 140 - cy) % 290 + 290) % 290; g.fillStyle = i % 3 ? `rgba(170,190,255,${Math.sin(p * 3.14) * .7})` : `rgba(255,130,160,${Math.sin(p * 3.14) * .7})`; g.fillRect(x, y, 1 + i % 2, 1 + i % 3); }
    const z = LTN5(t); if (z) { g.fillStyle = `rgba(200,210,255,${z * (m.wx === 'storm5' ? .24 : .13)})`; g.fillRect(0, 0, VW, VH); } }
}
function chain5(g, X, Y, t) { for (const [dx, dy] of [[-46, -40], [46, -40], [-50, 4], [50, 4]]) for (let i = 1; i < 12; i++) { const p = i / 12, x = X + dx * p, y = Y - 16 + dy * p + Math.sin(p * 3.14) * 5 + Math.sin(t * 3 + i) * .6; g.fillStyle = '#1c1a34'; g.fillRect(x - 2, y - 1, 5, 4); g.fillStyle = i % 2 ? '#aab4d8' : '#7a4a9c'; g.fillRect(x - 1, y, 3, 2); } }

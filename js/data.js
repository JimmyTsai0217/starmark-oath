'use strict';
// ===== 遊戲數值資料：想調整平衡，改這個檔案即可 =====
const ELEM = { 斬:'#d8dce8', 打:'#d9a05b', 刺:'#a9c7b0', 火:'#ff7a3c', 冰:'#7fd6ff', 雷:'#ffe05a', 風:'#8ee6a0', 光:'#fff3b0', 暗:'#a678e0' };
const PHYS = ['斬','打','刺'];

const HEROES = {
  ryan:   { name:'萊恩', role:'王子・劍士', row:0, atkElem:'斬',
            base:{ mhp:125, mmp:32, atk:19, mag:6,  def:10, mdf:8,  agi:14 },
            grow:{ mhp:14, mmp:3, atk:2.6, mag:.6, def:1.5, mdf:1.2, agi:1 },
            skills:[['slash2',1],['thrust',1],['rally',4],['starcut',6],['resonate',9],['oath',13],['sever',22],['daybreak','awake']] },
  garren: { name:'蓋倫', role:'老兵・護衛', row:0, atkElem:'打',
            base:{ mhp:165, mmp:26, atk:18, mag:10, def:15, mdf:8,  agi:8 },
            grow:{ mhp:19, mmp:2, atk:2.4, mag:1, def:2.2, mdf:1.2, agi:.6 },
            skills:[['taunt',1],['hammer',1],['fireshield',4],['quake',5],['bulwark',9],['crumble',13],['meteor',18],['sunshield',21]] },
  liya:   { name:'莉亞', role:'冰之女巫', row:1, cast:true, atkElem:'打',
            base:{ mhp:95, mmp:54, atk:9, mag:20, def:7, mdf:14, agi:12 },
            grow:{ mhp:9, mmp:6, atk:.8, mag:2.8, def:1, mdf:1.8, agi:.9 },
            skills:[['fire',1],['ice',1],['bolt',1],['storm',9],['glacier',13],['inferno',18],['skyfall',22]], double:true },
  silas:  { name:'賽拉斯', role:'影步盜賊', row:0, atkElem:'斬', crit:.22,
            base:{ mhp:108, mmp:36, atk:18, mag:10, def:8, mdf:9, agi:18 },
            grow:{ mhp:11, mmp:3.5, atk:2.5, mag:1, def:1.3, mdf:1.3, agi:1.2 },
            skills:[['insight',1],['steal',1],['knives',1],['gale',1],['shadow',8],['windstep',12],['eclipse',18],['zephyr',21]] },
  sophia: { name:'蘇菲亞', role:'見習修女', row:1, cast:true, atkElem:'光',
            base:{ mhp:98, mmp:52, atk:8, mag:19, def:8, mdf:15, agi:11 },
            grow:{ mhp:10, mmp:5.5, atk:.7, mag:2.5, def:1.1, mdf:1.9, agi:.9 },
            skills:[['mend',1],['prayer',1],['ray',1],['ward',1],['radiance',13],['rekindle',17],['dawnbell',21]] },
  alice:  { name:'艾莉絲', role:'銀月公主・魔劍士', row:0, atkElem:'刺', crit:.15,
            base:{ mhp:112, mmp:44, atk:16, mag:16, def:10, mdf:12, agi:16 },
            grow:{ mhp:12, mmp:4.4, atk:2.2, mag:2.2, def:1.4, mdf:1.5, agi:1.1 },
            skills:[['moonpierce',1],['galewaltz',1],['silverorder',1],['zephyrdance',1],['moonfall',28]] }
};
const START_LV = 3;
const expNeed = lv => Math.floor(22 * Math.pow(lv, 1.35));

// target: enemy 單體 / enemies 全體 / self / party
const SKILLS = {
  slash2:    { name:'連斬',     mp:8,  elem:'斬', pow:.72, hits:2, target:'enemy',   desc:'兩段斬擊，可削減 2 點護盾' },
  thrust:    { name:'破勢突刺', mp:9,  elem:'刺', pow:1.6, target:'enemy',  desc:'瞄準縫隙的強力刺擊' },
  rally:     { name:'王子的號令', mp:10, buff:'rally', target:'party', desc:'三回合內全隊攻擊提升 25%' },
  starcut:   { name:'無紋斬',   mp:16, elem:'斬', pow:.8, hits:3, target:'enemy',   desc:'三段連續斬擊' },
  taunt:     { name:'鐵壁挑釁', mp:6,  buff:'taunt', target:'self', desc:'兩回合內吸引敵人攻擊，受傷減少 35%' },
  hammer:    { name:'戰鎚重擊', mp:8,  elem:'打', pow:1.6, target:'enemy',  desc:'沉重的打擊' },
  fireshield:{ name:'烈焰盾擊', mp:10, elem:'火', pow:1.35, target:'enemy', phys:true, desc:'燃燒的盾牌猛撞，視為火屬性' },
  quake:     { name:'撼地',     mp:14, elem:'打', pow:.95, target:'enemies', desc:'打擊敵方全體' },
  fire:      { name:'火球術',   mp:8,  elem:'火', pow:1.45, target:'enemy', magic:true, desc:'火屬性單體魔法' },
  ice:       { name:'霜華',     mp:12, elem:'冰', pow:.95, target:'enemies', magic:true, desc:'冰屬性全體魔法' },
  bolt:      { name:'落雷',     mp:12, elem:'雷', pow:1.8, target:'enemy', magic:true, desc:'雷屬性高威力單體魔法' },
  resonate:  { name:'共鳴連劍', mp:18, elem:'斬', pow:.72, hits:4, target:'enemy', desc:'四段斬擊，護盾越厚越有效' },
  bulwark:   { name:'守護陣', mp:14, buff:'bulwark', target:'party', desc:'兩回合內全隊受到的傷害減少 30%' },
  storm:     { name:'雷暴', mp:20, elem:'雷', pow:1.15, target:'enemies', magic:true, desc:'雷屬性全體魔法' },
  insight:   { name:'弱點洞察', mp:5, buff:'insight', target:'self', desc:'揭露所有敵人的弱點，並預判機械的下一個裝甲模式' },
  steal:     { name:'竊取', mp:4, elem:'斬', pow:.8, target:'enemy', steal:true, desc:'攻擊並試著偷走道具，每個敵人限一次' },
  knives:    { name:'飛刀連射', mp:11, elem:'刺', pow:.52, hits:3, ranged:true, target:'enemy', desc:'三段遠程刺擊' },
  gale:      { name:'疾風刃', mp:10, elem:'風', pow:1.5, ranged:true, target:'enemy', desc:'以風壓斬出的遠程攻擊' },
  shadow:    { name:'影襲', mp:15, elem:'暗', pow:2.1, target:'enemy', desc:'從影子裡刺出的一擊' },
  oath:      { name:'誓約一閃', mp:22, elem:'斬', pow:2.7, target:'enemy', desc:'灌注全部意志的一劍' },
  crumble:   { name:'崩山擊', mp:18, elem:'打', pow:2.4, target:'enemy', desc:'足以擊碎城門的重擊' },
  glacier:   { name:'冰河墜', mp:20, elem:'冰', pow:2.4, target:'enemy', magic:true, desc:'冰屬性高威力單體魔法' },
  windstep:  { name:'風影亂舞', mp:18, elem:'風', pow:1.05, ranged:true, target:'enemies', desc:'風屬性攻擊敵方全體' },
  mend:      { name:'癒光', mp:7, heal:3.1, target:'ally', desc:'大幅回復一名夥伴的 HP' },
  prayer:    { name:'星火祈禱', mp:16, heal:1.5, cure:true, target:'party', desc:'回復全隊 HP，並清除所有紋蝕' },
  ray:       { name:'聖輝', mp:9, elem:'光', pow:1.55, magic:true, target:'enemy', desc:'光屬性單體魔法' },
  ward:      { name:'提燈庇護', mp:12, buff:'ward', target:'party', desc:'三回合內全隊不會累積紋蝕' },
  daybreak:  { name:'破曉・無紋', mp:26, elem:'光', pow:.95, hits:4, phys:true, target:'enemy', desc:'重鑄後的佩劍綻放晨光。四段光屬性斬擊' },
  meteor:    { name:'隕鐵墜', mp:22, elem:'打', pow:1.45, target:'enemies', desc:'以戰鎚砸落巨岩，打擊敵方全體' },
  inferno:   { name:'炎獄', mp:22, elem:'火', pow:1.3, magic:true, target:'enemies', desc:'火屬性攻擊敵方全體' },
  eclipse:   { name:'蝕月連斬', mp:22, elem:'暗', pow:.95, hits:3, target:'enemy', desc:'三段暗屬性斬擊' },
  rekindle:  { name:'餘燼復燃', mp:30, heal:1.2, revive:.35, target:'party', desc:'喚醒倒下的夥伴，並少量回復全隊 HP' },
  sever:     { name:'斷鎖一劍', mp:28, elem:'斬', pow:1.15, hits:3, target:'enemy', desc:'為了斬斷鎖鏈而練的劍。三段重斬' },
  sunshield: { name:'烈陽盾擊', mp:20, elem:'火', pow:2.9, phys:true, target:'enemy', desc:'把盾牌燒到發白再撞上去。物理攻擊，視為火屬性' },
  skyfall:   { name:'天雷', mp:24, elem:'雷', pow:3.1, magic:true, target:'enemy', desc:'雷屬性最強的單體魔法' },
  zephyr:    { name:'裂空刃', mp:20, elem:'風', pow:1.5, hits:2, ranged:true, target:'enemy', desc:'兩段遠程風刃' },
  dawnbell:  { name:'黎明鐘聲', mp:28, heal:2.4, cure:true, target:'party', desc:'大幅回復全隊 HP，並清除所有紋蝕' },
  moonpierce:{ name:'月華刺', mp:12, elem:'光', pow:1.05, hits:2, phys:true, target:'enemy', desc:'兩段光屬性突刺，可削減 2 點護盾' },
  galewaltz: { name:'和風圓舞', mp:16, heal:1.45, target:'party', desc:'以舞步捲起和風，回復全隊 HP' },
  silverorder:{ name:'銀月號令', mp:20, buff:'order', target:'party', desc:'兩回合內全隊攻擊提升 25%，受到的傷害減少 30%' },
  zephyrdance:{ name:'星風亂舞', mp:18, elem:'風', pow:1.25, magic:true, target:'enemies', desc:'風屬性全體魔法' },
  moonfall:  { name:'銀月墜光', mp:26, elem:'光', pow:3.3, magic:true, target:'enemy', desc:'光屬性最強的單體魔法' },
  radiance:  { name:'晨曦之環', mp:18, elem:'光', pow:1.1, magic:true, target:'enemies', desc:'光屬性全體魔法' }
};

const ENEMIES = {
  knight: { name:'聖堂騎士', img:'knight', hp:112, atk:23, mag:6, def:12, mdf:5, agi:9,  shield:2, weak:['打','刺','雷'], exp:26, gold:35,
            acts:[{n:'劈砍',p:1,w:3},{n:'盾擊',p:1.3,w:1}] },
  wolf:   { name:'霜牙狼',   img:'wolf',   hp:100, atk:26, mag:6, def:7,  mdf:6, agi:16, shield:2, weak:['火','打'], exp:20, gold:18,
            acts:[{n:'撕咬',p:1,w:3},{n:'連續啃咬',p:.65,h:2,w:1}] },
  golem:  { name:'霜晶魔',   img:'golem',  hp:115, atk:19, mag:25,def:16, mdf:7, agi:6,  shield:3, weak:['打','雷','火'], exp:26, gold:26,
            acts:[{n:'冰晶彈',p:1,m:1,e:'冰',w:3},{n:'星塵侵蝕',p:.7,m:1,ero:1,w:1}] },
  treant: { name:'枯藤妖',   img:'treant', hp:150, atk:25, mag:10,def:9,  mdf:8, agi:7,  shield:3, weak:['火','斬'], exp:30, gold:30,
            acts:[{n:'藤鞭',p:1,w:3},{n:'荊棘橫掃',p:.62,all:1,w:1}] },
  boss:   { name:'紋蝕魔狼 格雷姆', img:'boss', hp:1130, atk:34, mag:20, def:13, mdf:10, agi:15, shield:6, weak:['火','打'], exp:200, gold:300, boss:true, call:'crystal', drain:true, erode:true, phase:{ big:'結晶狂暴', text:'格雷姆進入「結晶狂暴」！攻擊會附帶紋蝕！', tip:'打碎星塵結晶，否則牠每回合都會回復！' },
            acts:[{n:'裂爪',p:1.05,w:3},{n:'撲殺',p:1.4,w:1},{n:'嚎叫衝擊',p:.62,all:1,w:1.5}], charge:{ every:4, n:'星塵咆哮', p:1.3, all:1, m:0 } },
  colossus:{ name:'霜晶巨像', img:'colossus', hp:780, atk:29, mag:32, def:19, mdf:9, agi:7, shield:6, weak:['打','雷'], exp:110, gold:120, big:true,
            acts:[{n:'冰晶連彈',p:.72,m:1,e:'冰',h:2,w:3},{n:'霜震',p:.7,m:1,e:'冰',all:1,w:1.5},{n:'星塵侵蝕',p:.8,m:1,e:'暗',ero:1,w:1}] },
  // ----- 第 2 章 -----
  rat:    { name:'鏽甲鼠人', img:'rat', hp:150, atk:35, mag:8, def:11, mdf:9, agi:19, shield:2, weak:['火','刺','風'], exp:66, gold:26, steal:'potion',
            acts:[{n:'鏽牙',p:1,w:3},{n:'亂竄撕咬',p:.6,h:2,w:1.5}] },
  slime:  { name:'廢液史萊姆', img:'slime', hp:185, atk:28, mag:32, def:26, mdf:7, agi:6, shield:3, weak:['冰','雷','風'], exp:74, gold:28, steal:'ether',
            acts:[{n:'酸液噴吐',p:.95,m:1,e:'暗',w:3},{n:'星塵廢液',p:.7,m:1,e:'暗',ero:1,w:1.3}] },
  thug:   { name:'走私打手', img:'thug', hp:215, atk:38, mag:6, def:14, mdf:8, agi:11, shield:3, weak:['斬','冰','暗'], exp:80, gold:44, steal:'potion',
            acts:[{n:'鐵鉤橫掃',p:.62,all:1,w:1},{n:'重棍',p:1.1,w:3}] },
  drone:  { name:'魔導哨兵', img:'drone', hp:165, atk:26, mag:35, def:20, mdf:12, agi:15, shield:3, weak:['雷','打'], exp:78, gold:34, steal:'ether',
            acts:[{n:'灼熱光束',p:1,m:1,e:'火',w:3},{n:'警戒齊射',p:.58,m:1,e:'火',all:1,w:1}] },
  knight2:{ name:'聖堂精銳', img:'knight2', hp:230, atk:38, mag:10, def:18, mdf:9, agi:12, shield:3, weak:['打','刺','暗'], exp:90, gold:48, steal:'herb',
            acts:[{n:'破甲斬',p:1.05,w:3},{n:'盾擊',p:1.35,w:1}] },
  sludge: { name:'廢液巨獸', img:'sludge', hp:1500, atk:36, mag:39, def:30, mdf:12, agi:9, shield:7, weak:['冰','雷'], exp:300, gold:200, big:true, steal:'ration',
            acts:[{n:'吞噬',p:1.35,w:2},{n:'酸雨',p:.62,m:1,e:'暗',all:1,w:1.5},{n:'星塵廢液',p:.9,m:1,e:'暗',ero:1,w:1.5}], charge:{ every:4, n:'溶解洪流', p:1.15, m:1, e:'暗', all:1 } },
  ix:     { name:'看守者 IX 型', img:'ix', hp:3000, atk:46, mag:43, def:16, mdf:12, agi:13, shield:6, weak:['雷','打'], exp:600, gold:600, boss:true, modes:true, steal:'ether', call:'drone',
            phase:{ big:'緊急協定', text:'看守者啟動緊急協定，呼叫魔導哨兵支援！' },
            acts:[{n:'鋼爪重擊',p:1.15,w:3},{n:'飛彈齊射',p:.62,all:1,w:1.5},{n:'解析光束',p:1.05,m:1,e:'雷',w:1.5}], charge:{ every:4, n:'主砲・殲滅', p:1.15, m:1, e:'火', all:1 } },
  // ----- 第 3 章 -----
  toad:   { name:'瘴氣蟾蜍', img:'toad', hp:449, atk:71, mag:62, def:24, mdf:15, agi:9, shield:3, weak:['刺','冰','雷'], exp:87, gold:44, steal:'potion',
            acts:[{n:'泥沼重壓',p:1.1,w:3},{n:'瘴氣吐息',p:.6,m:1,e:'暗',all:1,w:1.2}] },
  wisp:   { name:'迷魂燈', img:'wisp', hp:340, atk:48, mag:72, def:36, mdf:20, agi:18, shield:3, weak:['風','冰','光'], exp:84, gold:40, steal:'ether',
            acts:[{n:'幽藍鬼火',p:1,m:1,e:'火',w:3},{n:'勾魂低語',p:.75,m:1,e:'暗',ero:1,w:1.3}] },
  doctor: { name:'鳥嘴醫師', img:'doctor', hp:435, atk:67, mag:67, def:23, mdf:19, agi:14, shield:3, weak:['斬','火','光'], exp:96, gold:62, steal:'herb',
            acts:[{n:'手術刀',p:1.05,w:2},{n:'試驗藥劑',p:.85,m:1,e:'暗',ero:1,w:1.6},{n:'毒霧瓶',p:.6,m:1,e:'暗',all:1,w:1}] },
  vessel: { name:'星紋容器', img:'vessel', hp:517, atk:74, mag:65, def:38, mdf:14, agi:7, shield:4, weak:['打','雷','光'], exp:104, gold:50, steal:'ether',
            acts:[{n:'鐵臂碾壓',p:1.15,w:3},{n:'魔力洩漏',p:.65,m:1,e:'雷',all:1,w:1.2}] },
  zealot: { name:'狂熱祈禱者', img:'zealot', hp:544, atk:51, mag:64, def:20, mdf:26, agi:13, shield:3, weak:['暗','打','風'], exp:75, gold:40, steal:'ether',
            acts:[{n:'狂熱祈禱',heal:.045,w:2.2},{n:'懺悔之焰',p:.9,m:1,e:'火',w:2}] },
  marshking:{ name:'沼王', img:'marshking', hp:4080, atk:78, mag:71, def:33, mdf:20, agi:10, shield:8, weak:['刺','冰','雷'], exp:377, gold:300, big:true, steal:'ration',
            acts:[{n:'泥沼重壓',p:1.3,w:2.5},{n:'瘴氣吐息',p:.68,m:1,e:'暗',all:1,w:1.5},{n:'腐沼唾液',p:.95,m:1,e:'暗',ero:1,w:1.3}], charge:{ every:4, n:'沼澤吞沒', p:1.2, all:1 } },
  marg:   { name:'審判官 瑪格麗特', img:'marg', hp:5600, atk:77, mag:74, def:27, mdf:26, agi:15, shield:7, weak:['風','暗','斬'], exp:696, gold:900, boss:true, steal:'ether', call:'zealot', aegis:'zealot',
            phase:{ at:.4, big:'蒼白審判', text:'「汝等皆為祭品！」新的祈禱者聚集到瑪格麗特身邊！', tip:'「蒼白審判」會讓全隊累積 2 層紋蝕。用提燈庇護、星火祈禱或淨化草應對！' },
            acts:[{n:'鐵香爐',p:1.15,w:3},{n:'聖焰',p:1.05,m:1,e:'光',w:2},{n:'懺悔鎖鏈',p:.64,all:1,w:1.5}], charge:{ every:4, late:1, n:'蒼白審判', p:.8, m:1, e:'光', all:1, ero:2 } },
  // ----- 第 4 章 -----
  beetle: { name:'岩甲蟲', img:'beetle', hp:600, atk:90, mag:50, def:58, mdf:18, agi:10, shield:4, weak:['打','冰','風'], exp:138, gold:62, steal:'hipotion',
            acts:[{n:'巨顎',p:1.05,w:3},{n:'滾石衝撞',p:.6,all:1,w:1.2}] },
  ghost:  { name:'亡靈礦工', img:'ghost', hp:560, atk:86, mag:78, def:30, mdf:28, agi:15, shield:3, weak:['光','火','斬'], exp:134, gold:70, steal:'herb',
            acts:[{n:'鏽鎬',p:1.05,w:3},{n:'坍方的悲鳴',p:.72,m:1,e:'暗',ero:1,w:1.5}] },
  imp:    { name:'熔岩小鬼', img:'imp', hp:520, atk:72, mag:82, def:32, mdf:30, agi:19, shield:3, weak:['冰','刺','風'], exp:140, gold:58, steal:'ether',
            acts:[{n:'熔岩彈',p:1,m:1,e:'火',w:3},{n:'火星四濺',p:.58,m:1,e:'火',all:1,w:1.4}] },
  spider: { name:'蒸汽蜘蛛', img:'spider', hp:680, atk:87, mag:75, def:44, mdf:22, agi:16, shield:4, weak:['雷','打','冰'], exp:150, gold:74, steal:'hipotion',
            acts:[{n:'鋼足連刺',p:.6,h:2,w:3},{n:'高壓蒸汽',p:.6,m:1,e:'火',all:1,w:1.4}] },
  sentry: { name:'青銅衛士', img:'sentry', hp:760, atk:92, mag:72, def:54, mdf:20, agi:11, shield:4, weak:['雷','暗','打'], exp:158, gold:84, steal:'ether',
            acts:[{n:'長戟橫掃',p:.62,all:1,w:1.3},{n:'青銅突刺',p:1.15,w:3}] },
  worm:   { name:'吞脈熔蟲', img:'worm', hp:6100, atk:106, mag:102, def:46, mdf:28, agi:12, shield:8, weak:['冰','刺','風'], exp:620, gold:400, big:true, steal:'ration',
            acts:[{n:'吞噬',p:1.35,w:2.5},{n:'熔岩噴吐',p:.68,m:1,e:'火',all:1,w:1.6},{n:'星塵毒液',p:.95,m:1,e:'暗',ero:1,w:1.3}], charge:{ every:4, n:'地脈噴發', p:1.15, m:1, e:'火', all:1 } },
  // 奧羅克斯：本體、左鐵鎚、右熔爐可分別鎖定；部位被摧毀後不會再生
  aurox:  { name:'熔爐守護者 奧羅克斯', img:'aurox', hp:6600, atk:100, mag:94, def:48, mdf:30, agi:12, shield:8, weak:['冰','雷'], exp:1100, gold:1200, boss:true, steal:'ether',
            phase:{ big:'爐心暴露', text:'奧羅克斯的胸甲熔化剝落，爐心暴露在外！攻擊力提升，防禦大幅下降！', rage:1.18, soft:.6 },
            acts:[{n:'青銅巨拳',p:1.15,w:3},{n:'符文石化光',p:.9,m:1,e:'暗',ero:1,w:1.5}], charge:{ every:4, n:'巨人踐踏', p:1.15, all:1 } },
  aurox_l:{ name:'左鐵鎚', img:'hammerarm', hp:1700, atk:94, mag:40, def:52, mdf:26, agi:9, shield:4, weak:['雷','冰','打'], exp:90, gold:0, part:'鐵鎚碎裂！震盪波被封印了！',
            acts:[{n:'震盪波',p:.66,all:1,w:2.5},{n:'落鎚',p:1.2,w:1}] },
  aurox_r:{ name:'右熔爐', img:'furnacearm', hp:1500, atk:60, mag:92, def:44, mdf:24, agi:14, shield:4, weak:['冰','雷','刺'], exp:90, gold:0, part:'熔爐熄滅！不再受到過熱灼燒！', burn:.045,
            acts:[{n:'熔岩噴射',p:1.05,m:1,e:'火',w:3}] },
  // ----- 第 5 章 -----
  warden: { name:'要塞衛士', img:'warden', hp:1020, atk:118, mag:60, def:68, mdf:28, agi:13, shield:4, weak:['打','雷','暗'], exp:176, gold:108, steal:'hipotion',
            acts:[{n:'長戟突刺',p:1.1,w:3},{n:'橫掃千軍',p:.62,all:1,w:1.4}] },
  judge:  { name:'審判修士', img:'judge', hp:820, atk:80, mag:112, def:42, mdf:44, agi:17, shield:4, weak:['斬','暗','風'], exp:172, gold:112, steal:'megaether',
            acts:[{n:'鎖鏈咒縛',p:.9,m:1,e:'暗',ero:1,w:1.5},{n:'審判之雷',p:1,m:1,e:'雷',w:2.4},{n:'贖罪聖歌',heal:.12,w:1}] },
  gargoyle:{ name:'逆星石像鬼', img:'gargoyle', hp:940, atk:114, mag:88, def:80, mdf:30, agi:20, shield:4, weak:['打','冰','光'], exp:182, gold:96, steal:'hipotion',
            acts:[{n:'俯衝利爪',p:.62,h:2,w:3},{n:'反重力尖嘯',p:.62,m:1,e:'風',all:1,w:1.4}] },
  armor:  { name:'空甲劍魂', img:'armor', hp:1080, atk:122, mag:84, def:74, mdf:26, agi:11, shield:5, weak:['雷','光','打'], exp:190, gold:118, steal:'phoenix',
            acts:[{n:'無主之劍',p:1.2,w:3},{n:'怨念迴旋',p:.66,all:1,w:1.3}] },
  colossus5:{ name:'墜星巨像', img:'colossus5', hp:11500, atk:142, mag:134, def:78, mdf:42, agi:12, shield:9, weak:['雷','打','風'], exp:820, gold:700, big:true, steal:'megaether',
            acts:[{n:'星岩重拳',p:1.3,w:2.5},{n:'碎星雨',p:.66,m:1,e:'光',all:1,w:1.6},{n:'星塵侵蝕',p:.95,m:1,e:'暗',ero:1,w:1.3}], charge:{ every:4, n:'逆重力墜落', p:1.15, all:1 } },
  // 維克多：每損失 25% HP 展開「審判領域」；mirror 會用最近承受過的屬性反擊
  victor: { name:'大審判長 維克多', img:'victor', hp:16500, atk:166, mag:164, def:70, mdf:50, agi:17, shield:9, weak:['斬','火','光'], exp:1800, gold:2000, boss:true, steal:'phoenix', domain:true,
            phase:{ at:.38, big:'雙頭星紋', text:'權杖的兩端同時亮起。維克多的攻擊變得更加猛烈！', rage:1.12, soft:1 },
            acts:[{n:'權杖重擊',p:1.15,w:2.6},{n:'全系反照',p:1.05,m:1,mirror:1,w:2.2},{n:'灰燼裁決',p:.66,m:1,e:'暗',all:1,w:1.5},{n:'罪之烙印',p:.8,m:1,e:'暗',ero:1,w:1.2}], charge:{ every:5, n:'逆星隕落', p:1.12, m:1, e:'暗', all:1 } },
  // ----- 終章 -----
  husk:   { name:'紋蝕衛兵', img:'husk', hp:1420, atk:146, mag:96, def:88, mdf:36, agi:14, shield:5, weak:['打','光','火'], exp:262, gold:130, steal:'hipotion',
            acts:[{n:'斷戟重劈',p:1.12,w:3},{n:'結晶爆裂',p:.62,m:1,e:'暗',all:1,w:1.3}] },
  hound6: { name:'星塵獵犬', img:'hound6', hp:1180, atk:142, mag:110, def:62, mdf:40, agi:24, shield:4, weak:['冰','刺','暗'], exp:254, gold:112, steal:'megaether',
            acts:[{n:'撕裂星光',p:.62,h:2,w:3},{n:'紋蝕獠牙',p:.95,ero:1,w:1.4}] },
  shade:  { name:'星霧幽影', img:'shade', hp:1120, atk:96, mag:144, def:56, mdf:58, agi:19, shield:4, weak:['光','風','斬'], exp:258, gold:126, steal:'megaether',
            acts:[{n:'星雲凝視',p:1.02,m:1,e:'暗',w:3},{n:'遺忘低語',p:.62,m:1,e:'冰',all:1,w:1.3},{n:'星塵挽歌',heal:.12,w:.8}] },
  prism:  { name:'深淵晶靈', img:'prism', hp:1360, atk:122, mag:140, def:104, mdf:34, agi:12, shield:5, weak:['打','雷','暗'], exp:268, gold:138, steal:'phoenix',
            acts:[{n:'稜鏡光束',p:1.02,m:1,e:'光',w:3},{n:'碎晶風暴',p:.64,m:1,e:'雷',all:1,w:1.3}] },
  chainward:{ name:'初代鎖衛', img:'chainward', hp:17500, atk:176, mag:160, def:98, mdf:52, agi:14, shield:10, weak:['打','雷','風'], exp:1500, gold:1500, big:true, steal:'phoenix',
            acts:[{n:'鎖鏈重擊',p:1.28,w:2.5},{n:'十二連鎖',p:.66,all:1,w:1.6},{n:'王命烙印',p:.95,m:1,e:'暗',ero:1,w:1.3}], charge:{ every:4, n:'永世封印', p:1.12, m:1, e:'暗', all:1 } },
  // 代行者維克多：flux＝每回合吸收一種星塵並改變弱點；phantoms＝依序喚出前四章頭目的幻影，各施放一次招牌技能
  victor6:{ name:'星核代行者 維克多', img:'victor6', hp:18000, atk:145, mag:143, def:78, mdf:56, agi:18, shield:10, weak:['冰','刺'], exp:2400, gold:0, boss:true, steal:'phoenix',
            flux:[['火',['冰','刺']],['冰',['火','打']],['雷',['風','斬']],['風',['雷','刺']],['暗',['光','斬']],['光',['暗','打']]],
            phantoms:[
              { n:'霜牙魔狼', img:'boss', a:{n:'紋蝕咬擊',p:1.35,ero:2}, tip:'魔狼的幻影壓低了身子……會被咬出紋蝕！（提燈庇護、淨化草）' },
              { n:'審判官', img:'marg', veil:2, a:{n:'蒼白審判',p:.62,m:1,e:'光',all:1,ero:1}, tip:'審判官的幻影舉起香爐……護盾將會展開！（用弱點攻擊打碎護盾）' },
              { n:'看守者 IX', img:'ix', a:{n:'主砲・殲滅',p:.92,m:1,e:'火',all:1}, tip:'看守者的幻影正在瞄準……主砲要來了！（防禦，或以 BREAK 打斷）' },
              { n:'奧羅克斯', img:'aurox', a:{n:'震盪波',p:.92,e:'打',all:1}, tip:'巨人的幻影高舉鐵鎚……震盪波！（守護陣、後排站位）' } ],
            phase:{ at:.4, big:'以身為柴', text:'維克多把最後的體溫也投進了星火。攻擊力提升，防禦卻開始崩落！', rage:1.08, soft:.75 },
            acts:[{n:'星火權杖',p:1.12,w:2.4},{n:'元素星塵',p:1.02,m:1,fluxe:1,w:2.4},{n:'灰燼星雨',p:.62,m:1,fluxe:1,all:1,w:1.5}] },
  // 初代星核：弱點為全物理＋光暗輪替；三階段，最終階段抹除魔力兩回合；floor＝必須由「星紋解放」結束
  astra:  { name:'悲鳴的初代星核 阿斯特拉', img:'astra', hp:21500, atk:171, mag:175, def:74, mdf:56, agi:19, shield:12, weak:['斬','打','刺','光'], exp:0, gold:0, boss:true, alt:['光','暗'], floor:.04,
            phases:[
              { at:.68, big:'十二道悲鳴', text:'鎖鏈被扯緊了。阿斯特拉每一次掙扎，都像一聲哭喊！', acts:[{n:'星光刺',p:1.08,m:1,alte:1,w:2},{n:'鎖鏈狂舞',p:.62,h:2,w:2},{n:'悲鳴',p:.64,m:1,alte:1,all:1,w:1.8},{n:'紋蝕之淚',p:.8,m:1,e:'暗',ero:1,w:1.2}] },
              { at:.36, big:'魔力消逝', text:'星核把世界上所有的魔力吸了回去。全隊的 MP 歸零了！', void:2, tip:'兩回合內無法回復 MP！用連攜技、物理攻擊，或以「超載詠唱」燃燒 HP 突破！', acts:[{n:'墜星',p:1.1,m:1,alte:1,w:2.2},{n:'鎖鏈狂舞',p:.62,h:2,w:2},{n:'悲鳴',p:.66,m:1,alte:1,all:1,w:1.8}] } ],
            acts:[{n:'星光刺',p:1.05,m:1,alte:1,w:3},{n:'悲鳴',p:.6,m:1,alte:1,all:1,w:1.5},{n:'紋蝕之淚',p:.8,m:1,e:'暗',ero:1,w:1.2}], charge:{ every:5, n:'三百年的哭聲', p:1.08, m:1, e:'暗', all:1 } },
  crystal:{ name:'星塵結晶', img:'crystal', hp:70, atk:0, mag:0, def:5, mdf:5, agi:1, shield:0, weak:['打'], exp:0, gold:0, inert:true, acts:[] }
};

const ITEMS = {
  potion: { name:'藥水',     price:20, hp:90,  desc:'回復 90 點 HP' },
  ether:  { name:'星露',     price:35, mp:30,  desc:'回復 30 點 MP' },
  herb:   { name:'淨化草',   price:15, cure:1, desc:'清除一人的所有紋蝕' },
  mead:   { name:'蜂蜜酒',   price:30, gift:'garren', desc:'禮物。蓋倫應該會喜歡（選單中贈送，提升羈絆）' },
  page:   { name:'古書殘頁', price:30, gift:'liya',   desc:'禮物。莉亞應該會喜歡（選單中贈送，提升羈絆）' },
  dice:   { name:'象牙骰子', price:40, gift:'silas', desc:'禮物。賽拉斯應該會喜歡（選單中贈送，提升羈絆）' },
  candle: { name:'蜂蠟香燭', price:50, gift:'sophia', desc:'禮物。蘇菲亞應該會喜歡（選單中贈送，提升羈絆）' },
  bouquet:{ name:'野花花束', price:50, gift:'alice', desc:'禮物。艾莉絲應該會喜歡（選單中贈送，提升羈絆）' },
  hipotion:{ name:'高級藥水', price:55, hp:220, desc:'回復 220 點 HP' },
  megaether:{ name:'高級星露', price:90, mp:80, desc:'回復 80 點 MP' },
  phoenix:{ name:'星火餘燼', price:120, revive:.5, desc:'喚醒一名倒下的夥伴，回復一半 HP' },
  ration: { name:'露營乾糧', price:40, camp:1, desc:'在星火篝火紮營時使用，回復全隊' }
};
const WEAPONS = {
  ryan0:{ name:'素面長劍', hero:'ryan', atk:0, price:0 },     garren0:{ name:'老兵戰鎚', hero:'garren', atk:0, price:0 },
  liya0:{ name:'枯木法杖', hero:'liya', mag:0, price:0 },
  ryan1:{ name:'精鋼長劍', hero:'ryan', atk:6, price:110 },   garren1:{ name:'鍛鐵戰鎚', hero:'garren', atk:6, price:110 },
  liya1:{ name:'霜紋法杖', hero:'liya', mag:6, price:120 },
  silas0:{ name:'缺口雙刃', hero:'silas', atk:4, price:0 },
  ryan2:{ name:'海鋼長劍', hero:'ryan', atk:13, price:280 },   garren2:{ name:'船錨戰鎚', hero:'garren', atk:13, price:280 },
  liya2:{ name:'潮汐法杖', hero:'liya', mag:13, price:300 },    silas2:{ name:'黑市雙刃', hero:'silas', atk:12, price:280 },
  sophia0:{ name:'見習提燈', hero:'sophia', mag:10, price:0 },
  ryan3:{ name:'朝聖者之劍', hero:'ryan', atk:21, price:560 },  garren3:{ name:'鐘樓戰鎚', hero:'garren', atk:21, price:560 },
  liya3:{ name:'霧沼法杖', hero:'liya', mag:21, price:580 },    silas3:{ name:'審判者短刃', hero:'silas', atk:20, price:560 },
  sophia3:{ name:'星火提燈', hero:'sophia', mag:21, price:560 },
  ryan4:{ name:'矮人鋼劍', hero:'ryan', atk:29, price:980 },    garren4:{ name:'巨人戰鎚', hero:'garren', atk:31, price:980 },
  liya4:{ name:'爐心法杖', hero:'liya', mag:31, price:980 },     silas4:{ name:'隕鐵雙刃', hero:'silas', atk:30, price:980 },
  sophia4:{ name:'符文提燈', hero:'sophia', mag:31, price:980 },
  ryan5:{ name:'破曉無紋', hero:'ryan', atk:42, price:0 },
  garren5:{ name:'破城戰鎚', hero:'garren', atk:42, price:1500 }, liya5:{ name:'永凍法杖', hero:'liya', mag:42, price:1500 },
  silas5:{ name:'無光雙刃', hero:'silas', atk:40, price:1500 }, sophia5:{ name:'長明提燈', hero:'sophia', mag:42, price:1500 },
  alice0:{ name:'備用細劍', hero:'alice', atk:28, mag:28, price:0 }, alice5:{ name:'星見細劍', hero:'alice', atk:38, mag:38, price:1500 },
  // 最終武器：羈絆 Lv.5 後，在最後的營火與夥伴深談取得
  garren6:{ name:'不落的城門', hero:'garren', atk:56, price:0 }, liya6:{ name:'第二十座墳前的花', hero:'liya', mag:56, price:0 },
  silas6:{ name:'沒有利息的債', hero:'silas', atk:54, price:0 }, sophia6:{ name:'自己的祈禱', hero:'sophia', mag:56, price:0 }, alice6:{ name:'向北之星', hero:'alice', atk:50, mag:50, price:0 }
};

// ----- 連攜技：需要兩人羈絆 Lv.2、連攜值 100，不消耗 MP -----
const COMBOS = {
  ember: { name:'破城烈焰斬', who:['ryan','garren'], target:'enemies', desc:'萊恩＋蓋倫　對全體造成火、斬兩段傷害，無視一半防禦' },
  frost: { name:'霜雷星紋劍', who:['ryan','liya'],   target:'enemy',   desc:'萊恩＋莉亞　三段冰／雷連擊，每段必定削減 1 點護盾' },
  dawn:  { name:'黎明暗影陣', who:['silas','sophia'], target:'enemies', desc:'賽拉斯＋蘇菲亞　全體暗、光兩段傷害，並附加致盲與防禦下降 2 回合' },
  vow:   { name:'雙星誓約', who:['ryan','alice'],  target:'enemy',   desc:'萊恩＋艾莉絲　斬、光交錯五連擊，並回復全隊少量 HP' }
};
// ----- 羈絆：累積點數達標升級 -----
const BOND_NEED = [0, 4, 11, 20, 32];
const bondLvOf = pt => BOND_NEED.filter(n => pt >= n).length;
const BOND_PASSIVE = { garren:'Lv.3 萊恩 HP 低於一半時，蓋倫有 40% 機率代為承受單體攻擊', liya:'Lv.3 戰鬥開始時，萊恩與莉亞回復 15% MP', silas:'Lv.2 開戰時看穿一名敵人的弱點；Lv.3 竊取必定成功', sophia:'Lv.3 戰鬥開始時，全隊各抵擋一次紋蝕', alice:'Lv.3 戰鬥開始時，全隊攻擊提升兩回合' };

// ----- 普通攻擊：連續使用會依序變強，第三下為專屬終結技 -----
const CHAIN = {
  ryan:   { n:'迴旋斬',   hits:[['斬',.85],['斬',.85]] },
  garren: { n:'碎甲錘',   hits:[['打',1.6]], brk:1 },
  liya:   { n:'星塵彈幕', hits:[['火',.55],['冰',.55],['雷',.55]] },
  silas:  { n:'影舞',     hits:[['斬',.62],['刺',.62],['斬',.62]] },
  sophia: { n:'晨曦三重奏', hits:[['光',.52],['光',.52],['光',.52]], heal:.9 },
  alice:  { n:'三日月',   hits:[['刺',.62],['光',.62],['風',.62]] }
};

function newHero(id, lv = START_LV) {
  const h = { id, lv:START_LV, exp:0, weapon:id + '0', row:HEROES[id].row };
  Object.assign(h, HEROES[id].base); h.hp = h.mhp; h.mp = h.mmp;
  while (h.lv < lv) levelUp(h);
  return h;
}
function levelUp(h) { h.lv++; for (const k in HEROES[h.id].grow) h[k] += HEROES[h.id].grow[k]; h.hp = Math.floor(h.mhp); h.mp = Math.floor(h.mmp); }
function gainExp(h, n) { h.exp += Math.floor(n); let up = 0; while (h.lv < 50 && h.exp >= expNeed(h.lv)) { h.exp -= expNeed(h.lv); levelUp(h); up++; } return up; }
const heroSkills = h => HEROES[h.id].skills.filter(s => h.lv >= s[1] || h[s[1]]).map(s => s[0]);

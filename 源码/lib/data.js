// 全部为演示数据，第 3 步接入 Supabase 后替换

export const worldEvent = {
  period: "第一纪 · 第 1 期",
  daysLeft: 4,
  title: "灰穹抽走了熔巷的最后一口气",
  lead:
    "第七抽能站昨夜过载，熔巷东三段整片熄灭。工坊行会宣布停工，三千名工匠走上街口；银狮庭的使团出现在北境关口；德维里亚的仲裁官带着一份四百页的合同进了灰穹港。",
  ask: "这一期，你要站在哪一边？",
};

export const cities = [
  {
    id: "ashdome",
    name: "灰穹",
    sub: "港口与浮空城",
    tagline: "靠海吃海，靠天吃天——港口养活了浮空城，浮空城抽干了下层。",
    body:
      "浮空议会由大商会把持，港口区名义上归市政厅，实际由码头帮与工会自治。海军与空艇巡逻队强大，陆战羸弱——它靠钱买安全，而不是靠兵。",
    stats: { 财富: 9, 武力: 4, 秩序: 6, 危险: 3 },
    tasks: ["护航", "讨债", "走私稽查", "空艇维修", "政商暗杀"],
    tone: "gold",
  },
  {
    id: "meltlane",
    name: "熔巷",
    sub: "火山下的工坊之城",
    tagline: "灰穹的锅炉房，也是所有人的后门。",
    body:
      "层层叠叠的竖井街区，越往下越热、越穷。工坊行会掌握技术，三大帮派掌握暴力；德维里亚的律法在这里不生效。从未被攻陷过。",
    stats: { 财富: 5, 武力: 7, 秩序: 2, 危险: 8 },
    tasks: ["护送", "押运", "地下竞技", "纵火", "走私", "暗杀"],
    tone: "ember",
  },
  {
    id: "silverlion",
    name: "银狮庭",
    sub: "以战立国的军团",
    tagline: "以战立国，以俘充民——它的边境线一直在动。",
    body:
      "军团长议政，法律即军令；战功是唯一的晋升货币。大陆最强陆军，重装步兵与攻城器械。对灰穹有贸易依赖，视熔巷为军械库。",
    stats: { 财富: 4, 武力: 10, 秩序: 8, 危险: 6 },
    tasks: ["征召", "剿匪", "押送战俘", "边境巡逻", "追捕逃兵"],
    tone: "steel",
  },
  {
    id: "deviria",
    name: "德维里亚",
    sub: "法典与仲裁之城",
    tagline: "一切皆有条款，包括你的死法。",
    body:
      "法典议会立法，审判庭执法；刑罚极重，暗杀在此是最高等级的罪。它靠契约、仲裁与银行业赚钱——谁都不敢轻易得罪。",
    stats: { 财富: 7, 武力: 6, 秩序: 10, 危险: 2 },
    tasks: ["调查", "举证", "押解", "执行判决", "追债", "公证护送"],
    tone: "ink",
  },
];

export const tasks = [
  {
    id: 1,
    kind: "世界",
    seal: "世",
    title: "第七抽能站的检修",
    place: "熔巷 · 东三段",
    diff: 3,
    reward: 240,
    points: 80,
    left: "2 天",
    desc: "抽能站过载后，井下温度仍在升高。行会需要有人下去关掉三号阀门——活着回来的人领双份。",
  },
  {
    id: 2,
    kind: "世界",
    seal: "世",
    title: "护送仲裁官入城",
    place: "灰穹 · 港口区",
    diff: 2,
    reward: 120,
    points: 50,
    left: "3 天",
    desc: "德维里亚的仲裁官明天靠岸。灰穹方面要一份完整的护送记录，任何人半路动手，全城通缉。",
  },
  {
    id: 3,
    kind: "阵营",
    seal: "熔",
    title: "让灰穹听见锤子声",
    place: "熔巷 · 熔炉广场",
    diff: 3,
    reward: 180,
    points: 70,
    left: "4 天",
    desc: "三千名工匠已经站了三天。行会要的不是打砸，是让上城的议会听见这座城还在喘气。",
  },
  {
    id: 4,
    kind: "阵营",
    seal: "穹",
    title: "压住港口的谣言",
    place: "灰穹 · 七号栈桥",
    diff: 2,
    reward: 150,
    points: 60,
    left: "3 天",
    desc: "有人说抽能站是被炸的。这话在码头传了三个小时，已经传成了灰穹要断粮。",
  },
  {
    id: 5,
    kind: "阵营",
    seal: "狮",
    title: "北境的缺口",
    place: "银狮庭 · 铁蹄关",
    diff: 4,
    reward: 300,
    points: 120,
    left: "5 天",
    desc: "边境木栅倒了两里。军团长要的不是修补，是看谁先动手。",
  },
  {
    id: 6,
    kind: "委托",
    seal: "私",
    title: "寻人：我的兄弟在井下失踪",
    place: "熔巷 · 竖井十七",
    diff: 2,
    reward: 90,
    points: 40,
    left: "6 天",
    desc: "他说去看三号阀门，然后就没回来。我知道他欠了人钱，但我不信他会跑。—— 一个铁匠",
  },
];

export const darkTasks = [
  {
    id: 101,
    title: "不必问名字的活",
    place: "灰穹 · 上层",
    reward: 900,
    kind: "暗杀",
    risk: "极高",
    note: "目标每周四去浮空议会。委托人只留了一句话：他签的那份合同，让三百个人没了屋顶。",
  },
  {
    id: 102,
    title: "把第七抽能站的图纸带出来",
    place: "熔巷 · 井下",
    reward: 420,
    kind: "窃取",
    risk: "高",
    note: "有人愿意出四百金买一张图纸。出钱的人不肯说是谁，但付了双倍押金。",
  },
  {
    id: 103,
    title: "让那批货消失",
    place: "灰穹 ↔ 熔巷 · 山道",
    reward: 300,
    kind: "走私",
    risk: "中",
    note: "七车军械，走山道，不问去向。被德维里亚的骑士团拦下，别说我们认识。",
  },
];

export const boards = {
  points: [
    { rank: 1, name: "洛恩·灰烬", race: "矮人", city: "熔巷", value: 1284 },
    { rank: 2, name: "白鸦 艾琳", race: "人类", city: "德维里亚", value: 1190 },
    { rank: 3, name: "断桥 卡尔", race: "兽人", city: "灰穹", value: 987 },
    { rank: 4, name: "无名的塞尔", race: "无族", city: "银狮庭", value: 842 },
  ],
  blood: [
    { rank: 1, name: "「红手」塔恩", note: "连续暗杀 3 人 · 通缉三级", value: 4200 },
    { rank: 2, name: "「夜鸦」", note: "身份不明 · 通缉三级", value: 2800 },
    { rank: 3, name: "「钉刺」格里", note: "暗杀 1 人 · 通缉二级", value: 1650 },
  ],
  wealth: [
    { rank: 1, name: "维克托·曼", note: "灰穹商会", value: 12400 },
    { rank: 2, name: "铁砧 布兰", note: "熔巷工坊行会", value: 9800 },
    { rank: 3, name: "白鸦 艾琳", note: "德维里亚公证人", value: 7300 },
  ],
};

export const player = {
  name: "洛恩·灰烬",
  race: "矮人",
  city: "熔巷",
  faction: "工坊行会 · 学徒",
  level: 3,
  hp: "健康",
  ap: { now: 14, max: 20 },
  gold: 860,
  points: 1284,
  wanted: 0,
  darknet: "未见引荐",
  attrs: { 力量: 6, 敏捷: 3, 感知: 4, 交涉: 2, 工艺: 7, 意志: 5 },
  log: [
    { time: "今日 · 辰时", text: "完成了「第七抽能站的检修」，任务点 +80。" },
    { time: "昨日 · 酉时", text: "在酒馆听见有人提到你的名字，语气不太好。" },
    { time: "三日前", text: "工坊行会把你提到了学徒二等。声望 +30。" },
  ],
};

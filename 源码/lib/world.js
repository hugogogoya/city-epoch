// ============================================================
// 世界规则：日历、时间流速、成年年龄、种族、阵营、六维属性
// 所有"数值"和"设定"都在这个文件里，改这里就改了整个世界
// ============================================================

export const COOKIE = "ce_sid"; // 登录凭证的 cookie 名，别改，改了所有人会被登出

export const ERA = "德里纪元"; // 文案：纪元的叫法，显示在角色生日上

// 数值：多少个现实日 = 1 个世界年（默认值；管理员后台可以临时覆盖）
// 现在定的是 30：一年 = 一个月，三年一个赛季（90 天）
// 1    = 每天长一岁（太快）
// 30   = 一个月长一岁（当前设定）
export const DAYS_PER_YEAR = 30;

// 数值：一个赛季 = 几个世界年
export const YEARS_PER_SEASON = 3;

// 数值：一个赛季 = 多少个现实日（= 30 × 3 = 90 天）
export const DAYS_PER_SEASON = DAYS_PER_YEAR * YEARS_PER_SEASON;

export const MONTHS_PER_YEAR = 12; // 数值：一年几个月（目前只用于显示与校验）
export const DAYS_PER_MONTH = 30; // 数值：一个月几天（生日选择的范围就是 1–30）

export const ADULT_AGE = 16; // 数值：成年年龄。到这个岁数才能入阵营、接悬赏
export const MIN_START_AGE = 16; // 数值：建号时最小年龄（不再有未成年开局）
export const MAX_START_AGE = 80; // 数值：建号时最大年龄

// ------------------------------------------------------------
// 六维属性
// 数值：建号时一共有多少点可以分配（不含"从 0 岁开始"的补偿）
// ------------------------------------------------------------
export const ATTR_BASE = 30;
export const ATTR_MIN = 1; // 每一项最少几点
export const ATTR_MAX = 10; // 每一项最多几点

// 文案：六维的名字，顺序就是角色页显示的顺序
export const ATTRS = ["力量", "敏捷", "感知", "交涉", "工艺", "意志"];

// 数值：年龄补偿。现在建号只能在 16–80 岁之间，人人都是成年人，
// 所以补偿固定为 0。以后如果想按年龄给点数，改这个函数就行。
export function startBonus(age) {
  return 0;
}

// 数值：可分配的总点数 = 基础 30 + 年龄补偿
export function totalAttrPoints(age) {
  return ATTR_BASE + startBonus(age);
}

// 数值：现在是第几赛季（从 1 开始）。每过 90 个现实日就是一个新赛季。
export function currentSeason(world) {
  const msPerDay = 86400000;
  const speed = world.daysPerYear || DAYS_PER_YEAR; // 管理员改过流速的话，赛季长度跟着变
  const daysPerSeason = speed * YEARS_PER_SEASON;
  const days = Math.floor((Date.now() - world.launchAt) / msPerDay);
  const extraYears = world.offset || 0;
  const extraDays = extraYears * speed; // 管理员推进的年份折算成天数
  return 1 + Math.floor((days + extraDays) / daysPerSeason);
}

// ------------------------------------------------------------
// 时间
// ------------------------------------------------------------
// 计算"现在是德里纪元哪一年"
// 规则：全服共用同一个世界时间；玩家不能推进，只有管理员后台能推进
export function currentYear(world) {
  const msPerDay = 86400000; // 数值：一天的毫秒数
  const speed = world.daysPerYear || DAYS_PER_YEAR; // 管理员可以在后台改流速
  const days = Math.floor((Date.now() - world.launchAt) / msPerDay); // 开服至今过了几个现实日
  const auto = Math.floor(days / speed); // 自然流逝的年份
  const extra = world.offset || 0; // 管理员手动推进的年份
  return world.baseYear + auto + extra;
}

// 计算角色几岁：当前世界年 − 出生年
export function ageOf(character, world) {
  if (!character) return null;
  return currentYear(world) - character.birthYear;
}

// 生日的显示文案：德里纪元 121 年 3 月 12 日
export function birthdayText(character) {
  if (!character) return "";
  return `${ERA} ${character.birthYear} 年 ${character.birthMonth} 月 ${character.birthDay} 日`;
}

// ------------------------------------------------------------
// 种族：只给"倾向"，不给"禁令"。任何种族都能进任何阵营、做任何职业
// 想加种族：在这加一块，再往 public/avatars/ 放一张同名 svg
// ------------------------------------------------------------
export const RACES = [
  {
    id: "human", // 数值：程序内部用的 id，英文，别和别的重复
    name: "人类", // 文案：显示在造角色页和角色卡上
    emblem: "/avatars/human.svg", // 文案：头像图片路径
    line: "均衡 · 适应 · 交涉", // 文案：种族卡上的小字
    note: "四城邦皆有。什么都不突出，也什么都不缺；在任何一个地方都不会被当成外人。",
  },
  {
    id: "dwarf",
    name: "矮人",
    emblem: "/avatars/dwarf.svg",
    line: "锻造 · 耐久 · 抗热",
    note: "熔巷工坊与灰穹船厂的常客。锻造相关的活快两成，在行会里说话也比别人响。",
  },
  {
    id: "elf",
    name: "精灵",
    emblem: "/avatars/elf.svg",
    line: "感知 · 弓术 · 草药",
    note: "灰穹的林地和德维里亚的旧族里还有他们的影子。看得比常人远一点，也记得比常人久一点。",
  },
  {
    id: "orc",
    name: "兽人",
    emblem: "/avatars/orc.svg",
    line: "力量 · 威慑 · 负重",
    note: "银狮庭军团的脊梁。在谈判桌上不占便宜，在别的地方从不吃亏。",
  },
  {
    id: "mixed",
    name: "无族 / 混血",
    emblem: "/avatars/mixed.svg",
    line: "无天赋 · 成长自由",
    note: "没有姓氏，也就没有包袱。暗网里这种人最多，因为没人查得到他们从哪来。",
  },
];

// 文案：性别选项（不影响任何数值）
export const GENDERS = ["男", "女", "其他"];

// ------------------------------------------------------------
// 阵营：四个城邦。改成年的那天才能选
// ------------------------------------------------------------
export const FACTIONS = [
  { id: "ashdome", name: "灰穹", line: "港口与浮空城 · 钱最多的地方" },
  { id: "meltlane", name: "熔巷", line: "火山下的工坊 · 暗网的入口" },
  { id: "silverlion", name: "银狮庭", line: "以战立国 · 赏金猎人最多" },
  { id: "deviria", name: "德维里亚", line: "法典与仲裁 · 最安全也最贵" },
];

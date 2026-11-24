export const COOKIE = "ce_sid";

export const ERA = "德里纪元";

// 世界时钟：默认 1 个现实日 = 1 个世界年。
// 想改成“一周一年”，把 DAYS_PER_YEAR 改成 7 即可。
export const DAYS_PER_YEAR = 1;

export function currentYear(world) {
  const days = Math.floor((Date.now() - world.launchAt) / 86400000);
  const years = Math.floor(days / DAYS_PER_YEAR);
  return world.baseYear + years + (world.offset || 0);
}

export function ageOf(character, world) {
  if (!character) return null;
  return currentYear(world) - character.birthYear;
}

export function birthdayText(character) {
  if (!character) return "";
  return `${ERA} ${character.birthYear} 年 ${character.birthMonth} 月 ${character.birthDay} 日`;
}

export const RACES = [
  {
    id: "human",
    name: "人类",
    emblem: "/avatars/human.svg",
    line: "均衡 · 适应 · 交涉",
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

export const GENDERS = ["男", "女", "其他"];

export const FACTIONS = [
  { id: "ashdome", name: "灰穹", line: "港口与浮空城 · 钱最多的地方" },
  { id: "meltlane", name: "熔巷", line: "火山下的工坊 · 暗网的入口" },
  { id: "silverlion", name: "银狮庭", line: "以战立国 · 赏金猎人最多" },
  { id: "deviria", name: "德维里亚", line: "法典与仲裁 · 最安全也最贵" },
];

// ============================================================
// 系统角色：每个种族一位"导师"，负责私信引导新手
// 想改导师的名字/语气，改这里
// ============================================================

export const NPCS = [
  {
    id: "npc_human",
    race: "human",
    name: "书记官 艾伦",
    seal: "艾",
    avatar: "/avatars/human.svg",
    intro:
      "我是艾伦，灰穹港的书记官。你进城那天我替议会记了一笔，所以我知道你是谁。有事写给我，别在码头上乱打听。",
  },
  {
    id: "npc_dwarf",
    race: "dwarf",
    name: "账房 布兰",
    seal: "布",
    avatar: "/avatars/dwarf.svg",
    intro:
      "布兰，熔巷工坊行会的账房。你手上的活计我看了，还行。记住：在这里，锤子比嘴有用，账本比锤子有用。",
  },
  {
    id: "npc_elf",
    race: "elf",
    name: "林务官 薇拉",
    seal: "薇",
    avatar: "/avatars/elf.svg",
    intro:
      "薇拉，灰穹林地的林务官。我在此地待得比你久一些，看得也比你远一些。你若愿意听，我便多说几句。",
  },
  {
    id: "npc_orc",
    race: "orc",
    name: "军需官 格罗",
    seal: "格",
    avatar: "/avatars/orc.svg",
    intro:
      "格罗，银狮庭军需官。别紧张，我不吃人。你有力气就干活，没力气就滚蛋——就这么简单。",
  },
  {
    id: "npc_mixed",
    race: "mixed",
    name: "引路人 无名",
    seal: "无",
    avatar: "/avatars/mixed.svg",
    intro:
      "我没有名字，你叫我无名就行。我也说不清自己从哪来——但在这种地方，没有过去反而是好事。",
  },
];

export function npcForRace(raceId) {
  return NPCS.find((n) => n.race === raceId) || NPCS[NPCS.length - 1];
}

export function npcById(id) {
  return NPCS.find((n) => n.id === id) || null;
}

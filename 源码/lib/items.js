// ============================================================
// 装备：买来之后装备到三个槽位之一，直接加六维
// 想加装备：往 ITEMS 里加一块，slot 只能是 手持/身着/随身
// ============================================================

export const SLOTS = ["手持", "身着", "随身"]; // 文案：三个装备槽

export const ITEMS = [
  // ---------- 手持 ----------
  {
    id: "hammer", // 数值：内部 id
    name: "铁匠锤", // 文案：装备名
    slot: "手持", // 文案：装在哪个槽
    price: 200, // 数值：价格（金）
    bonus: { 工艺: 2 }, // 数值：属性加成
    desc: "用惯了的一把，握上去就知道该敲哪里。", // 文案：描述
  },
  {
    id: "huntingbow",
    name: "猎弓",
    slot: "手持",
    price: 220,
    bonus: { 敏捷: 2 },
    desc: "林子里过来的人都会带一把。拉不满弦的人，它也不认。",
  },
  {
    id: "greataxe",
    name: "长柄战斧",
    slot: "手持",
    price: 520,
    bonus: { 力量: 3 },
    desc: "银狮庭的制式货。举起来的时候，谈判就已经结束了。",
  },
  {
    id: "silvertongue",
    name: "银舌匕首",
    slot: "手持",
    price: 480,
    bonus: { 交涉: 2, 敏捷: 1 },
    desc: "刃很短，话很长。熔巷的生意人腰上都别一把。",
  },

  // ---------- 身着 ----------
  {
    id: "leather",
    name: "皮甲",
    slot: "身着",
    price: 150,
    bonus: { 力量: 1, 敏捷: 1 },
    desc: "穿旧了，但还能挡一下。港口搬运工的标准配置。",
  },
  {
    id: "chainmail",
    name: "锁子甲",
    slot: "身着",
    price: 420,
    bonus: { 力量: 2, 意志: 1 },
    desc: "沉。穿上它走路会慢半拍，但挨打的时候不会倒。",
  },
  {
    id: "fogcoat",
    name: "灰穹长风衣",
    slot: "身着",
    price: 460,
    bonus: { 感知: 2 },
    desc: "上城的人爱穿这个。挡风、挡雨，也挡别人的视线。",
  },

  // ---------- 随身 ----------
  {
    id: "amulet",
    name: "护身符",
    slot: "随身",
    price: 200,
    bonus: { 意志: 2 },
    desc: "不知道是哪位神，但戴久了确实不那么怕。",
  },
  {
    id: "spyglass",
    name: "黄铜望远镜",
    slot: "随身",
    price: 320,
    bonus: { 感知: 2 },
    desc: "港口瞭望塔上淘汰下来的。看得远的人，活得更久。",
  },
  {
    id: "guildmark",
    name: "工匠徽章",
    slot: "随身",
    price: 900,
    bonus: { 工艺: 3 },
    desc: "每个行会只发三枚。戴上它，别人会先听你说完。",
  },
];

export const ITEM_MAP = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

// 玩家拥有的装备 id 列表
export function ownedOf(user) {
  return Array.isArray(user.owned) ? user.owned : [];
}

// 玩家当前的装备：{ 手持: id, 身着: id, 随身: id }
export function equippedOf(user) {
  return user.equipped && typeof user.equipped === "object" ? user.equipped : {};
}

// 六维 + 装备加成 = 实际参与判定的属性
export function effectiveAttrs(character, user) {
  const base = { ...(character?.attrs || {}) };
  const eq = equippedOf(user);
  for (const slot of SLOTS) {
    const item = ITEM_MAP[eq[slot]];
    if (!item) continue;
    for (const [key, v] of Object.entries(item.bonus || {})) {
      base[key] = (base[key] || 0) + v;
    }
  }
  return base;
}

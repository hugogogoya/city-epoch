// ============================================================
// 行动点规则 + 任务判定
// 想调"肝度"或"任务难度"，只改这个文件
// ============================================================

import { ATTR_MIN } from "./world";

export const AP_PER_DAY = 20; // 数值：每天恢复多少行动点
export const AP_CAP = 60; // 数值：行动点最多能攒到多少（攒满就停止恢复）

// 确保玩家数据里有 stats 字段；没有就补一个初始值
export function ensureStats(user) {
  if (!user.stats) {
    user.stats = { ap: AP_PER_DAY, apAt: Date.now(), points: 0, gold: 0 };
    // ap      数值：当前行动点
    // apAt    数值：上次结算行动点的时间戳
    // points  数值：任务点（只增不减）
    // gold    数值：金币
  }
  if (typeof user.stats.ap !== "number") user.stats.ap = AP_PER_DAY;
  if (!user.stats.apAt) user.stats.apAt = Date.now();
  if (typeof user.stats.points !== "number") user.stats.points = 0;
  if (typeof user.stats.gold !== "number") user.stats.gold = 0;
  return user.stats;
}

// 确保玩家数据里有 quests 字段：记录"哪个任务接到了什么状态"
export function ensureQuests(user) {
  if (!user.quests) user.quests = {};
  return user.quests;
}

// 每日恢复：每过满一个现实日，加 AP_PER_DAY，总数不超过 AP_CAP
export function refillAp(user) {
  const s = ensureStats(user);
  const msPerDay = 86400000; // 数值：一天的毫秒数
  const days = Math.floor((Date.now() - s.apAt) / msPerDay);
  if (days > 0) {
    s.ap = Math.min(AP_CAP, s.ap + days * AP_PER_DAY);
    s.apAt += days * msPerDay;
  }
  return s;
}

// 数值：接一个任务要花多少行动点 = 难度 × 2（保底 2 点）
export function apCost(task) {
  return Math.max(2, task.diff * 2);
}

// ============================================================
// 任务判定：六维属性决定成败
// 每个任务的 task.check 里写了"这项任务看重哪几维、各占多重"
// 例如 { 工艺: 3, 意志: 2 } 表示：工艺最重要，意志其次
// ============================================================

// 把玩家的六维按权重折算成一个 1–10 的"综合检定值"
export function checkValue(attrs, check) {
  const entries = Object.entries(check || {});
  if (entries.length === 0) return ATTR_MIN; // 没写权重就按最低算

  let sum = 0;
  let weightSum = 0;
  for (const [key, w] of entries) {
    const v = Number(attrs?.[key] ?? ATTR_MIN);
    sum += v * w;
    weightSum += w;
  }
  return weightSum > 0 ? sum / weightSum : ATTR_MIN;
}

// 数值：任务门槛。难度 1→3，2→4.5，3→6，4→7.5
// 玩家的综合检定值要超过它，才容易成功
export function taskNeed(diff) {
  return 3 + (diff - 1) * 1.5;
}

// 数值：成功率 = 50% + (综合检定值 − 门槛) × 13%，夹在 10%–95% 之间
// 想整体调难/调易：改 0.13（系数）或 0.5（基准）
export function successChance(attrs, task) {
  const value = checkValue(attrs, task.check);
  const p = 0.5 + (value - taskNeed(task.diff)) * 0.13;
  return Math.max(0.1, Math.min(0.95, p));
}

// 真的掷一次骰子
export function rollTask(attrs, task) {
  const value = checkValue(attrs, task.check);
  const need = taskNeed(task.diff);
  const chance = successChance(attrs, task);
  const success = Math.random() < chance;
  return { success, chance, value, need };
}

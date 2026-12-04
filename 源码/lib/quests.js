// ============================================================
// 行动点规则 + 任务判定
// 想调"肝度"或"任务难度"，只改这个文件
// ============================================================

import { ATTR_MIN } from "./world";

export const AP_PER_DAY = 20; // 数值：每天恢复多少行动点
export const AP_CAP = 60; // 数值：行动点最多能攒到多少（攒满就停止恢复）

// 数值：任务多少小时刷新一次（已完成的任务会重新变成"可接"）
// 24 = 每天刷新。想改成每周，写 168。
export const TASK_REFRESH_HOURS = 24;

// 数值：算出"现在是第几期任务"。同一个数字 = 同一期，期间任务状态保留
export function taskPeriod() {
  const msPerPeriod = TASK_REFRESH_HOURS * 3600 * 1000;
  return Math.floor(Date.now() / msPerPeriod);
}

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

// 确保玩家数据里有 quests 字段：记录"本期每个任务做到了哪一步"
// 结构：user.quests = { period: 期号, items: { 任务id: { status } } }
// 期号变了（跨天）→ 整期清空，任务重新可接
export function ensureQuests(user) {
  const period = taskPeriod();
  if (!user.quests || typeof user.quests !== "object" || !user.quests.items || user.quests.period !== period) {
    user.quests = { period, items: {} };
  }
  return user.quests.items;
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

// 数值：成功率 = 50% + (综合检定值 − 门槛) × 13% + 称号加成，夹在 10%–95% 之间
// 想整体调难/调易：改 0.13（系数）或 0.5（基准）
export function successChance(attrs, task, titleBonus = 0) {
  const value = checkValue(attrs, task.check);
  const p = 0.5 + (value - taskNeed(task.diff)) * 0.13 + titleBonus;
  return Math.max(0.1, Math.min(0.95, p));
}

// 真的掷一次骰子（titleBonus 是称号加成）
export function rollTask(attrs, task, titleBonus = 0) {
  const value = checkValue(attrs, task.check);
  const need = taskNeed(task.diff);
  const chance = successChance(attrs, task, titleBonus);
  const success = Math.random() < chance;
  return { success, chance, value, need };
}

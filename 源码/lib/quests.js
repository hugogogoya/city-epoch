// ============================================================
// 行动点规则：恢复、上限、任务消耗
// 想调"肝度"，只改这个文件
// ============================================================

export const AP_PER_DAY = 20; // 数值：每天恢复多少行动点
export const AP_CAP = 60; // 数值：行动点最多能攒到多少（攒满就停止恢复）

// 确保玩家数据里有 stats 字段；没有就补一个初始值
// 只在第一次登录时生效，不会覆盖已有数据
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
// 不写定时器，靠"下次打开页面时算一次"，省资源也不会漏
export function refillAp(user) {
  const s = ensureStats(user);
  const msPerDay = 86400000; // 数值：一天的毫秒数
  const days = Math.floor((Date.now() - s.apAt) / msPerDay); // 距离上次结算过了几天
  if (days > 0) {
    s.ap = Math.min(AP_CAP, s.ap + days * AP_PER_DAY);
    s.apAt += days * msPerDay;
  }
  return s;
}

// 数值：接一个任务要花多少行动点 = 难度 × 2（保底 2 点）
// 难度 1 → 2 点，难度 2 → 4 点，难度 3 → 6 点，难度 4 → 8 点
export function apCost(task) {
  return Math.max(2, task.diff * 2);
}

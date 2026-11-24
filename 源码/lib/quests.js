export const AP_PER_DAY = 20;
export const AP_CAP = 60;

export function ensureStats(user) {
  if (!user.stats) {
    user.stats = { ap: AP_PER_DAY, apAt: Date.now(), points: 0, gold: 0 };
  }
  if (typeof user.stats.ap !== "number") user.stats.ap = AP_PER_DAY;
  if (!user.stats.apAt) user.stats.apAt = Date.now();
  if (typeof user.stats.points !== "number") user.stats.points = 0;
  if (typeof user.stats.gold !== "number") user.stats.gold = 0;
  return user.stats;
}

export function ensureQuests(user) {
  if (!user.quests) user.quests = {};
  return user.quests;
}

// 每日恢复：每过满一个现实日，回满 AP_PER_DAY，总数不超过 AP_CAP
export function refillAp(user) {
  const s = ensureStats(user);
  const days = Math.floor((Date.now() - s.apAt) / 86400000);
  if (days > 0) {
    s.ap = Math.min(AP_CAP, s.ap + days * AP_PER_DAY);
    s.apAt += days * 86400000;
  }
  return s;
}

export function apCost(task) {
  return Math.max(2, task.diff * 2);
}

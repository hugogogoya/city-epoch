// ============================================================
// 暗网与红名：进入门槛、通缉度、洗白费用
// 想调"做黑活多危险"，改这个文件
// ============================================================

// 数值：任务点达到多少，才会收到暗网的引荐
export const DARKNET_REQUIRE = 200;

// 数值：每一级通缉，所有任务成功率减多少（0.03 = -3%）
export const WANTED_PENALTY = 0.03;

// 数值：洗白一级通缉要多少钱（金）
export const WASH_COST_PER_LEVEL = 250;

// 数值：最高通缉等级
export const WANTED_MAX = 3;

// 文案：通缉等级的名字
export const WANTED_NAMES = ["干净", "被注意", "红名", "公敌"];

// 数值：当前通缉等级（0–3）
export function wantedLevel(user) {
  return Math.min(WANTED_MAX, Math.max(0, Number(user?.wanted) || 0));
}

// 数值：通缉带来的成功率惩罚（负数）
export function wantedPenalty(user) {
  return -wantedLevel(user) * WANTED_PENALTY;
}

// 数值：把所有通缉洗白要花多少钱
export function washCost(user) {
  return wantedLevel(user) * WASH_COST_PER_LEVEL;
}

// 数值：暗网是否对这个人开放
export function darknetOpen(user) {
  const points = user?.stats?.points || 0;
  return points >= DARKNET_REQUIRE;
}

// 文案：还差多少任务点才能进暗网
export function darknetGap(user) {
  return Math.max(0, DARKNET_REQUIRE - (user?.stats?.points || 0));
}

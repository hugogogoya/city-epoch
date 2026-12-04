// ============================================================
// 称号：任务点攒到一定数量自动升级，给任务成功率加成
// 想加称号：往 TITLES 里加一块（min 必须从小到大排）
// ============================================================

export const TITLES = [
  { id: "nobody", name: "无名氏", min: 0, bonus: 0 }, // 数值：min=所需任务点，bonus=成功率加成（0.02 = +2%）
  { id: "novice", name: "初出茅庐", min: 100, bonus: 0.02 },
  { id: "adept", name: "老手", min: 300, bonus: 0.05 },
  { id: "famous", name: "有名有姓", min: 600, bonus: 0.08 },
  { id: "legend", name: "活着的传说", min: 1000, bonus: 0.12 },
];

// 按任务点算当前称号
export function titleOf(points) {
  let cur = TITLES[0];
  for (const t of TITLES) {
    if (points >= t.min) cur = t;
  }
  return cur;
}

// 下一个称号（用来显示"还差多少点"），已经最高就返回 null
export function nextTitle(points) {
  for (const t of TITLES) {
    if (points < t.min) return t;
  }
  return null;
}

// ============================================================
// 榜单：从所有玩家的真实数据里现算，不写死
// 只要有人完成任务，榜单就会自己变
// ============================================================

import { FACTIONS } from "./world";

// 把档案里的所有玩家整理成一张表
export function listPlayers(store) {
  const out = [];
  for (const user of Object.values(store.users || {})) {
    const ch = user.character;
    if (!ch) continue; // 还没造角色的不算
    const city = FACTIONS.find((f) => f.id === ch.faction)?.name || "未入阵营";
    out.push({
      phone: user.phone, // 用来标出"你"
      name: ch.name,
      race: ch.raceName,
      city,
      points: user.stats?.points || 0, // 数值：任务点
      gold: user.stats?.gold || 0, // 数值：金币
    });
  }
  return out;
}

// 生成三张榜（血榜暂时留空，等暗杀系统做完再接）
export function buildBoards(store) {
  const players = listPlayers(store);

  const points = [...players].sort((a, b) => b.points - a.points); // 按任务点从高到低
  const gold = [...players].sort((a, b) => b.gold - a.gold); // 按金币从高到低

  return {
    points,
    gold,
    blood: [], // 文案占位：还没有人能上血榜
    total: players.length,
  };
}

// 找"我"在榜上第几名（从 1 开始）；不在榜上返回 null
export function rankOf(list, phone) {
  const i = list.findIndex((p) => p.phone === phone);
  return i === -1 ? null : i + 1;
}

// ============================================================
// 赛季结算：一个赛季结束（90 天）时，结榜、发通知、重置
// 首页每次打开会检查一次；后台也可以手动结算
// ============================================================

import { currentSeason } from "./world";
import { pushMail } from "./mail";

function settledSeasonOf(world) {
  return typeof world.settledSeason === "number" ? world.settledSeason : 1;
}

export function settleSeason(store, { force = false } = {}) {
  const current = currentSeason(store.world);
  const settled = settledSeasonOf(store.world);

  if (!force && current <= settled) return false;

  const seasonNo = force ? current : settled;

  const players = Object.values(store.users || {}).filter((u) => u.character);
  const ranked = [...players]
    .sort((a, b) => (b.stats?.points || 0) - (a.stats?.points || 0))
    .slice(0, 3)
    .map((u, i) => ({
      rank: i + 1,
      name: u.character.name,
      points: u.stats?.points || 0,
      gold: u.stats?.gold || 0,
    }));

  if (!Array.isArray(store.hallOfFame)) store.hallOfFame = [];
  if (!store.hallOfFame.some((h) => h.season === seasonNo)) {
    store.hallOfFame.push({ season: seasonNo, at: Date.now(), top: ranked });
    if (store.hallOfFame.length > 20) store.hallOfFame = store.hallOfFame.slice(-20);
  }

  const champion = ranked[0]?.name || "没有人";

  for (const u of Object.values(store.users || {})) {
    if (!u.stats) continue;
    u.stats.points = 0; // 任务点清零，新赛季重新排
    u.stats.ap = 20; // 行动点重置
    u.wanted = 0; // 赛季大赦：通缉清零
    u.quests = {}; // 任务清空
    pushMail(u, {
      from: "system",
      fromName: "城邦议会",
      subject: `第 ${seasonNo} 赛季结束了`,
      body: `第 ${seasonNo} 赛季到此为止。\n\n这一季站在最上面的是：${champion}。\n\n任务点已经清零，通缉一并赦免，行动点重置。新的一季从现在开始——名字还在榜上的，才算真的活过。`,
      tag: `season_end_${seasonNo}`,
    });
  }

  store.world.settledSeason = current;
  return true;
}

// 管理员手动结算：不管时间到没到，直接结这一季
export function forceSettle(store) {
  return settleSeason(store, { force: true });
}

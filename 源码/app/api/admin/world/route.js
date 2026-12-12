import { cookies } from "next/headers";
import { pullStore, readStore, writeStore } from "../../../../lib/store";
import { ADMIN_COOKIE, isAdmin } from "../../../../lib/admin";
import { DAYS_PER_YEAR, currentYear } from "../../../../lib/world";
import { forceSettle } from "../../../../lib/season";

export async function POST(req) {
  const jar = await cookies();
  if (!isAdmin(jar.get(ADMIN_COOKIE)?.value)) {
    return Response.json({ error: "不是管理员" }, { status: 401 });
  }

  const body = await req.json();
  await pullStore(); const store = readStore();

  if (body.action === "advance") {
    // 数值：一次最多推进 100 年，防止手滑
    const years = Math.min(100, Math.max(1, Math.floor(Number(body.years) || 1)));
    store.world.offset = (store.world.offset || 0) + years;
  } else if (body.action === "speed") {
    const s = Number(body.daysPerYear);
    if (!(s > 0 && s <= 365)) {
      return Response.json({ error: "流速要在 0 到 365 之间" }, { status: 400 });
    }
    store.world.daysPerYear = s;
  } else if (body.action === "season") {
    store.world.season = Math.max(1, Math.floor(Number(body.season) || 1));
  } else if (body.action === "settle") {
    const done = forceSettle(store);
    if (!done) return Response.json({ error: "没有可结算的赛季" }, { status: 400 });
  } else if (body.action === "progress") {
    // 数值：直接设定全服世界进度 0–100（调试/推进剧情用）
    const v = Number(body.progress);
    if (!(v >= 0 && v <= 100)) {
      return Response.json({ error: "世界进度要在 0–100 之间" }, { status: 400 });
    }
    store.world.progress = Math.round(v);
  } else {
    return Response.json({ error: "不认识这个操作" }, { status: 400 });
  }

  await writeStore(store);
  return Response.json({
    ok: true,
    year: currentYear(store.world),
    season: store.world.season || 1,
    daysPerYear: store.world.daysPerYear || DAYS_PER_YEAR,
    progress: store.world.progress || 0,
  });
}

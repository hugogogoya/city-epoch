import { cookies } from "next/headers";
import { pullStore, readStore, writeStore } from "../../../../lib/store";
import { ADMIN_COOKIE, isAdmin } from "../../../../lib/admin";
import { ensureStats } from "../../../../lib/quests";

export async function PATCH(req) {
  const jar = await cookies();
  if (!isAdmin(jar.get(ADMIN_COOKIE)?.value)) {
    return Response.json({ error: "不是管理员" }, { status: 401 });
  }

  const body = await req.json();
  const phone = String(body.phone || "");
  await pullStore(); const store = readStore();
  const user = store.users[phone];
  if (!user || !user.character) {
    return Response.json({ error: "没有这个玩家" }, { status: 404 });
  }

  const stats = ensureStats(user);

  // 只接受 0 以上的整数，防止写进负数或小数
  function num(v, min, max) {
    const n = Number(v);
    if (!Number.isFinite(n)) return null;
    const i = Math.floor(n);
    if (i < min || i > max) return null;
    return i;
  }

  const gold = num(body.gold, 0, 99999999);
  const points = num(body.points, 0, 99999999);
  const ap = num(body.ap, 0, 999);

  if (gold === null || points === null || ap === null) {
    return Response.json({ error: "数值要是 0 以上的整数" }, { status: 400 });
  }

  stats.gold = gold;
  stats.points = points;
  stats.ap = ap;
  stats.apAt = Date.now(); // 改完行动点后从此刻重新计时，避免又自动补一次

  await writeStore(store);
  return Response.json({ ok: true });
}

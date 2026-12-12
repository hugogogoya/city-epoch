import { cookies } from "next/headers";
import { pullStore, readStore, writeStore, getSessionPhone } from "../../../lib/store";
import { COOKIE } from "../../../lib/world";
import { ensureStats } from "../../../lib/quests";
import { wantedLevel, washCost, WANTED_NAMES } from "../../../lib/darknet";

// 洗白：花金币把通缉等级降下来。一次只降一级。
export async function POST(req) {
  const jar = await cookies();
  await pullStore(); const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) return Response.json({ error: "没有登录" }, { status: 401 });

  const store = readStore();
  const user = store.users[phone];
  if (!user?.character) return Response.json({ error: "还没有角色" }, { status: 404 });

  const stats = ensureStats(user);
  const level = wantedLevel(user);

  if (level === 0) {
    return Response.json({ error: "你身上没有通缉" }, { status: 400 });
  }

  const cost = washCost(user);
  if (stats.gold < cost) {
    return Response.json({ error: `罚金不够，需要 ${cost} 金` }, { status: 400 });
  }

  stats.gold -= cost;
  user.wanted = level - 1;
  await writeStore(store);

  return Response.json({
    ok: true,
    gold: stats.gold,
    wanted: user.wanted,
    wantedName: WANTED_NAMES[user.wanted],
  });
}

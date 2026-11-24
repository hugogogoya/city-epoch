import { cookies } from "next/headers";
import { readStore, writeStore, getSessionPhone } from "../../../../lib/store";
import { COOKIE, currentYear } from "../../../../lib/world";

// 仅用于开发演示：让世界之年往前走一年，方便测试 16 岁解锁阵营。
export async function POST() {
  const jar = await cookies();
  const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) return Response.json({ error: "没有登录" }, { status: 401 });

  const store = readStore();
  store.world.offset = (store.world.offset || 0) + 1;
  writeStore(store);

  return Response.json({ ok: true, year: currentYear(store.world) });
}

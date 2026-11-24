import { cookies } from "next/headers";
import { readStore, writeStore, getSessionPhone } from "../../../../lib/store";
import { COOKIE, currentYear } from "../../../../lib/world";

// 仅用于开发演示：让世界之年往前走 N 年（默认 1），方便测试成年解锁。
export async function POST(req) {
  const jar = await cookies();
  const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) return Response.json({ error: "没有登录" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const years = Math.min(50, Math.max(1, Number(body.years) || 1));

  const store = readStore();
  store.world.offset = (store.world.offset || 0) + years;
  writeStore(store);

  return Response.json({ ok: true, year: currentYear(store.world) });
}

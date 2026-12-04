import { cookies } from "next/headers";
import { pullStore, readStore, getSessionPhone } from "../../../lib/store";
import { COOKIE, currentYear } from "../../../lib/world";

export async function GET() {
  const jar = await cookies();
  const phone = getSessionPhone(jar.get(COOKIE)?.value);

  if (!phone) return Response.json({ user: null });

  await pullStore(); const store = readStore();
  const user = store.users[phone];

  return Response.json({
    user: { phone, character: user?.character ?? null },
    world: { year: currentYear(store.world), era: "德里纪元" },
  });
}

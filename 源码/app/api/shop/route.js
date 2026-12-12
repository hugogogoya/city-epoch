import { cookies } from "next/headers";
import { pullStore, readStore, writeStore, getSessionPhone } from "../../../lib/store";
import { COOKIE } from "../../../lib/world";
import { ensureStats } from "../../../lib/quests";
import { ITEM_MAP, SLOTS, ownedOf, equippedOf } from "../../../lib/items";

export async function POST(req) {
  const jar = await cookies();
  await pullStore(); const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) return Response.json({ error: "没有登录" }, { status: 401 });

  const { action, itemId, slot } = await req.json();
  const store = readStore();
  const user = store.users[phone];
  const ch = user?.character;
  if (!ch) return Response.json({ error: "还没有角色" }, { status: 404 });

  const stats = ensureStats(user);
  const owned = ownedOf(user);
  const eq = equippedOf(user);

  if (action === "buy") {
    const item = ITEM_MAP[itemId];
    if (!item) return Response.json({ error: "没有这件装备" }, { status: 404 });
    if (owned.includes(item.id)) return Response.json({ error: "你已经有一件了" }, { status: 400 });
    if (stats.gold < item.price) {
      return Response.json({ error: `金币不够，还差 ${item.price - stats.gold}` }, { status: 400 });
    }
    stats.gold -= item.price;
    user.owned = [...owned, item.id];
    user.equipped = { ...eq, [item.slot]: item.id }; // 买完自动装到对应槽位
  } else if (action === "equip") {
    const item = ITEM_MAP[itemId];
    if (!item) return Response.json({ error: "没有这件装备" }, { status: 404 });
    if (!owned.includes(item.id)) return Response.json({ error: "你还没买这件" }, { status: 400 });
    user.equipped = { ...eq, [item.slot]: item.id };
  } else if (action === "unequip") {
    if (!SLOTS.includes(slot)) return Response.json({ error: "没有这个槽位" }, { status: 400 });
    const next = { ...eq };
    delete next[slot];
    user.equipped = next;
  } else {
    return Response.json({ error: "不认识这个操作" }, { status: 400 });
  }

  await writeStore(store);
  return Response.json({ ok: true, gold: stats.gold, owned: ownedOf(user), equipped: equippedOf(user) });
}

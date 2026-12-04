import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { pullStore, readStore, getSessionPhone } from "../../lib/store";
import { COOKIE, ATTRS } from "../../lib/world";
import { ensureStats } from "../../lib/quests";
import { ITEMS, SLOTS, ownedOf, equippedOf } from "../../lib/items";
import ShopList from "../../components/ShopList";

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const jar = await cookies();
  const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) redirect("/login");

  await pullStore(); const store = readStore();
  const user = store.users[phone];
  if (!user?.character) redirect("/create");

  const stats = ensureStats(user);

  return (
    <>
      <section className="hero" style={{ padding: "46px 0 10px" }}>
        <div className="kicker">行商</div>
        <h1 style={{ fontSize: 38 }}>能用金子换的东西</h1>
        <p className="lead">
          灰穹的商队在每个城邦之间来回跑。他们不问你从哪来，只问你带没带钱。
          买来的东西会直接装上，也可以随时换下来。
        </p>
      </section>

      <ShopList
        items={ITEMS}
        slots={SLOTS}
        attrs={user.character.attrs || {}} // 数值：建号时分配的六维（对比用）
        attrNames={ATTRS}
        owned={ownedOf(user)}
        equipped={equippedOf(user)}
        gold={stats.gold}
      />
    </>
  );
}

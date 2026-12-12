import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { pullStore, readStore, getSessionPhone } from "../../lib/store";
import { COOKIE, ATTRS } from "../../lib/world";
import { ITEMS, ownedOf, equippedOf } from "../../lib/items";
import InventoryBoard from "../../components/InventoryBoard";

export const dynamic = "force-dynamic";

export default async function BagPage() {
  const jar = await cookies();
  await pullStore(); const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) redirect("/login");

  const store = readStore();
  const user = store.users[phone];
  if (!user?.character) redirect("/create");

  return (
    <>
      <section className="hero" style={{ padding: "40px 0 8px" }}>
        <div className="kicker">随身</div>
        <h1 style={{ fontSize: 34 }}>背包与装备</h1>
        <p className="lead">
          三个槽位，装错了可以换。左键看属性，拖着换位置。
        </p>
      </section>

      <section className="section" style={{ marginTop: 4 }}>
        <InventoryBoard
          items={ITEMS}
          owned={ownedOf(user)}
          equipped={equippedOf(user)}
          attrs={user.character.attrs || {}}
          attrNames={ATTRS}
          character={{
            name: user.character.name,
            raceName: user.character.raceName,
            gender: user.character.gender,
            avatar: user.character.avatar,
          }}
        />
      </section>
    </>
  );
}

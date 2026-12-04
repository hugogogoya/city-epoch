import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { pullStore, readStore, getSessionPhone } from "../../lib/store";
import { COOKIE } from "../../lib/world";
import { FACTIONS } from "../../lib/world";
import { wantedLevel, WANTED_NAMES } from "../../lib/darknet";
import { npcById, npcForRace } from "../../lib/npcs";
import MailForm from "../../components/MailForm";

export const dynamic = "force-dynamic";

export default async function FriendsPage() {
  const jar = await cookies();
  await pullStore(); const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) redirect("/login");

  const store = readStore();
  const user = store.users[phone];
  if (!user?.character) redirect("/create");

  const npc = npcById(user.npcId) || npcForRace(user.character.race);

  // 除自己以外的所有角色
  const people = Object.values(store.users || {})
    .filter((u) => u.character && u.phone !== phone)
    .map((u) => ({
      phone: u.phone,
      name: u.character.name,
      race: u.character.raceName,
      city: FACTIONS.find((f) => f.id === u.character.faction)?.name || "未入阵营",
      points: u.stats?.points || 0,
      wanted: wantedLevel(u),
    }))
    .sort((a, b) => b.points - a.points);

  return (
    <>
      <section className="hero" style={{ padding: "46px 0 10px" }}>
        <div className="kicker">人</div>
        <h1 style={{ fontSize: 38 }}>你还认识谁</h1>
        <p className="lead">
          这座城里活着的名字都在这儿。认识的人不必多，但每一个人都记得住谁欠过他。
        </p>
      </section>

      <section className="section" style={{ marginTop: 8 }}>
        <div className="section-title">
          <h2>导师</h2>
          <span className="note">系统角色</span>
        </div>
        <div className="card npc-card">
          <img src={npc.avatar} alt="" width={56} height={56} />
          <div style={{ flex: 1 }}>
            <div className="npc-name">{npc.name}</div>
            <div className="npc-role">{npc.intro}</div>
          </div>
          <a href="/mail" className="btn-small ghost" style={{ textDecoration: "none" }}>
            看信
          </a>
        </div>
      </section>

      <section className="section">
        <div className="section-title">
          <h2>住在城里的人</h2>
          <span className="note">{people.length} 人</span>
        </div>

        {people.length === 0 ? (
          <div className="card">
            <p className="muted" style={{ margin: 0 }}>
              还没有别人。
            </p>
          </div>
        ) : (
          <div className="card">
            {people.map((p) => (
              <div className="friend-row" key={p.phone}>
                <span className="post-ava">{p.name.slice(0, 1)}</span>
                <span className="friend-main">
                  <b>{p.name}</b>
                  <span className="muted">
                    {p.race} · {p.city} · {p.points} 点
                  </span>
                </span>
                <span className={p.wanted > 0 ? "wanted-on" : "muted"}>
                  {WANTED_NAMES[p.wanted]}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <div className="section-title">
          <h2>写信</h2>
          <span className="note">会被记住</span>
        </div>
        <MailForm people={people} />
      </section>
    </>
  );
}

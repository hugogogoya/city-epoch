import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { pullStore, readStore, writeStore, getSessionPhone } from "../../lib/store";
import { COOKIE } from "../../lib/world";
import { mailsOf, markAllRead } from "../../lib/mail";
import { npcById, npcForRace } from "../../lib/npcs";

export const dynamic = "force-dynamic";

function ago(at) {
  const m = Math.floor((Date.now() - at) / 60000);
  if (m < 1) return "刚刚";
  if (m < 60) return `${m} 分钟前`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} 小时前`;
  return `${Math.floor(h / 24)} 天前`;
}

export default async function MailPage() {
  const jar = await cookies();
  await pullStore(); const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) redirect("/login");

  const store = readStore();
  const user = store.users[phone];
  if (!user?.character) redirect("/create");

  const mails = [...mailsOf(user)].reverse();

  // 进来就算读过
  if (markAllRead(user)) await writeStore(store);

  const npc = npcById(user.npcId) || npcForRace(user.character.race);

  return (
    <>
      <section className="hero" style={{ padding: "46px 0 10px" }}>
        <div className="kicker">邮箱</div>
        <h1 style={{ fontSize: 38 }}>写给{user.character.name}的信</h1>
        <p className="lead">
          这里只有两种信：一种来自你的导师，一种来自别的活人。
        </p>
      </section>

      <section className="section" style={{ marginTop: 8 }}>
        <div className="card npc-card">
          <img src={npc.avatar} alt="" width={56} height={56} />
          <div>
            <div className="npc-name">{npc.name}</div>
            <div className="npc-role">你的导师</div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-title">
          <h2>收件箱</h2>
          <span className="note">{mails.length} 封</span>
        </div>

        {mails.length === 0 ? (
          <div className="card">
            <p className="muted" style={{ margin: 0 }}>
              还没有信。去跟人打交道，信就会来。
            </p>
          </div>
        ) : (
          mails.map((m) => (
            <article className="card mail" key={m.id}>
              <div className="mail-head">
                <span className="mail-from">{m.fromName}</span>
                <span className="muted">{ago(m.at)}</span>
              </div>
              <div className="mail-subject">{m.subject}</div>
              <div className="mail-body">{m.body}</div>
            </article>
          ))
        )}
      </section>
    </>
  );
}

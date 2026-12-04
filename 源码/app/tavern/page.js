import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { pullStore, readStore, getSessionPhone } from "../../lib/store";
import { COOKIE } from "../../lib/world";
import TavernForm from "../../components/TavernForm";

export const dynamic = "force-dynamic";

// 文案：把时间戳翻成"刚刚 / N 分钟前"
function ago(at) {
  const m = Math.floor((Date.now() - at) / 60000);
  if (m < 1) return "刚刚";
  if (m < 60) return `${m} 分钟前`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} 小时前`;
  return `${Math.floor(h / 24)} 天前`;
}

export default async function TavernPage() {
  const jar = await cookies();
  await pullStore(); const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) redirect("/login");

  const store = readStore();
  const user = store.users[phone];
  if (!user?.character) redirect("/create");

  const messages = [...(store.messages || [])].reverse(); // 最新的在上面

  return (
    <>
      <section className="hero" style={{ padding: "46px 0 10px" }}>
        <div className="kicker">酒馆</div>
        <h1 style={{ fontSize: 38 }}>有人说话的地方</h1>
        <p className="lead">
          红名和白道在这里坐在同一张桌子上——因为酒馆只认钱，不认人。
          说什么都行，说过的话会被记住。
        </p>
      </section>

      <section className="section" style={{ marginTop: 8 }}>
        <TavernForm />
      </section>

      <section className="section">
        <div className="section-title">
          <h2>墙上的话</h2>
          <span className="note">{messages.length} 条</span>
        </div>

        {messages.length === 0 ? (
          <div className="card">
            <p className="muted" style={{ margin: 0 }}>
              还没有人说话。第一个开口的人，往往会被记住。
            </p>
          </div>
        ) : (
          <div className="card">
            {messages.map((m) => (
              <div className="msg" key={m.id}>
                <div className="msg-head">
                  <b>{m.name}</b>
                  <span className="muted"> {m.race} · {ago(m.at)}</span>
                </div>
                <div className="msg-body">{m.text}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

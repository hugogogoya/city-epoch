import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { readStore, getSessionPhone } from "../../lib/store";
import { COOKIE, ERA, ageOf, currentYear, FACTIONS } from "../../lib/world";
import { ensureStats, refillAp, AP_PER_DAY } from "../../lib/quests";
import FactionPicker from "../../components/FactionPicker";
import DevAdvance from "../../components/DevAdvance";

export const dynamic = "force-dynamic";

export default async function CharPage() {
  const jar = await cookies();
  const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) redirect("/login");

  const store = readStore();
  const user = store.users[phone];
  const ch = user?.character;
  if (!ch) redirect("/create");

  const year = currentYear(store.world);
  const age = ageOf(ch, store.world);
  const canJoin = age >= 16;
  const factionName = FACTIONS.find((f) => f.id === ch.faction)?.name || ch.faction;

  const stats = refillAp(user);
  const ap = canJoin ? stats.ap : 0;

  return (
    <>
      <section className="section" style={{ marginTop: 44 }}>
        <div className="card">
          <div className="char-head">
            <div className="avatar-box">
              <img src={ch.avatar} alt="" width={92} height={112} />
            </div>
            <div style={{ flex: 1 }}>
              <h2>{ch.name}</h2>
              <div className="meta">
                {ch.raceName} · {ch.gender} · {age} 岁
              </div>
              <div>
                <span className="pill">生于 {ERA} {ch.birthYear} 年 {ch.birthMonth} 月 {ch.birthDay} 日</span>
                {ch.faction ? (
                  <span className="pill pill-red">已入 {factionName}</span>
                ) : (
                  <span className="pill">尚未入阵营</span>
                )}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="muted">现在是</div>
              <div style={{ fontFamily: "KaiTi, serif", fontSize: 20 }}>
                {ERA} {year} 年
              </div>
              <a href="/api/auth/logout" className="link" style={{ fontSize: 12 }}>
                离开（退出登录）
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-title">
          <h2>阵营</h2>
          <span className="note">{canJoin ? "十六岁以后，你属于谁" : "还没到时候"}</span>
        </div>

        {canJoin ? (
          <div className="card">
            {ch.faction ? (
              <p style={{ margin: 0 }}>
                你现在是 <b>{factionName}</b> 的人。
              </p>
            ) : (
              <FactionPicker current={ch.faction} />
            )}
          </div>
        ) : (
          <div className="card lock">
            <div className="lock-mark">未</div>
            <div>
              <div className="lock-title">你才 {age} 岁，还进不了任何人的门。</div>
              <div className="lock-body">
                这个世界里，十六岁才算成年，才有资格选边站。还有 {16 - age} 年。
                <br />
                这段时间你可以到处走、到处看——但没有人会把活交给一个孩子。
              </div>
              <div className="age-track">
                <div className="age-fill" style={{ width: `${(age / 16) * 100}%` }} />
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="section">
        <div className="grid-3">
          <div className="card">
            <div className="board-title"><h3>行动点</h3><span>{ap} / {AP_PER_DAY}</span></div>
            <div className="ap-track">
              <div className="ap-fill" style={{ width: `${Math.min(100, (ap / AP_PER_DAY) * 100)}%` }} />
            </div>
            <p className="muted" style={{ marginTop: 12, marginBottom: 0 }}>
              {canJoin
                ? "每天恢复 20 点，最多攒到 60 点。攒着不打，也是一种打法。"
                : "成年后才开始恢复。现在你只是一个孩子。"}
            </p>
          </div>
          <div className="card">
            <div className="board-title"><h3>钱袋</h3><span>金</span></div>
            <div style={{ fontFamily: "KaiTi, serif", fontSize: 34, color: "var(--seal)" }}>
              {stats.gold}
            </div>
            <p className="muted" style={{ marginTop: 6, marginBottom: 0 }}>存款、装备与悬赏都从这里出。</p>
          </div>
          <div className="card">
            <div className="board-title"><h3>名望</h3><span>任务点</span></div>
            <div style={{ fontFamily: "KaiTi, serif", fontSize: 34, color: "var(--seal)" }}>
              {stats.points}
            </div>
            <p className="muted" style={{ marginTop: 6, marginBottom: 0 }}>
              任务点不会减少，它是你在这个世界留下的痕迹。
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="card">
          <div className="board-title"><h3>出生记录</h3><span>日志</span></div>
          <div className="log-item">
            <span className="t">{ERA} {ch.birthYear} 年 {ch.birthMonth} 月 {ch.birthDay} 日</span>
            你出生了。没有人知道你会成为什么样的人，包括你自己。
          </div>
          <div className="log-item">
            <span className="t">此刻</span>
            世界走到 {ERA} {year} 年，你 {age} 岁。
          </div>
        </div>
      </section>

      <section className="section">
        <div className="card">
          <p className="muted" style={{ margin: "0 0 10px" }}>
            演示用按钮：让世界往前跳（正式版不会有）。
          </p>
          <DevAdvance />
          <p className="muted" style={{ margin: "10px 0 0", fontSize: 12 }}>
            默认 1 个现实日 = 1 个世界年，明天你自然就 1 岁了。
          </p>
        </div>
      </section>
    </>
  );
}

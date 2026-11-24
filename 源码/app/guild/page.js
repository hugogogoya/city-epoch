import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readStore, getSessionPhone } from "../../lib/store";
import { COOKIE, currentYear } from "../../lib/world";
import { tasks } from "../../lib/data";
import { ensureQuests, refillAp, apCost, AP_PER_DAY } from "../../lib/quests";
import QuestCard from "../../components/QuestCard";
import DevAdvance from "../../components/DevAdvance";

export const dynamic = "force-dynamic";

export default async function GuildPage() {
  const jar = await cookies();
  const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) redirect("/login");

  const store = readStore();
  const user = store.users[phone];
  const ch = user?.character;
  if (!ch) redirect("/create");

  const age = currentYear(store.world) - ch.birthYear;
  const stats = refillAp(user);
  const quests = ensureQuests(user);

  const active = tasks.filter((t) => quests[t.id]?.status === "active");
  const open = tasks.filter((t) => !quests[t.id]);
  const done = tasks.filter((t) => quests[t.id]?.status === "done");

  return (
    <>
      <section className="hero" style={{ padding: "46px 0 16px" }}>
        <div className="kicker">冒险家工会</div>
        <h1 style={{ fontSize: 38 }}>本期委托</h1>
        <p className="lead">
          世界任务由城中议会在每周一贴出，阵营任务由各城邦的协会发布，私人委托谁都可以挂。
          接了活就要做完——工会有记性。
        </p>
      </section>

      <section className="section" style={{ marginTop: 10 }}>
        <div className="card stat-bar">
          <div className="stat-cell">
            <div className="stat-k">行动点</div>
            <div className="stat-v">{stats.ap} <span className="stat-sub">/ {AP_PER_DAY}</span></div>
            <div className="ap-track" style={{ marginTop: 6 }}>
              <div className="ap-fill" style={{ width: `${Math.min(100, (stats.ap / AP_PER_DAY) * 100)}%` }} />
            </div>
          </div>
          <div className="stat-cell">
            <div className="stat-k">金币</div>
            <div className="stat-v">{stats.gold}</div>
          </div>
          <div className="stat-cell">
            <div className="stat-k">任务点</div>
            <div className="stat-v">{stats.points}</div>
          </div>
          <div className="stat-cell">
            <div className="stat-k">进行中</div>
            <div className="stat-v">{active.length}</div>
          </div>
        </div>
      </section>

      {age < 16 ? (
        <section className="section">
          <div className="card lock">
            <div className="lock-mark">未</div>
            <div>
              <div className="lock-title">工会不收孩子。</div>
              <div className="lock-body">
                你才 {age} 岁。满十六岁才能接第一单悬赏——在那之前，先去看看这座城。
                <br />
                （这是演示用的按钮：让世界直接往前跳。）
              </div>
              <div style={{ marginTop: 16 }}>
                <DevAdvance />
              </div>
            </div>
          </div>
        </section>
      ) : (
        <>
          {active.length > 0 && (
            <section className="section">
              <div className="section-title">
                <h2>进行中</h2>
                <span className="note">做完才能接新的</span>
              </div>
              <div className="card">
                {active.map((t) => (
                  <QuestCard key={t.id} task={t} status="active" cost={apCost(t)} />
                ))}
              </div>
            </section>
          )}

          <section className="section">
            <div className="section-title">
              <h2>可接</h2>
              <span className="note">接取会立刻扣行动点</span>
            </div>
            <div className="card">
              {open.length === 0 ? (
                <p className="muted" style={{ margin: 0 }}>本期已经没有可接的活了。</p>
              ) : (
                open.map((t) => <QuestCard key={t.id} task={t} status="open" cost={apCost(t)} />)
              )}
            </div>
          </section>

          {done.length > 0 && (
            <section className="section">
              <div className="section-title">
                <h2>已完成</h2>
                <span className="note">工会有记录</span>
              </div>
              <div className="card">
                {done.map((t) => <QuestCard key={t.id} task={t} status="done" cost={apCost(t)} />)}
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
}

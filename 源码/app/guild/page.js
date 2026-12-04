import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { pullStore, readStore, getSessionPhone } from "../../lib/store";
import { COOKIE, currentYear, ADULT_AGE } from "../../lib/world";
import { tasks } from "../../lib/data";
import { ensureQuests, refillAp, apCost, AP_PER_DAY, TASK_REFRESH_HOURS } from "../../lib/quests";
import QuestCard from "../../components/QuestCard";
import { effectiveAttrs } from "../../lib/items";
import { titleOf } from "../../lib/titles";
import { todayEvent, stageOf } from "../../lib/worldState";

export const dynamic = "force-dynamic";

export default async function GuildPage() {
  const jar = await cookies();
  const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) redirect("/login");

  await pullStore(); const store = readStore();
  const user = store.users[phone];
  const ch = user?.character;
  if (!ch) redirect("/create");

  const age = currentYear(store.world) - ch.birthYear; // 当前年龄
  const stats = refillAp(user); // 顺便结算今天的行动点
  const quests = ensureQuests(user);
  const title = titleOf(stats.points); // 当前称号（给成功率加成）
  const eff = effectiveAttrs(ch, user); // 六维 + 装备加成
  const ev = todayEvent(); // 全服今天的随机事件
  const progress = store.world.progress || 0; // 全服世界进度
  const stage = stageOf(progress);

  // 按状态分成三组：进行中 / 可接 / 已完成
  const active = tasks.filter((t) => quests[t.id]?.status === "active");
  const open = tasks.filter((t) => !quests[t.id]);
  const done = tasks.filter((t) => quests[t.id]?.status === "done");

  return (
    <>
      <section className="hero" style={{ padding: "46px 0 16px" }}>
        <div className="kicker">冒险家工会</div>
        <h1 style={{ fontSize: 38 }}>本期委托</h1>
        <p className="lead">
          {TASK_REFRESH_HOURS} 小时换一批。世界任务由城中议会贴出，阵营任务由各城邦的协会发布，
          私人委托谁都可以挂。接了活就要做完——工会有记性，但工会也会忘事。
        </p>
      </section>

      {/* ---------- 顶部数值条 ---------- */}
      <section className="section" style={{ marginTop: 10 }}>
        <div className="card stat-bar">
          <div className="stat-cell">
            <div className="stat-k">行动点</div>
            <div className="stat-v">
              {stats.ap} <span className="stat-sub">/ {AP_PER_DAY}</span>
            </div>
            <div className="ap-track" style={{ marginTop: 6 }}>
              <div
                className="ap-fill"
                style={{ width: `${Math.min(100, (stats.ap / AP_PER_DAY) * 100)}%` }}
              />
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

      {/* ---------- 今日事件（全服同一条） ---------- */}
      <section className="section" style={{ marginTop: 14 }}>
        <div className="card event-card">
          <div className="event-tag">今日 · {ev.title}</div>
          <div className="event-desc">{ev.desc}</div>
          <div className="event-effect">
            对「{ev.target === "全部" ? "所有任务" : ev.target + "任务"}」的成功率{" "}
            <b>
              {ev.chance > 0
                ? `+${Math.round(ev.chance * 100)}%`
                : `${Math.round(ev.chance * 100)}%`}
            </b>
            <span className="muted">
              　·　世界进度 {Math.round(progress)}%（{stage.name}）
            </span>
          </div>
        </div>
      </section>

      {age < ADULT_AGE ? (
        /* ---------- 未成年：工会不接 ---------- */
        <section className="section">
          <div className="card lock">
            <div className="lock-mark">未</div>
            <div>
              <div className="lock-title">工会不收孩子。</div>
              <div className="lock-body">
                你才 {age} 岁。满 {ADULT_AGE} 岁才能接第一单悬赏。
                <br />
                世界时间是全服共用的，没有谁能替自己多活一年——在这之前，先去看看这座城。
              </div>
              <div className="age-track">
                <div
                  className="age-fill"
                  style={{ width: `${(age / ADULT_AGE) * 100}%` }}
                />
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
                <span className="note">交付或放弃掉，才能接新的</span>
              </div>
              <div className="card">
                {active.map((t) => (
                  <QuestCard key={t.id} task={t} status="active" cost={apCost(t)} attrs={eff} titleBonus={title.bonus} event={ev} points={stats.points} progress={progress} />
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
                <p className="muted" style={{ margin: 0 }}>
                  本期已经没有可接的活了。
                </p>
              ) : (
                open.map((t) => <QuestCard key={t.id} task={t} status="open" cost={apCost(t)} attrs={eff} titleBonus={title.bonus} event={ev} points={stats.points} progress={progress} />)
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
                {done.map((t) => (
                  <QuestCard key={t.id} task={t} status="done" cost={apCost(t)} attrs={eff} titleBonus={title.bonus} event={ev} points={stats.points} progress={progress} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
}

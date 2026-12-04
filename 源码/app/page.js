import Link from "next/link";
import { cookies } from "next/headers";
import { readStore, getSessionPhone } from "../lib/store";
import { buildBoards, rankOf } from "../lib/boards";
import { COOKIE, ERA, currentYear, currentSeason, ageOf } from "../lib/world";
import { worldEvent, cities } from "../lib/data";
import { stageOf, nextStageOf, todayEvent } from "../lib/worldState";

export const dynamic = "force-dynamic"; // 每次打开都重新算榜单，不用缓存

// 一张榜单卡：rows 是已经排好序的玩家，最多显示 5 行
function Board({ title, note, rows, me, unit }) {
  return (
    <div className="card">
      <div className="board-title">
        <h3>{title}</h3>
        <span>{note}</span>
      </div>

      {rows.length === 0 ? (
        <p className="muted" style={{ margin: "10px 0 0" }}>
          还没有人上榜。
        </p>
      ) : (
        <table>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.phone} className={r.phone === me ? "me-row" : ""}>
                <td className="rank">{i + 1}</td>
                <td>
                  {r.name}
                  <div className="muted">
                    {r.race} · {r.city}
                  </div>
                </td>
                <td className="num">
                  {r.value.toLocaleString()}
                  {unit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default async function Home() {
  const jar = await cookies();
  const phone = getSessionPhone(jar.get(COOKIE)?.value);
  const store = readStore();
  const year = currentYear(store.world);
  const season = currentSeason(store.world); // 数值：现在是第几赛季
  const progress = store.world.progress || 0; // 数值：全服世界进度 0–100
  const stage = stageOf(progress); // 当前阶段
  const nextStage = nextStageOf(progress); // 下一个阶段
  const ev = todayEvent(); // 今日事件

  const boards = buildBoards(store);
  const myPoints = rankOf(boards.points, phone);
  const myGold = rankOf(boards.gold, phone);
  const meChar = phone ? store.users[phone]?.character : null;
  const meStats = phone ? store.users[phone]?.stats : null;

  // 任务点榜 / 财富榜：取前 5 名，并把名字里的数值换成对应的分数
  const topPoints = boards.points.slice(0, 5).map((p) => ({ ...p, value: p.points }));
  const topGold = boards.gold.slice(0, 5).map((p) => ({ ...p, value: p.gold }));

  // ---------- 新手引导：四件事，做完就自动消失 ----------
  const myMsgs = (store.messages || []).some((m) => m.phone === phone);
  const myOwned = (store.users[phone]?.owned || []).length;
  const steps = [
    { done: Boolean(meChar?.faction), text: "在角色页选一个阵营", href: "/char" },
    { done: (meStats?.points || 0) > 0, text: "在工会完成第一个任务", href: "/guild" },
    { done: myOwned > 0, text: "在行商买第一件装备", href: "/shop" },
    { done: myMsgs, text: "去酒馆说一句话", href: "/tavern" },
  ];
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <>
      {/* ---------- 本期世界事件（文案在 lib/data.js 的 worldEvent） ---------- */}
      <section className="hero">
        <div className="kicker">
          {worldEvent.period}　·　还剩 {worldEvent.daysLeft} 天
        </div>
        <h1>{worldEvent.title}</h1>
        <div className="sub">本期世界事件</div>
        <p className="lead">{worldEvent.lead}</p>
        <p className="ask">{worldEvent.ask}</p>
        <div className="rule">悬赏　·　暗网　·　红名</div>
      </section>

      {/* ---------- 新手引导（四件事做完就消失） ---------- */}
      {doneCount < 4 && (
        <section className="section" style={{ marginTop: 22 }}>
          <div className="card guide-card">
            <div className="board-title">
              <h3>从这里开始</h3>
              <span>
                {doneCount} / {steps.length}
              </span>
            </div>

            {steps.map((s) => (
              <a
                key={s.text}
                href={s.href}
                className={s.done ? "guide-step done" : "guide-step"}
              >
                <span className="guide-dot">{s.done ? "✓" : "○"}</span>
                <span className="guide-text">{s.text}</span>
                <span className="guide-go">{s.done ? "" : "→"}</span>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* ---------- 世界的进展（全服共享） ---------- */}
      <section className="section" style={{ marginTop: 26 }}>
        <div className="card">
          <div className="board-title">
            <h3>世界的进展</h3>
            <span>
              {Math.round(progress)}% · {stage.name}
            </span>
          </div>

          <div className="world-track">
            <div className="world-fill" style={{ width: `${Math.min(100, progress)}%` }} />
          </div>

          <p className="world-text">{stage.text}</p>

          <p className="muted" style={{ margin: "8px 0 0", fontSize: 12.5 }}>
            {nextStage
              ? `再有 ${Math.ceil(nextStage.at - progress)} 点，会进入「${nextStage.name}」`
              : "这一期已经走到头了"}
            　·　完成「世界任务」可以推进它，所有人都算数。
          </p>

          <p className="muted" style={{ margin: "6px 0 0", fontSize: 12.5 }}>
            今日之事：<b style={{ color: "var(--seal)" }}>{ev.title}</b> —— {ev.desc}
          </p>
        </div>
      </section>

      {/* ---------- 我的战绩 ---------- */}
      <section className="section" style={{ marginTop: 26 }}>
        <div className="card stat-bar">
          <div className="stat-cell">
            <div className="stat-k">你是</div>
            <div className="stat-v" style={{ fontSize: 20 }}>
              {meChar ? meChar.name : "还没有角色"}
            </div>
          </div>
          <div className="stat-cell">
            <div className="stat-k">年龄</div>
            <div className="stat-v">
              {meChar ? ageOf(meChar, store.world) : "—"} <span className="stat-sub">岁</span>
            </div>
          </div>
          <div className="stat-cell">
            <div className="stat-k">任务点排名</div>
            <div className="stat-v">
              {myPoints ? `第 ${myPoints} 名` : "未上榜"}
              <span className="stat-sub"> / {boards.total} 人</span>
            </div>
          </div>
          <div className="stat-cell">
            <div className="stat-k">财富排名</div>
            <div className="stat-v">{myGold ? `第 ${myGold} 名` : "未上榜"}</div>
          </div>
        </div>
      </section>

      {/* ---------- 三张榜 ---------- */}
      <section className="section">
        <div className="grid-3">
          <Board title="任务点榜" note="累计" rows={topPoints} me={phone} unit="" />
          <Board title="财富榜" note="金" rows={topGold} me={phone} unit=" 金" />

          <div className="card">
            <div className="board-title">
              <h3>血榜</h3>
              <span>通缉</span>
            </div>
            {boards.blood.length === 0 ? (
              <p className="muted" style={{ margin: "10px 0 0" }}>
                还没有人被悬赏。等第一单暗杀落地，这里就会有人。
              </p>
            ) : (
              <table>
                <tbody>
                  {boards.blood.slice(0, 5).map((p, i) => (
                    <tr key={p.phone} className={p.phone === phone ? "me-row" : ""}>
                      <td className="rank">{i + 1}</td>
                      <td>
                        {p.name}
                        <div className="muted">
                          {p.wantedName} · {p.city}
                        </div>
                      </td>
                      <td className="num">{p.wanted} 级</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </section>

      {/* ---------- 四座城邦（内容在 lib/data.js 的 cities） ---------- */}
      <section className="section">
        <div className="section-title">
          <h2>四座城邦</h2>
          <span className="note">
            第 {season} 赛季 · {ERA} {year} 年
          </span>
        </div>
        <div className="grid-4">
          {cities.map((c) => (
            <Link
              key={c.id}
              href="/cities"
              className="card city"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <div className={`tone tone-${c.tone}`} />
              <h3>{c.name}</h3>
              <div className="sub">{c.sub}</div>
              <p className="tagline" style={{ fontSize: 14 }}>
                {c.tagline}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- 开发进度 ---------- */}
      <section className="section">
        <div className="section-title">
          <h2>开发进度</h2>
          <span className="note">每推进一步就换一次</span>
        </div>
        <div className="steps">
          <div className="step done">
            <div className="no">步骤一</div>
            <div className="tt">能看的骨架</div>
            <div className="st">已完成</div>
          </div>
          <div className="step done">
            <div className="no">步骤二</div>
            <div className="tt">密码门与角色</div>
            <div className="st">已完成</div>
          </div>
          <div className="step done">
            <div className="no">步骤三</div>
            <div className="tt">接任务</div>
            <div className="st">已完成</div>
          </div>
          <div className="step done">
            <div className="no">步骤四</div>
            <div className="tt">真实榜单</div>
            <div className="st">已完成 · 你正在看</div>
          </div>
          <div className="step">
            <div className="no">步骤五</div>
            <div className="tt">暗网与暗杀</div>
            <div className="st">待开始</div>
          </div>
        </div>
      </section>
    </>
  );
}

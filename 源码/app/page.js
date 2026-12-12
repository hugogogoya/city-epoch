import Link from "next/link";
import { cookies } from "next/headers";
import { pullStore, readStore, writeStore, getSessionPhone } from "../lib/store";
import { settleSeason } from "../lib/season";
import { syncGuideMails } from "../lib/guide";
import { buildBoards, rankOf } from "../lib/boards";
import { COOKIE, ERA, currentYear, currentSeason, ageOf } from "../lib/world";
import { worldEvent } from "../lib/data";
import { stageOf, nextStageOf, todayEvent } from "../lib/worldState";
import { titleOf } from "../lib/titles";
import { wantedLevel, WANTED_NAMES, darknetOpen } from "../lib/darknet";

export const dynamic = "force-dynamic";

// 文案：把时间戳翻成"刚刚 / 3 分钟前"
function ago(at) {
  const m = Math.floor((Date.now() - at) / 60000);
  if (m < 1) return "刚刚";
  if (m < 60) return `${m} 分钟前`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} 小时前`;
  return `${Math.floor(h / 24)} 天前`;
}

// 侧栏用的小榜单
function MiniBoard({ title, rows, me, unit, empty }) {
  return (
    <div className="card side-card">
      <div className="side-title">{title}</div>
      {rows.length === 0 ? (
        <p className="muted" style={{ margin: "8px 0 0", fontSize: 12.5 }}>{empty}</p>
      ) : (
        <ol className="mini-list">
          {rows.map((r, i) => (
            <li key={r.phone} className={r.phone === me ? "on" : ""}>
              <span className="mini-rank">{i + 1}</span>
              <span className="mini-name">{r.name}</span>
              <span className="mini-val">
                {r.value.toLocaleString()}
                {unit}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default async function Home() {
  const jar = await cookies();
  await pullStore(); const phone = getSessionPhone(jar.get(COOKIE)?.value);
  const store = readStore();

  // 每次打开首页：检查赛季是否该结算、导师是否有新信
  const settled = settleSeason(store);
  const guided = phone ? syncGuideMails(store.users[phone], store) : false;
  if (settled || guided) await writeStore(store);

  const year = currentYear(store.world);
  const season = currentSeason(store.world);
  const progress = store.world.progress || 0;
  const stage = stageOf(progress);
  const nextStage = nextStageOf(progress);
  const ev = todayEvent();

  const boards = buildBoards(store);
  const meChar = phone ? store.users[phone]?.character : null;
  const meStats = phone ? store.users[phone]?.stats : null;
  const meWanted = phone ? wantedLevel(store.users[phone]) : 0;
  const meTitle = titleOf(meStats?.points || 0);

  const topPoints = boards.points.slice(0, 5).map((p) => ({ ...p, value: p.points }));
  const topGold = boards.gold.slice(0, 5).map((p) => ({ ...p, value: p.gold }));

  const messages = [...(store.messages || [])].reverse(); // 最新的在上面
  const latest = messages.slice(0, 6);

  // 新手引导：四件事
  const myOwned = (phone && store.users[phone]?.owned?.length) || 0;
  const steps = [
    { done: Boolean(meChar?.faction), text: "选一个阵营", href: "/char" },
    { done: (meStats?.points || 0) > 0, text: "完成第一个任务", href: "/guild" },
    { done: myOwned > 0, text: "买第一件装备", href: "/shop" },
    { done: messages.some((m) => m.phone === phone), text: "去酒馆说一句", href: "/tavern" },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const darkOpen = darknetOpen(store.users[phone] || {});

  return (
    <>
      {/* ================= 顶部标题条 ================= */}
      <section className="forum-banner">
        <div>
          <div className="kicker">
            {ERA} {year} 年　·　第 {season} 赛季
          </div>
          <h1 className="forum-title">城邦纪元</h1>
          <div className="forum-sub">悬赏　·　暗网　·　红名　·　一座会变的城</div>
        </div>

        <div className="banner-today">
          <div className="banner-today-k">今日之事</div>
          <div className="banner-today-t">{ev.title}</div>
          <div className="banner-today-d">{ev.desc}</div>
        </div>
      </section>

      {/* ================= 三栏 ================= */}
      <div className="forum">
        {/* ---------- 左栏：排行榜 ---------- */}
        <aside className="col-side">
          <MiniBoard title="任务点榜" rows={topPoints} me={phone} unit="" empty="还没有人上榜" />
          <MiniBoard title="财富榜" rows={topGold} me={phone} unit=" 金" empty="还没有人上榜" />
        </aside>

        {/* ---------- 中栏：正文 ---------- */}
        <main className="col-main">
          {/* 置顶帖 = 本期赛季主题 */}
          <article className="card pinned">
            <div className="pinned-tag">置顶 · 本期赛季主题</div>
            <h2 className="pinned-title">{worldEvent.title}</h2>
            <p className="pinned-lead">{worldEvent.lead}</p>

            <div className="world-track">
              <div className="world-fill" style={{ width: `${Math.min(100, progress)}%` }} />
            </div>

            <div className="pinned-foot">
              <span>
                世界进度 {Math.round(progress)}%　·　{stage.name}
              </span>
              <span className="muted">
                {nextStage
                  ? `再有 ${Math.ceil(nextStage.at - progress)} 点进入「${nextStage.name}」`
                  : "这一期已走到头"}
              </span>
            </div>
            <p className="pinned-text">{stage.text}</p>
          </article>

          {/* 版块导航 */}
          <section className="board-grid">
            <Link href="/guild" className="board-card">
              <span className="board-seal">工</span>
              <span className="board-name">冒险家工会</span>
              <span className="board-desc">接活、交货、攒任务点</span>
            </Link>
            <Link href="/shop" className="board-card">
              <span className="board-seal">商</span>
              <span className="board-name">行商</span>
              <span className="board-desc">十件装备，三个槽位</span>
            </Link>
            <Link href="/tavern" className="board-card">
              <span className="board-seal">酒</span>
              <span className="board-name">酒馆</span>
              <span className="board-desc">{messages.length} 条留言</span>
            </Link>
            <Link href="/char" className="board-card">
              <span className="board-seal">我</span>
              <span className="board-name">我的角色</span>
              <span className="board-desc">六维、称号、装备</span>
            </Link>
            <Link href="/cities" className="board-card">
              <span className="board-seal">城</span>
              <span className="board-name">四座城邦</span>
              <span className="board-desc">灰穹 · 熔巷 · 银狮庭 · 德维里亚</span>
            </Link>
            <Link href="/darknet" className={darkOpen ? "board-card" : "board-card dim"}>
              <span className="board-seal">幽</span>
              <span className="board-name">幽巷</span>
              <span className="board-desc">{darkOpen ? "有引荐，进得去" : "？"}</span>
            </Link>
          </section>

          {/* 酒馆最新 */}
          <section className="card feed">
            <div className="feed-head">
              <h3>酒馆 · 最新</h3>
              <Link href="/tavern" className="link" style={{ fontSize: 12 }}>
                去说一句 →
              </Link>
            </div>

            {latest.length === 0 ? (
              <p className="muted" style={{ margin: "10px 0 0" }}>
                还没有人说话。第一个开口的人会被记住。
              </p>
            ) : (
              latest.map((m) => (
                <div className="post" key={m.id}>
                  <div className="post-ava">{m.name.slice(0, 1)}</div>
                  <div className="post-main">
                    <div className="post-head">
                      <b>{m.name}</b>
                      <span className="muted">
                        {m.race} · {ago(m.at)}
                      </span>
                    </div>
                    <div className="post-body">{m.text}</div>
                  </div>
                </div>
              ))
            )}
          </section>

          {/* 通缉榜 */}
          <section className="card feed">
            <div className="feed-head">
              <h3>通缉</h3>
              <span className="muted" style={{ fontSize: 12 }}>
                {boards.blood.length} 人在榜
              </span>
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
          </section>
        </main>

        {/* ---------- 右栏：我的状态 ---------- */}
        <aside className="col-side">
          <div className="card side-card me-card">
            <div className="side-title">我</div>
            {meChar ? (
              <>
                <div className="me-name">{meChar.name}</div>
                <div className="me-meta">
                  {meChar.raceName} · {ageOf(meChar, store.world)} 岁 ·{" "}
                  {meChar.faction ? "已入阵营" : "未入阵营"}
                </div>
                <div className="me-stats">
                  <span>金币 {meStats?.gold ?? 0}</span>
                  <span>任务点 {meStats?.points ?? 0}</span>
                </div>
                <div className="me-stats">
                  <span>称号 {meTitle.name}</span>
                  <span className={meWanted > 0 ? "wanted-on" : ""}>
                    通缉 {WANTED_NAMES[meWanted]}
                  </span>
                </div>
              </>
            ) : (
              <p className="muted" style={{ margin: "8px 0 0" }}>
                还没有角色。
              </p>
            )}
          </div>

          {doneCount < 4 && (
            <div className="card side-card">
              <div className="side-title">
                从这里开始　{doneCount}/{steps.length}
              </div>
              {steps.map((s) => (
                <Link
                  key={s.text}
                  href={s.href}
                  className={s.done ? "guide-step done" : "guide-step"}
                >
                  <span className="guide-dot">{s.done ? "✓" : "○"}</span>
                  <span className="guide-text" style={{ fontSize: 13 }}>
                    {s.text}
                  </span>
                </Link>
              ))}
            </div>
          )}

          <div className="card side-card">
            <div className="side-title">世界</div>
            <div className="world-track" style={{ margin: "10px 0" }}>
              <div className="world-fill" style={{ width: `${Math.min(100, progress)}%` }} />
            </div>
            <p className="muted" style={{ margin: 0, fontSize: 12.5 }}>
              {Math.round(progress)}% · {stage.name}
            </p>
            <p className="muted" style={{ margin: "6px 0 0", fontSize: 12.5 }}>
              今日：{ev.title}
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}

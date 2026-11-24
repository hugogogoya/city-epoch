import Link from "next/link";
import { worldEvent, boards, cities } from "../lib/data";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="kicker">{worldEvent.period}　·　还剩 {worldEvent.daysLeft} 天</div>
        <h1>{worldEvent.title}</h1>
        <div className="sub">本期世界事件</div>
        <p className="lead">{worldEvent.lead}</p>
        <p className="ask">{worldEvent.ask}</p>
        <div className="rule">悬赏　·　暗网　·　红名</div>
      </section>

      <section className="section">
        <div className="grid-3">
          <div className="card">
            <div className="board-title">
              <h3>任务点榜</h3>
              <span>累计</span>
            </div>
            <table>
              <tbody>
                {boards.points.map((r) => (
                  <tr key={r.rank}>
                    <td className="rank">{r.rank}</td>
                    <td>
                      {r.name}
                      <div className="muted">{r.race} · {r.city}</div>
                    </td>
                    <td className="num">{r.value.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card">
            <div className="board-title">
              <h3>血榜</h3>
              <span>通缉赏金</span>
            </div>
            <table>
              <tbody>
                {boards.blood.map((r) => (
                  <tr key={r.rank}>
                    <td className="rank">{r.rank}</td>
                    <td>
                      {r.name}
                      <div className="muted">{r.note}</div>
                    </td>
                    <td className="num">{r.value.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card">
            <div className="board-title">
              <h3>财富榜</h3>
              <span>金</span>
            </div>
            <table>
              <tbody>
                {boards.wealth.map((r) => (
                  <tr key={r.rank}>
                    <td className="rank">{r.rank}</td>
                    <td>
                      {r.name}
                      <div className="muted">{r.note}</div>
                    </td>
                    <td className="num">{r.value.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-title">
          <h2>四座城邦</h2>
          <span className="note">选一个落脚的地方</span>
        </div>
        <div className="grid-4">
          {cities.map((c) => (
            <Link key={c.id} href="/cities" className="card city" style={{ textDecoration: "none", color: "inherit" }}>
              <div className={`tone tone-${c.tone}`} />
              <h3>{c.name}</h3>
              <div className="sub">{c.sub}</div>
              <p className="tagline" style={{ fontSize: 14 }}>{c.tagline}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-title">
          <h2>开发进度</h2>
          <span className="note">这会一直留在这里，每推进一步就换一次</span>
        </div>
        <div className="steps">
          <div className="step done">
            <div className="no">步骤一</div>
            <div className="tt">能看的骨架</div>
            <div className="st">已完成 · 你看的就是它</div>
          </div>
          <div className="step">
            <div className="no">步骤二</div>
            <div className="tt">密码门与角色创建</div>
            <div className="st">下一步</div>
          </div>
          <div className="step">
            <div className="no">步骤三</div>
            <div className="tt">真数据库</div>
            <div className="st">待开始</div>
          </div>
          <div className="step">
            <div className="no">步骤四</div>
            <div className="tt">暗杀与红名</div>
            <div className="st">待开始</div>
          </div>
        </div>
      </section>
    </>
  );
}

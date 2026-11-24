import { tasks } from "../../lib/data";

export default function GuildPage() {
  return (
    <>
      <section className="hero" style={{ padding: "52px 0 20px" }}>
        <div className="kicker">冒险家工会</div>
        <h1 style={{ fontSize: 40 }}>本期委托</h1>
        <p className="lead">
          世界任务由城中议会在每周一贴出，阵营任务由各城邦的协会发布，私人委托谁都可以挂——
          只要付得起押金，和一颗不怕被记名字的心。
        </p>
      </section>

      <section className="section">
        <div className="card">
          {tasks.map((t) => (
            <div className="task" key={t.id}>
              <div className="seal">{t.seal}</div>
              <div>
                <h4>{t.title}</h4>
                <div className="meta">
                  <span className="tag">{t.kind}任务</span>
                  <span>{t.place}</span>
                  <span className="diff">难度 {"◆".repeat(t.diff)}{"◇".repeat(4 - t.diff)}</span>
                </div>
                <div className="desc">{t.desc}</div>
              </div>
              <div className="reward">
                <div className="gold">{t.reward} 金</div>
                <div className="pt">任务点 +{t.points}</div>
                <div className="left">剩余 {t.left}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="card">
          <p className="muted" style={{ margin: 0 }}>
            注：本期为演示数据，还不能接取。接取、消耗行动点、交付结算会在第三步接上数据库之后开放。
          </p>
        </div>
      </section>
    </>
  );
}

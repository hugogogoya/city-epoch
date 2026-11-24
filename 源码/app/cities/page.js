import { cities } from "../../lib/data";

const toneMap = {
  gold: "tone-gold",
  ember: "tone-ember",
  steel: "tone-steel",
  ink: "tone-ink",
};

export default function CitiesPage() {
  return (
    <>
      <section className="hero" style={{ padding: "52px 0 20px" }}>
        <div className="kicker">四座城邦</div>
        <h1 style={{ fontSize: 40 }}>同一片大陆，四种活法</h1>
        <p className="lead">
          南部靠海的是灰穹，它把城悬在天上；紧挨着它的熔巷在内陆，背靠火山，越往下越热。
          北边是银狮庭，以战立国；西边是德维里亚，一切皆有条款。
        </p>
      </section>

      <section className="section">
        <div className="grid-2">
          {cities.map((c) => (
            <article key={c.id} className="card city">
              <div className={`tone ${toneMap[c.tone]}`} />
              <h3>{c.name}</h3>
              <div className="sub">{c.sub}</div>
              <p className="tagline">{c.tagline}</p>
              <p className="body">{c.body}</p>

              <div className="stats">
                {Object.entries(c.stats).map(([k, v]) => (
                  <div className="stat-row" key={k}>
                    <span className="k">{k}</span>
                    <span className="track">
                      <span className="fill" style={{ width: `${v * 10}%`, display: "block" }} />
                    </span>
                    <span className="v">{v}</span>
                  </div>
                ))}
              </div>

              <div className="tags">
                {c.tasks.map((t) => (
                  <span className="tag" key={t}>{t}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

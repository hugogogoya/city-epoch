"use client";

import { useState } from "react";
import { darkTasks } from "../../lib/data";

const CODE = "夜枭";

export default function DarknetPage() {
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState("");

  function submit(e) {
    e.preventDefault();
    if (input.trim() === CODE) {
      setOpen(true);
      setErr("");
    } else {
      setErr("没有这个人。");
    }
  }

  return (
    <div className="darkwrap">
      <div className="kicker">没有招牌的地方</div>
      <h1>幽巷</h1>
      <div className="sub">如果你是被引荐来的，你知道该说什么</div>

      {!open ? (
        <form className="gate" onSubmit={submit}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="—"
            aria-label="暗号"
            autoFocus
          />
          <button type="submit">叩　门</button>
          {err && <div className="warn" style={{ color: "#a3553c" }}>{err}</div>}
          <div className="warn">
            暗网不是“更肥的任务板”，而是一层有门槛、有代价的地方。<br />
            进来容易，出去要付代价。
            <br /><br />
            <span style={{ opacity: 0.5 }}>（演示用暗号：夜枭）</span>
          </div>
        </form>
      ) : (
        <div style={{ marginTop: 34 }}>
          {darkTasks.map((t) => (
            <div className="darkcard" key={t.id}>
              <h4>{t.title}</h4>
              <div className="n">{t.note}</div>
              <div className="r">
                {t.kind} · {t.place} · 赏金 {t.reward} 金 · 风险 {t.risk}
              </div>
            </div>
          ))}
          <div className="warn" style={{ textAlign: "center" }}>
            接单之后，你就不是原来那个人了。<br />
            执行者必公开 —— 你杀完就红名，全服都会知道是谁干的。
          </div>
        </div>
      )}
    </div>
  );
}

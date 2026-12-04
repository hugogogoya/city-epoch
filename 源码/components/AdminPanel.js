"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ERA } from "../lib/world";

// 一行玩家：可以改金币、任务点、行动点
function PlayerRow({ p }) {
  const router = useRouter();
  const [gold, setGold] = useState(p.gold);
  const [points, setPoints] = useState(p.points);
  const [ap, setAp] = useState(p.ap);
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState("");

  async function save() {
    setBusy(true);
    setOk("");
    const r = await fetch("/api/admin/players", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: p.phone, gold, points, ap }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) {
      setOk(d.error || "失败");
      return;
    }
    setOk("已保存");
    router.refresh();
    setTimeout(() => setOk(""), 1500);
  }

  return (
    <tr>
      <td>
        {p.name}
        <div className="muted">
          {p.phone} · {p.race} · {p.age} 岁 · {p.faction}
        </div>
      </td>
      <td>
        <input className="admin-input" value={gold} onChange={(e) => setGold(Number(e.target.value) || 0)} />
      </td>
      <td>
        <input className="admin-input" value={points} onChange={(e) => setPoints(Number(e.target.value) || 0)} />
      </td>
      <td>
        <input className="admin-input" value={ap} onChange={(e) => setAp(Number(e.target.value) || 0)} />
      </td>
      <td>
        <button className="btn-small" onClick={save} disabled={busy}>
          {ok || "保存"}
        </button>
      </td>
    </tr>
  );
}

export default function AdminPanel({ world, players }) {
  const router = useRouter();
  const [years, setYears] = useState(1);
  const [speed, setSpeed] = useState(world.daysPerYear);
  const [progressVal, setProgressVal] = useState(world.progress ?? 0);
  const [notice, setNotice] = useState("");

  async function worldAction(payload) {
    const r = await fetch("/api/admin/world", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const d = await r.json();
    setNotice(r.ok ? "已生效" : d.error || "失败");
    router.refresh();
    setTimeout(() => setNotice(""), 1800);
  }

  return (
    <>
      <section className="section" style={{ marginTop: 36 }}>
        <div className="section-title">
          <h2>世界</h2>
          <span className="note">
            {ERA} {world.year} 年 · 第 {world.season} 赛季 · 世界进度 {Math.round(world.progress ?? 0)}%
          </span>
        </div>

        <div className="card">
          <div className="admin-grid">
            <div>
              <div className="stat-k">推进世界时间（全服生效）</div>
              <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                <input
                  className="admin-input"
                  style={{ width: 80 }}
                  value={years}
                  onChange={(e) => setYears(Number(e.target.value) || 1)}
                />
                <button className="btn-small" onClick={() => worldAction({ action: "advance", years })}>
                  推进 {years} 年
                </button>
                <button className="btn-small ghost" onClick={() => worldAction({ action: "advance", years: 5 })}>
                  推进 5 年
                </button>
              </div>
              <p className="muted" style={{ marginTop: 10, marginBottom: 0, fontSize: 12 }}>
                这是给管理者用的"赛季推进"。玩家自己不能动时间。
              </p>
            </div>

            <div>
              <div className="stat-k">时间流速（几个现实日 = 1 个世界年）</div>
              <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                <input
                  className="admin-input"
                  style={{ width: 90 }}
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value) || 1)}
                />
                <button className="btn-small" onClick={() => worldAction({ action: "speed", daysPerYear: speed })}>
                  保存流速
                </button>
              </div>
              <p className="muted" style={{ marginTop: 10, marginBottom: 0, fontSize: 12 }}>
                1 = 一天一年；7 = 一周一年；0.04 = 一小时一年。
              </p>
            </div>

            <div>
              <div className="stat-k">世界进度（0–100，全服共享）</div>
              <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                <input
                  className="admin-input"
                  style={{ width: 90 }}
                  value={progressVal}
                  onChange={(e) => setProgressVal(Number(e.target.value) || 0)}
                />
                <button
                  className="btn-small"
                  onClick={() => worldAction({ action: "progress", progress: progressVal })}
                >
                  设置进度
                </button>
              </div>
              <p className="muted" style={{ marginTop: 10, marginBottom: 0, fontSize: 12 }}>
                25 / 50 / 75 会分别解锁新的世界任务与首页文案。
              </p>

              <div style={{ marginTop: 14 }}>
                <button
                  className="btn-small ghost"
                  onClick={() => worldAction({ action: "settle" })}
                >
                  立即结算本赛季
                </button>
                <p className="muted" style={{ marginTop: 8, marginBottom: 0, fontSize: 12 }}>
                  会把任务点清零、通缉大赦、任务清空，并记入名人堂。
                </p>
              </div>
            </div>
          </div>
          {notice && <div className="form-err" style={{ marginTop: 10 }}>{notice}</div>}
        </div>
      </section>

      <section className="section">
        <div className="section-title">
          <h2>玩家</h2>
          <span className="note">共 {players.length} 人 · 改完点保存</span>
        </div>

        <div className="card">
          <table className="admin-table">
            <thead>
              <tr>
                <th>玩家</th>
                <th>金币</th>
                <th>任务点</th>
                <th>行动点</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {players.map((p) => (
                <PlayerRow key={p.phone} p={p} />
              ))}
              {players.length === 0 && (
                <tr>
                  <td colSpan={5} className="muted">
                    还没有玩家。
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section">
        <div className="card">
          <p className="muted" style={{ margin: 0, fontSize: 12.5 }}>
            这个后台只在本机有效。以后接上真实数据库、真的要对外开放时，
            管理员验证必须换成正规登录（现在只是一个固定口令）。
          </p>
        </div>
      </section>
    </>
  );
}

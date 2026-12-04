"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// 幽巷里的"悬赏活人"：发布、接单、动手
export default function BountyBoard({ openList, takenList, others, gold }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function act(action, payload) {
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/bounty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...payload }),
      });
      const d = await r.json();
      if (!r.ok) {
        setMsg(d.error || "没成");
        return;
      }
      if (action === "strike") {
        setMsg(
          d.success
            ? `得手了。成功率 ${Math.round(d.chance * 100)}%，抢到 ${d.loot} 金，通缉涨到 ${d.wanted} 级。`
            : `失手了。对方躲开了（成功率 ${Math.round(d.chance * 100)}%），行动点白花了。`,
        );
      } else {
        setMsg("办好了。");
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {msg && <div className="form-err" style={{ margin: "12px 0" }}>{msg}</div>}

      {/* 我手上的单 */}
      <div className="card" style={{ marginTop: 18 }}>
        <div className="board-title">
          <h3>我手上的单</h3>
          <span>动手要 10 行动点</span>
        </div>

        {takenList.length === 0 ? (
          <p className="muted" style={{ margin: "8px 0 0" }}>你手上没有活。</p>
        ) : (
          takenList.map((b) => (
            <div className="task" key={b.id}>
              <div className="seal">刀</div>
              <div>
                <h4>{b.targetName}</h4>
                <div className="meta">
                  <span className="tag">目标</span>
                  <span>{b.reward} 金</span>
                </div>
                <div className="desc">
                  动手之前想清楚：成了他会死，败了你白跑一趟。通缉是干完才涨的。
                </div>
              </div>
              <div className="reward">
                <div className="quest-actions">
                  <button
                    className="btn-small"
                    onClick={() => act("strike", { bountyId: b.id })}
                    disabled={busy}
                  >
                    动手
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 挂在墙上的单 */}
      <div className="card" style={{ marginTop: 18 }}>
        <div className="board-title">
          <h3>挂在墙上的单</h3>
          <span>{openList.length} 单 · 接单花 5 行动点</span>
        </div>

        {openList.length === 0 ? (
          <p className="muted" style={{ margin: "8px 0 0" }}>还没有人把名字挂在墙上。</p>
        ) : (
          openList.map((b) => (
            <div className="task" key={b.id}>
              <div className="seal">悬</div>
              <div>
                <h4>{b.targetName}</h4>
                <div className="meta">
                  <span className="tag">被人悬赏</span>
                  <span>委托人不详</span>
                </div>
                <div className="desc">
                  有人在幽巷挂了一笔钱，写的是这个名字。接不接，你自己看着办。
                </div>
              </div>
              <div className="reward">
                <div className="gold">{b.reward} 金</div>
                <div className="quest-actions">
                  <button
                    className="btn-small"
                    onClick={() => act("take", { bountyId: b.id })}
                    disabled={busy}
                  >
                    接单
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 悬赏别人 */}
      <div className="card" style={{ marginTop: 18 }}>
        <div className="board-title">
          <h3>挂一个名字上去</h3>
          <span>300 金</span>
        </div>

        {others.length === 0 ? (
          <p className="muted" style={{ margin: "8px 0 0" }}>这条街上还没有别人。</p>
        ) : (
          others.map((p) => (
            <div className="friend-row" key={p.phone}>
              <span className="post-ava">{p.name.slice(0, 1)}</span>
              <span className="friend-main">
                <b>{p.name}</b>
                <span className="muted">
                  {p.race} · {p.city} · {p.points} 点
                </span>
              </span>
              <button
                className="btn-small ghost"
                onClick={() => act("post", { targetPhone: p.phone })}
                disabled={busy || gold < 300}
                title={gold < 300 ? "金币不够" : ""}
              >
                悬赏 300
              </button>
            </div>
          ))
        )}
      </div>
    </>
  );
}

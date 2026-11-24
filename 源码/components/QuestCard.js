"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function QuestCard({ task, status, cost }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function act(action) {
    setBusy(true);
    setMsg("");
    const r = await fetch("/api/quests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, taskId: task.id }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) {
      setMsg(d.error || "失败了");
      return;
    }
    router.refresh();
  }

  return (
    <div className="task">
      <div className="seal">{task.seal}</div>
      <div>
        <h4>{task.title}</h4>
        <div className="meta">
          <span className="tag">{task.kind}任务</span>
          <span>{task.place}</span>
          <span className="diff">
            难度 {"◆".repeat(task.diff)}
            {"◇".repeat(4 - task.diff)}
          </span>
          <span>行动点 {cost}</span>
        </div>
        <div className="desc">{task.desc}</div>
        {msg && <div className="form-err" style={{ marginTop: 8 }}>{msg}</div>}
      </div>

      <div className="reward">
        <div className="gold">{task.reward} 金</div>
        <div className="pt">任务点 +{task.points}</div>

        {status === "active" ? (
          <>
            <div className="quest-actions">
              <button className="btn-small" onClick={() => act("deliver")} disabled={busy}>
                交付
              </button>
              <button className="btn-small ghost" onClick={() => act("abandon")} disabled={busy}>
                放弃
              </button>
            </div>
            <div className="left">进行中</div>
          </>
        ) : status === "done" ? (
          <div className="left">已完成</div>
        ) : (
          <>
            <div className="quest-actions">
              <button className="btn-small" onClick={() => act("accept")} disabled={busy}>
                接取
              </button>
            </div>
            <div className="left">剩余 {task.left}</div>
          </>
        )}
      </div>
    </div>
  );
}

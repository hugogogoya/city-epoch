"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { successChance, checkValue } from "../lib/quests";

// 任务卡：显示难度、消耗、奖励、判定属性与成功率，并提供三个按钮
export default function QuestCard({ task, status, cost, attrs }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [result, setResult] = useState(null); // 交付后的判定结果

  // 数值：按玩家的六维算出这一单的成功率（百分比）
  const chance = Math.round(successChance(attrs, task) * 100);
  const value = checkValue(attrs, task.check).toFixed(1);

  // 文案：把权重翻成"工艺 3 · 意志 2"这种可读的样子
  const checkText = Object.entries(task.check || {})
    .map(([k, w]) => `${k} ${w}`)
    .join(" · ");

  async function act(action) {
    setBusy(true);
    setMsg("");
    setResult(null);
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
    if (action === "deliver" && d.result) {
      setResult(d.result);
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

        {/* 判定信息：看重哪几维、你现在的成功率 */}
        <div className="check-line">
          判定 {checkText} · 你的检定值 <b>{value}</b> · 成功率{" "}
          <b style={{ color: chance >= 70 ? "var(--seal)" : "inherit" }}>{chance}%</b>
        </div>

        {msg && <div className="form-err" style={{ marginTop: 8 }}>{msg}</div>}

        {result && (
          <div className={result.success ? "roll-ok" : "roll-fail"}>
            {result.success
              ? `成了。检定 ${result.value.toFixed(1)} 对门槛 ${result.need}。`
              : `没成。检定 ${result.value.toFixed(1)} 没够门槛 ${result.need}，这单退回工会了。`}
          </div>
        )}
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

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { successChance, checkValue } from "../lib/quests";
import { eventBonus } from "../lib/worldState";

// 任务卡：显示难度、消耗、奖励、判定属性与成功率，并提供三个按钮
export default function QuestCard({
  task,
  status,
  cost,
  attrs,
  titleBonus = 0, // 数值：称号加成
  event = null, // 今日事件（可能为 null）
  points = 0, // 数值：玩家的任务点
  progress = 0, // 数值：全服世界进度
  endpoint = "/api/quests", // 文案：提交到哪个接口（工会 / 暗网）
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [result, setResult] = useState(null); // 交付后的判定结果

  const needPoints = task.minPoints || 0; // 数值：任务点门槛
  const needProgress = task.unlockAt || 0; // 数值：世界进度门槛
  const lockedByPoints = points < needPoints;
  const lockedByWorld = progress < needProgress;
  const locked = lockedByPoints || lockedByWorld;

  const evBonus = eventBonus(event, task); // 数值：今日事件带来的加减
  const chance = Math.round(successChance(attrs, task, titleBonus + evBonus) * 100);
  const value = checkValue(attrs, task.check).toFixed(1);

  // 文案：把权重翻成"工艺 3 · 意志 2"这种可读的样子
  const checkText = Object.entries(task.check || {})
    .map(([k, w]) => `${k} ${w}`)
    .join(" · ");

  // 文案：成功率里都含了哪些加成
  const bonusParts = [];
  if (titleBonus) bonusParts.push(`称号 +${Math.round(titleBonus * 100)}%`);
  if (evBonus) bonusParts.push(`事件 ${evBonus > 0 ? "+" : ""}${Math.round(evBonus * 100)}%`);

  async function act(action) {
    setBusy(true);
    setMsg("");
    setResult(null);
    const r = await fetch(endpoint, {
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
    if (action === "deliver" && d.result) setResult(d.result);
    router.refresh();
  }

  return (
    <div className={locked ? "task task-locked" : "task"}>
      <div className="seal">{task.seal}</div>
      <div>
        <h4>
          {task.title}
          {needPoints > 0 && <span className="task-gate">高阶 · 需 {needPoints} 任务点</span>}
          {needProgress > 0 && (
            <span className="task-gate">世界进度 {needProgress}</span>
          )}
          {task.wanted > 0 && (
            <span className="task-gate danger">通缉 +{task.wanted}</span>
          )}
        </h4>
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

        <div className="check-line">
          判定 {checkText} · 你的检定值 <b>{value}</b> · 成功率{" "}
          <b style={{ color: chance >= 70 ? "var(--seal)" : "inherit" }}>{chance}%</b>
          {bonusParts.length > 0 && (
            <span className="muted">（含 {bonusParts.join(" · ")}）</span>
          )}
        </div>

        {msg && <div className="form-err" style={{ marginTop: 8 }}>{msg}</div>}

        {result && (
          <div className={result.success ? "roll-ok" : "roll-fail"}>
            {result.success
              ? `成了。检定 ${result.value.toFixed(1)} 对门槛 ${result.need}。${
                  task.kind === "世界" ? " 世界往前挪了一点。" : ""
                }`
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
        ) : locked ? (
          <div className="left">
            {lockedByWorld
              ? `世界进度还差 ${Math.ceil(needProgress - progress)}`
              : `还差 ${needPoints - points} 点`}
          </div>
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

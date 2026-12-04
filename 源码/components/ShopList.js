"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// 商店：按槽位分组；鼠标悬停在卡片上会显示"换上去之后六维会怎么变"
export default function ShopList({ items, slots, attrs, attrNames, owned, equipped, gold }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");

  const byId = Object.fromEntries(items.map((i) => [i.id, i]));

  async function act(action, itemId) {
    setBusy(itemId || action);
    setMsg("");
    const r = await fetch("/api/shop", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, itemId }),
    });
    const d = await r.json();
    setBusy("");
    if (!r.ok) {
      setMsg(d.error || "失败了");
      return;
    }
    router.refresh();
  }

  // 数值：某件装备穿在身上时，某条属性的最终值
  function totalWith(item, key) {
    const base = Number(attrs?.[key] ?? 0);
    const bonus = item ? Number(item.bonus?.[key] ?? 0) : 0;
    return base + bonus;
  }

  return (
    <>
      <div className="card stat-bar" style={{ marginBottom: 8 }}>
        <div className="stat-cell">
          <div className="stat-k">你的金币</div>
          <div className="stat-v">{gold}</div>
        </div>
        <div className="stat-cell">
          <div className="stat-k">已拥有</div>
          <div className="stat-v">
            {owned.length} <span className="stat-sub">/ {items.length} 件</span>
          </div>
        </div>
      </div>

      {msg && <div className="form-err" style={{ marginTop: 12 }}>{msg}</div>}

      {slots.map((slot) => (
        <section className="section" key={slot}>
          <div className="section-title">
            <h2>{slot}</h2>
            <span className="note">同一个槽位只能装一件 · 悬停看对比</span>
          </div>

          <div className="grid-3">
            {items
              .filter((i) => i.slot === slot)
              .map((item) => {
                const has = owned.includes(item.id);
                const on = equipped[slot] === item.id;
                const poor = gold < item.price;
                const current = byId[equipped[slot]] || null; // 这个槽位现在装着什么

                return (
                  <div className={on ? "card item-card on" : "card item-card"} key={item.id}>
                    <div className="item-head">
                      <h4>{item.name}</h4>
                      {on && <span className="item-tag">已装备</span>}
                    </div>
                    <p className="item-desc">{item.desc}</p>

                    <div className="item-bonus">
                      {Object.entries(item.bonus).map(([k, v]) => (
                        <span className="tag" key={k}>
                          {k} +{v}
                        </span>
                      ))}
                    </div>

                    <div className="item-foot">
                      <span className="price">{item.price} 金</span>

                      {on ? (
                        <button className="btn-small ghost" disabled>
                          正在使用
                        </button>
                      ) : has ? (
                        <button
                          className="btn-small"
                          onClick={() => act("equip", item.id)}
                          disabled={busy === item.id}
                        >
                          装备
                        </button>
                      ) : (
                        <button
                          className="btn-small"
                          onClick={() => act("buy", item.id)}
                          disabled={busy === item.id || poor}
                          title={poor ? "金币不够" : ""}
                        >
                          {poor ? "金币不够" : "购买"}
                        </button>
                      )}
                    </div>

                    {/* 悬停时出现的属性对比 */}
                    <div className="compare">
                      <div className="compare-head">
                        现在：{current ? `${current.name}（${bonusText(current)}）` : "无装备（加成 +0）"}
                      </div>

                      <table className="compare-table">
                        <tbody>
                          {attrNames.map((k) => {
                            const now = totalWith(current, k); // 数值：现在的最终值
                            const next = totalWith(item, k); // 数值：换上之后的最终值
                            const d = next - now; // 数值：差值
                            return (
                              <tr key={k} className={d === 0 ? "" : "diff-row"}>
                                <td>{k}</td>
                                <td className="num">{now}</td>
                                <td className="num">→ {next}</td>
                                <td className={d > 0 ? "up" : d < 0 ? "down" : "flat"}>
                                  {d > 0 ? `+${d}` : d < 0 ? `${d}` : "—"}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      ))}

      <section className="section">
        <div className="card">
          <p className="muted" style={{ margin: 0, fontSize: 12.5 }}>
            买下的装备永久保留，可以随时在槽位之间换。装备的属性加成会直接算进任务判定。
          </p>
        </div>
      </section>
    </>
  );
}

// 文案：把加成翻成"力量+2 意志+1"
function bonusText(item) {
  return Object.entries(item.bonus || {})
    .map(([k, v]) => `${k}+${v}`)
    .join(" ");
}

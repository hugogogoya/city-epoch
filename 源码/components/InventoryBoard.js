"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

// 背包 / 装备面板：左边角色与槽位，右边背包，支持拖拽和点击查看
export default function InventoryBoard({ items, owned, equipped, attrs, attrNames, character }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [selected, setSelected] = useState(null); // 选中的物品 id
  const [dragId, setDragId] = useState(null);

  const byId = useMemo(() => Object.fromEntries(items.map((i) => [i.id, i])), [items]);
  const slots = ["手持", "身着", "随身"];

  // 数值：某件装备装上后，某条属性的最终值
  function totalWith(item, key) {
    const base = Number(attrs?.[key] ?? 0);
    const bonus = item ? Number(item.bonus?.[key] ?? 0) : 0;
    return base + bonus;
  }

  // 数值：这个槽位现在装着什么
  const currentOf = (slot) => byId[equipped[slot]] || null;

  async function act(action, payload) {
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/shop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...payload }),
      });
      const d = await r.json();
      if (!r.ok) {
        setMsg(d.error || "没成功");
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  function equip(itemId) {
    const item = byId[itemId];
    if (!item) return;
    act("equip", { itemId: item.id });
  }

  function unequip(slot) {
    act("unequip", { slot });
  }

  const bagItems = items.filter((i) => owned.includes(i.id));
  const selectedItem = selected ? byId[selected] : null;

  return (
    <div className="bag">
      {msg && <div className="form-err bag-msg">{msg}</div>}

      {/* ---------- 左边：角色 + 槽位 ---------- */}
      <section className="card bag-left">
        <div className="bag-char">
          <div className="bag-avatar">
            <img src={character.avatar} alt="" width={72} height={88} />
          </div>
          <div>
            <div className="bag-name">{character.name}</div>
            <div className="muted" style={{ fontSize: 12 }}>
              {character.raceName} · {character.gender}
            </div>
          </div>
        </div>

        <div className="bag-slots">
          {slots.map((slot) => {
            const cur = currentOf(slot);
            return (
              <div
                key={slot}
                className={dragId && byId[dragId]?.slot === slot ? "bag-slot hot" : "bag-slot"}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const id = e.dataTransfer.getData("text/plain");
                  const item = byId[id];
                  if (!item) return;
                  if (item.slot !== slot) {
                    setMsg(`「${item.name}」只能装在${item.slot}`);
                    return;
                  }
                  equip(id);
                  setDragId(null);
                }}
                onClick={() => cur && setSelected(cur.id)}
                title={cur ? "点击查看 / 拖到背包卸下" : "空槽位"}
              >
                <span className="slot-label">{slot}</span>
                {cur ? (
                  <span
                    className="slot-item"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", cur.id);
                      setDragId(cur.id);
                    }}
                  >
                    <b>{cur.name}</b>
                    <span className="slot-bonus">
                      {Object.entries(cur.bonus).map(([k, v]) => `${k}+${v}`).join(" ")}
                    </span>
                  </span>
                ) : (
                  <span className="slot-empty">空</span>
                )}
              </div>
            );
          })}
        </div>

        <div className="bag-attrs">
          <div className="side-title">六维（含装备）</div>
          {attrNames.map((k) => {
            const base = Number(attrs?.[k] ?? 0);
            const eqBonus = slots.reduce((s, slot) => s + Number(currentOf(slot)?.bonus?.[k] ?? 0), 0);
            return (
              <div className="attr-row" key={k}>
                <span className="attr-name">{k}</span>
                <span className="attr-val" style={{ width: 52 }}>
                  {base + eqBonus}
                  {eqBonus > 0 && <em className="attr-plus">+{eqBonus}</em>}
                </span>
                <span className="attr-bar">
                  <span
                    className="attr-fill"
                    style={{ width: `${Math.min(100, ((base + eqBonus) / 10) * 100)}%` }}
                  />
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------- 右边：背包 ---------- */}
      <section
        className="card bag-right"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const id = e.dataTransfer.getData("text/plain");
          const item = byId[id];
          if (!item) return;
          const slot = Object.keys(equipped).find((s) => equipped[s] === id);
          if (slot) unequip(slot);
          setDragId(null);
        }}
      >
        <div className="feed-head" style={{ marginBottom: 10 }}>
          <h3>背包</h3>
          <span className="muted" style={{ fontSize: 12 }}>
            {bagItems.length} / {items.length} 件 · 拖到左边装备，拖回这里卸下
          </span>
        </div>

        {bagItems.length === 0 ? (
          <p className="muted">背包是空的。去「行商」买点东西。</p>
        ) : (
          <div className="bag-grid">
            {bagItems.map((item) => {
              const on = Object.values(equipped).includes(item.id);
              return (
                <div
                  key={item.id}
                  className={on ? "bag-cell on" : "bag-cell"}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", item.id);
                    setDragId(item.id);
                  }}
                  onClick={() => setSelected(item.id)}
                  title="点击查看属性"
                >
                  <span className="bag-cell-slot">{item.slot}</span>
                  <span className="bag-cell-name">{item.name}</span>
                  <span className="bag-cell-bonus">
                    {Object.entries(item.bonus).map(([k, v]) => `${k}+${v}`).join(" ")}
                  </span>
                  {on && <span className="bag-cell-tag">已装备</span>}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ---------- 属性详情 ---------- */}
      {selectedItem && (
        <section className="card bag-detail">
          <div className="feed-head" style={{ marginBottom: 8 }}>
            <h3>{selectedItem.name}</h3>
            <button className="btn-small ghost" onClick={() => setSelected(null)}>
              关闭
            </button>
          </div>
          <p className="muted" style={{ marginTop: 0 }}>{selectedItem.desc}</p>

          <table className="compare-table">
            <tbody>
              {attrNames.map((k) => {
                const cur = currentOf(selectedItem.slot);
                const now = totalWith(cur, k);
                const next = totalWith(selectedItem, k);
                const d = next - now;
                if (d === 0 && !selectedItem.bonus[k]) return null;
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

          <div className="form-actions" style={{ marginTop: 12 }}>
            <span className="muted" style={{ fontSize: 12 }}>
              当前槽位：{currentOf(selectedItem.slot)?.name || "空"}
            </span>
            {Object.values(equipped).includes(selectedItem.id) ? (
              <button
                className="btn-small ghost"
                onClick={() => unequip(selectedItem.slot)}
                disabled={busy}
              >
                卸下
              </button>
            ) : (
              <button className="btn-small" onClick={() => equip(selectedItem.id)} disabled={busy}>
                装备到{selectedItem.slot}
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

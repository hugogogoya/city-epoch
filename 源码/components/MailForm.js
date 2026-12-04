"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// 给别的玩家写私信
export default function MailForm({ people }) {
  const router = useRouter();
  const [to, setTo] = useState(people[0]?.phone || "");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function send() {
    setBusy(true);
    setMsg("");
    const r = await fetch("/api/mail", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to, text }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) {
      setMsg(d.error || "没寄出去");
      return;
    }
    setText("");
    setMsg("寄出去了。");
    router.refresh();
  }

  if (people.length === 0) {
    return (
      <div className="card">
        <p className="muted" style={{ margin: 0 }}>
          这条街上还没有别的活人。
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="field-label">写给谁</div>
      <select className="input" value={to} onChange={(e) => setTo(e.target.value)}>
        {people.map((p) => (
          <option key={p.phone} value={p.phone}>
            {p.name}（{p.race} · {p.city}）
          </option>
        ))}
      </select>

      <div className="field-label" style={{ marginTop: 14 }}>
        信的内容（最多 300 字）
      </div>
      <textarea
        className="input tavern-input"
        rows={3}
        maxLength={300}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="写在下面。对方会在邮箱里看到。"
      />

      <div className="form-actions" style={{ marginTop: 12 }}>
        <span className="muted" style={{ fontSize: 12 }}>
          {text.length} / 300
        </span>
        <button className="btn" disabled={busy || !text.trim()} onClick={send}>
          {busy ? "……" : "寄出去"}
        </button>
      </div>

      {msg && (
        <div className={msg.includes("寄出去") ? "roll-ok" : "form-err"} style={{ marginTop: 8 }}>
          {msg}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function TavernForm() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function send() {
    setBusy(true);
    setMsg("");
    const r = await fetch("/api/tavern", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) {
      setMsg(d.error || "没发出去");
      return;
    }
    setText("");
    router.refresh();
  }

  return (
    <div className="card">
      <div className="field-label">说点什么（最多 300 字）</div>
      <textarea
        className="input tavern-input"
        value={text}
        maxLength={300}
        onChange={(e) => setText(e.target.value)}
        placeholder="酒馆里的人都听得见。"
        rows={3}
      />
      <div className="form-actions" style={{ marginTop: 12 }}>
        <span className="muted" style={{ fontSize: 12 }}>
          {text.length} / 300
        </span>
        <button className="btn" disabled={busy || !text.trim()} onClick={send}>
          {busy ? "……" : "说出口"}
        </button>
      </div>
      {msg && <div className="form-err" style={{ marginTop: 8 }}>{msg}</div>}
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FACTIONS } from "../lib/world";

export default function FactionPicker({ current }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function join(id) {
    setBusy(true);
    setMsg("");
    const r = await fetch("/api/character", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ faction: id }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) return setMsg(d.error || "失败了");
    router.refresh();
  }

  return (
    <>
      <div className="faction-grid">
        {FACTIONS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={current === f.id ? "faction on" : "faction"}
            onClick={() => join(f.id)}
            disabled={busy}
          >
            <div className="faction-name">{f.name}</div>
            <div className="faction-line">{f.line}</div>
          </button>
        ))}
      </div>
      {msg && <div className="form-err">{msg}</div>}
      <p className="muted" style={{ marginTop: 12 }}>
        选好了就是选好了。以后想换，得先叛逃——那是另一回事。
      </p>
    </>
  );
}

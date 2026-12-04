"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// 洗白按钮：花金币把通缉降一级
export default function WashButton({ cost, level }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function wash() {
    setBusy(true);
    setMsg("");
    const r = await fetch("/api/wash", { method: "POST" });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) {
      setMsg(d.error || "没洗掉");
      return;
    }
    router.refresh();
  }

  if (level === 0) return null;

  return (
    <div style={{ marginTop: 12 }}>
      <button className="btn-small" onClick={wash} disabled={busy}>
        {busy ? "……" : `交罚金洗白（${cost} 金）`}
      </button>
      {msg && <div className="form-err" style={{ marginTop: 8 }}>{msg}</div>}
    </div>
  );
}

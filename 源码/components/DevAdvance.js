"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DevAdvance() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function go(years) {
    setBusy(true);
    await fetch("/api/dev/advance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ years }),
    });
    router.refresh();
    setBusy(false);
  }

  return (
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
      <button className="btn-ghost" type="button" onClick={() => go(1)} disabled={busy}>
        {busy ? "……" : "跳过一年"}
      </button>
      <button className="btn-ghost" type="button" onClick={() => go(16)} disabled={busy}>
        {busy ? "……" : "直接长大到成年"}
      </button>
    </div>
  );
}

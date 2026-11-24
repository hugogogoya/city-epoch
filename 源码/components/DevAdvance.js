"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DevAdvance() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function go() {
    setBusy(true);
    await fetch("/api/dev/advance", { method: "POST" });
    router.refresh();
    setBusy(false);
  }

  return (
    <button className="btn-ghost" type="button" onClick={go} disabled={busy}>
      {busy ? "……" : "跳过一年"}
    </button>
  );
}

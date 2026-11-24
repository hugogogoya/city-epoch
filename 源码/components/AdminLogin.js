"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const r = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) {
      setMsg(d.error || "口令不对");
      return;
    }
    router.refresh();
  }

  return (
    <div className="auth-wrap">
      <div className="auth-seal">管</div>
      <div className="kicker">管理者后台</div>
      <h1 className="auth-title">口令</h1>
      <p className="auth-sub">只有你能进来。这里是改数值的地方。</p>

      <form className="card auth-card" onSubmit={submit}>
        <div className="field">
          <label>管理员口令</label>
          <input
            className="input"
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="输入口令"
            autoFocus
          />
        </div>
        {msg && <div className="form-err">{msg}</div>}
        <button className="btn" disabled={busy || !pw}>
          进　入
        </button>
        <p className="muted" style={{ marginTop: 12, marginBottom: 0, fontSize: 12 }}>
          默认口令是 <b>admin123</b>，在 <code>lib/admin.js</code> 里改。
        </p>
      </form>
    </div>
  );
}

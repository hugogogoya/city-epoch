"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [demo, setDemo] = useState("");
  const [beta, setBeta] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function sendCode() {
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/auth/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const d = await r.json();
      if (!r.ok) {
        setMsg(d.error || "发送失败");
      } else {
        setDemo(d.demoCode || "");
        setBeta(Boolean(d.beta));
        setMsg("");
      }
    } catch (e) {
      setMsg("网络不通，检查一下服务还在不在");
    }
    setBusy(false);
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code }),
      });
      const d = await r.json();
      if (!r.ok) {
        setMsg(d.error || "验证失败");
        setBusy(false);
        return;
      }
      router.replace(d.hasCharacter ? "/char" : "/create");
    } catch (e) {
      setMsg("网络不通");
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-seal">城</div>
      <div className="kicker">城邦纪元</div>
      <h1 className="auth-title">进城</h1>
      <p className="auth-sub">守门的人只认两样东西：你的号码，和你自己。</p>

      <form className="card auth-card" onSubmit={submit}>
        <div className="field">
          <label>手机号</label>
          <input
            className="input"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
            placeholder="11 位手机号"
            inputMode="numeric"
            autoComplete="tel"
          />
        </div>

        <div className="field">
          <label>验证码</label>
          <div className="code-row">
            <input
              className="input"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="6 位数字"
              inputMode="numeric"
              autoComplete="one-time-code"
            />
            <button
              type="button"
              className="btn-ghost"
              onClick={sendCode}
              disabled={busy || phone.length !== 11}
            >
              {demo ? "重发" : "获取验证码"}
            </button>
          </div>
        </div>

        {demo && (
          <div className="demo-code">
            演示模式 · 短信服务未接入，验证码是
            <strong>{demo}</strong>
          </div>
        )}

        {beta && (
          <div className="demo-code">
            内测模式 · 短信服务未接入，请输入房主给你的
            <strong>邀请口令</strong>
          </div>
        )}

        {msg && <div className="form-err">{msg}</div>}

        <button className="btn" type="submit" disabled={busy || code.length < 6 || phone.length !== 11}>
          进　城
        </button>
      </form>

      <p className="auth-note">
        这个站点只在你本机上运行，除了你没人打得开。
        <br />
        手机号只存在本地文件里，不会发到任何地方。
      </p>
    </div>
  );
}

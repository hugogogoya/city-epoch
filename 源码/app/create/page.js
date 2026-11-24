"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RACES, GENDERS, ERA } from "../../lib/world";

const months = Array.from({ length: 12 }, (_, i) => i + 1);
const days = Array.from({ length: 30 }, (_, i) => i + 1);

export default function CreatePage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [race, setRace] = useState("");
  const [gender, setGender] = useState("");
  const [month, setMonth] = useState(3);
  const [day, setDay] = useState(12);
  const [avatar, setAvatar] = useState("");
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const picked = RACES.find((r) => r.id === race);

  function chooseRace(r) {
    setRace(r.id);
    if (!avatar || avatar.startsWith("/avatars/")) setAvatar(r.emblem);
  }

  async function upload(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setBusy(true);
    setMsg("");
    const fd = new FormData();
    fd.append("file", f);
    const r = await fetch("/api/upload", { method: "POST", body: fd });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) return setMsg(d.error || "上传失败");
    setAvatar(d.url);
  }

  async function submit() {
    setBusy(true);
    setMsg("");
    const r = await fetch("/api/character", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        race,
        gender,
        birthMonth: month,
        birthDay: day,
        avatar,
      }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) return setMsg(d.error || "创建失败");
    router.replace("/char");
  }

  return (
    <div className="auth-wrap" style={{ maxWidth: 860 }}>
      <div className="kicker">你出生的那一天</div>
      <h1 className="auth-title" style={{ fontSize: 36 }}>造一个人</h1>
      <p className="auth-sub">从 0 岁开始。往后的每一年，都要自己走。</p>

      <div className="steps-dots">
        {[1, 2, 3].map((n) => (
          <span key={n} className={step === n ? "dot on" : step < n ? "dot" : "dot done"} />
        ))}
      </div>

      {step === 1 && (
        <div className="card">
          <div className="field-label">第一步 · 你是什么</div>
          <div className="race-grid">
            {RACES.map((r) => (
              <button
                key={r.id}
                type="button"
                className={race === r.id ? "race-on" : "race-off"}
                onClick={() => chooseRace(r)}
              >
                <img src={r.emblem} alt="" width={54} height={54} />
                <div className="race-name">{r.name}</div>
                <div className="race-line">{r.line}</div>
              </button>
            ))}
          </div>
          {picked && <p className="race-note">{picked.note}</p>}
          <div className="form-actions">
            <span />
            <button className="btn" disabled={!race} onClick={() => setStep(2)}>下一步</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="card">
          <div className="field-label">第二步 · 你是谁</div>

          <div className="field">
            <label>性别</label>
            <div className="chip-row">
              {GENDERS.map((g) => (
                <button
                  key={g}
                  type="button"
                  className={gender === g ? "chip on" : "chip"}
                  onClick={() => setGender(g)}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="row-2">
            <div className="field">
              <label>出生月</label>
              <select className="input" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
                {months.map((m) => <option key={m} value={m}>{m} 月</option>)}
              </select>
            </div>
            <div className="field">
              <label>出生日</label>
              <select className="input" value={day} onChange={(e) => setDay(Number(e.target.value))}>
                {days.map((d) => <option key={d} value={d}>{d} 日</option>)}
              </select>
            </div>
          </div>

          <p className="race-note">
            你出生在 <b>{ERA} {121} 年 {month} 月 {day} 日</b>。
            这个世界一年十二个月，一个月三十天。今天你 0 岁。
          </p>

          <div className="form-actions">
            <button className="btn-ghost" onClick={() => setStep(1)}>上一步</button>
            <button className="btn" disabled={!gender} onClick={() => setStep(3)}>下一步</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="card">
          <div className="field-label">第三步 · 别人怎么认出你</div>

          <div className="avatar-row">
            <div className="avatar-pick">
              {avatar ? <img src={avatar} alt="" width={96} height={96} /> : <div className="avatar-empty">?</div>}
            </div>
            <div style={{ flex: 1 }}>
              <div className="field">
                <label>名字（1–12 字）</label>
                <input
                  className="input"
                  value={name}
                  maxLength={12}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="给自己起个名字"
                />
              </div>
              <label className="upload-btn">
                <input type="file" accept="image/*" onChange={upload} hidden />
                上传一张头像
              </label>
              <span className="muted" style={{ marginLeft: 10 }}>以后画师的头像也会放到这里</span>
            </div>
          </div>

          <div className="field-label" style={{ marginTop: 22 }}>或者先用一枚印记</div>
          <div className="emblem-row">
            {RACES.map((r) => (
              <button
                key={r.id}
                type="button"
                className={avatar === r.emblem ? "emblem on" : "emblem"}
                onClick={() => setAvatar(r.emblem)}
                title={r.name}
              >
                <img src={r.emblem} alt={r.name} width={46} height={46} />
              </button>
            ))}
          </div>

          {msg && <div className="form-err">{msg}</div>}

          <div className="form-actions">
            <button className="btn-ghost" onClick={() => setStep(2)}>上一步</button>
            <button className="btn" disabled={busy || !name.trim()} onClick={submit}>
              {busy ? "……" : "出生"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

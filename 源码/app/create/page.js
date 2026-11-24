"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  RACES,
  GENDERS,
  ERA,
  ATTRS,
  ATTR_MIN,
  ATTR_MAX,
  MAX_START_AGE,
  ADULT_AGE,
  startBonus,
  totalAttrPoints,
} from "../../lib/world";

const months = Array.from({ length: 12 }, (_, i) => i + 1); // 数值：12 个月
const days = Array.from({ length: 30 }, (_, i) => i + 1); // 数值：每月 30 天
const ages = Array.from({ length: MAX_START_AGE + 1 }, (_, i) => i); // 数值：0–40 岁

// 六维的初始值：每项都是最少值，剩下的点让玩家自己分
function initAttrs() {
  const o = {};
  for (const k of ATTRS) o[k] = ATTR_MIN;
  return o;
}

export default function CreatePage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [worldYear, setWorldYear] = useState(null);

  const [race, setRace] = useState("");
  const [gender, setGender] = useState("");
  const [month, setMonth] = useState(3); // 数值：默认 3 月
  const [day, setDay] = useState(12); // 数值：默认 12 日
  const [startAge, setStartAge] = useState(0); // 数值：默认从 0 岁开始
  const [attrs, setAttrs] = useState(initAttrs());
  const [avatar, setAvatar] = useState("");
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const picked = RACES.find((r) => r.id === race);

  // 进页面时问一次"现在世界走到哪一年"
  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then((d) => setWorldYear(d?.world?.year ?? null))
      .catch(() => {});
  }, []);

  const bonus = startBonus(startAge); // 数值：年龄补偿点
  const total = totalAttrPoints(startAge); // 数值：可分配总点数
  const used = useMemo(() => ATTRS.reduce((s, k) => s + attrs[k], 0), [attrs]);
  const left = total - used; // 数值：还剩多少点没分

  function chooseRace(r) {
    setRace(r.id);
    if (!avatar || avatar.startsWith("/avatars/")) setAvatar(r.emblem);
  }

  function changeAge(v) {
    setStartAge(v);
    setAttrs(initAttrs()); // 年龄变了，点数也变了，重新分配
  }

  function bump(key, delta) {
    setAttrs((prev) => {
      const next = prev[key] + delta;
      if (next < ATTR_MIN || next > ATTR_MAX) return prev;
      const newUsed = used + delta;
      if (delta > 0 && newUsed > total) return prev; // 没点了，不能加
      return { ...prev, [key]: next };
    });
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
        startAge,
        attrs,
        avatar,
      }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) return setMsg(d.error || "创建失败");
    router.replace("/char");
  }

  return (
    <div className="auth-wrap" style={{ maxWidth: 900 }}>
      <div className="kicker">你出生的那一天</div>
      <h1 className="auth-title" style={{ fontSize: 36 }}>
        造一个人
      </h1>
      <p className="auth-sub">世界时间由所有人共享。你只能决定自己从哪一岁开始。</p>

      <div className="steps-dots">
        {[1, 2, 3, 4].map((n) => (
          <span key={n} className={step === n ? "dot on" : step < n ? "dot done" : "dot"} />
        ))}
      </div>

      {/* ---------- 第一步：种族 ---------- */}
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
            <button className="btn" disabled={!race} onClick={() => setStep(2)}>
              下一步
            </button>
          </div>
        </div>
      )}

      {/* ---------- 第二步：性别、生日、起始年龄 ---------- */}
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
                {months.map((m) => (
                  <option key={m} value={m}>
                    {m} 月
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>出生日</label>
              <select className="input" value={day} onChange={(e) => setDay(Number(e.target.value))}>
                {days.map((d) => (
                  <option key={d} value={d}>
                    {d} 日
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label>从几岁开始</label>
            <div className="age-buttons">
              {ages.map((a) => (
                <button
                  key={a}
                  type="button"
                  className={startAge === a ? "age-chip on" : "age-chip"}
                  onClick={() => changeAge(a)}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          <p className="race-note">
            你出生于 <b>{ERA} {worldYear ? worldYear - startAge : "—"} 年 {month} 月 {day} 日</b>，
            现在是 {ERA} {worldYear ?? "—"} 年，所以你 <b>{startAge} 岁</b>。
            <br />
            {startAge < ADULT_AGE
              ? `距离成年还有 ${ADULT_AGE - startAge} 个世界年，这期间不能入阵营、不能接悬赏。`
              : "你已经成年，可以直接入阵营、接悬赏。"}
            {bonus > 0 && (
              <>
                <br />
                作为补偿，<b>出生越早的人练得越多</b>：你将额外获得 <b>{bonus} 点</b>属性点，共 {total} 点。
              </>
            )}
          </p>

          <div className="form-actions">
            <button className="btn-ghost" onClick={() => setStep(1)}>
              上一步
            </button>
            <button className="btn" disabled={!gender} onClick={() => setStep(3)}>
              下一步
            </button>
          </div>
        </div>
      )}

      {/* ---------- 第三步：分属性点 ---------- */}
      {step === 3 && (
        <div className="card">
          <div className="field-label">
            第三步 · 分点数（还剩 <b style={{ color: "var(--seal)" }}>{left}</b> 点）
          </div>

          <div className="attr-list">
            {ATTRS.map((k) => (
              <div className="attr-row" key={k}>
                <span className="attr-name">{k}</span>
                <button
                  type="button"
                  className="stepper"
                  onClick={() => bump(k, -1)}
                  disabled={attrs[k] <= ATTR_MIN}
                >
                  −
                </button>
                <span className="attr-val">{attrs[k]}</span>
                <button
                  type="button"
                  className="stepper"
                  onClick={() => bump(k, 1)}
                  disabled={attrs[k] >= ATTR_MAX || left <= 0}
                >
                  +
                </button>
                <span className="attr-bar">
                  <span className="attr-fill" style={{ width: `${(attrs[k] / ATTR_MAX) * 100}%` }} />
                </span>
              </div>
            ))}
          </div>

          <p className="race-note" style={{ marginTop: 14 }}>
            基础 {total - bonus} 点{bonus > 0 ? `，加上 ${startAge} 岁起步的 ${bonus} 点补偿` : ""}，一共 {total} 点。
            每项 1–10，要全部用完才能出生。
          </p>

          <div className="form-actions">
            <button className="btn-ghost" onClick={() => setStep(2)}>
              上一步
            </button>
            <button className="btn" disabled={left !== 0} onClick={() => setStep(4)}>
              下一步
            </button>
          </div>
        </div>
      )}

      {/* ---------- 第四步：头像与名字 ---------- */}
      {step === 4 && (
        <div className="card">
          <div className="field-label">第四步 · 别人怎么认出你</div>

          <div className="avatar-row">
            <div className="avatar-pick">
              {avatar ? (
                <img src={avatar} alt="" width={96} height={96} />
              ) : (
                <div className="avatar-empty">?</div>
              )}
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
              <span className="muted" style={{ marginLeft: 10 }}>
                以后画师的头像也会放到这里
              </span>
            </div>
          </div>

          <div className="field-label" style={{ marginTop: 22 }}>
            或者先用一枚印记
          </div>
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
            <button className="btn-ghost" onClick={() => setStep(3)}>
              上一步
            </button>
            <button className="btn" disabled={busy || !name.trim()} onClick={submit}>
              {busy ? "……" : "出生"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { pullStore, readStore, getSessionPhone } from "../../lib/store";
import {
  COOKIE,
  ERA,
  ageOf,
  currentYear,
  FACTIONS,
  ADULT_AGE,
  ATTRS,
  ATTR_MAX,
} from "../../lib/world";
import { refillAp, AP_PER_DAY } from "../../lib/quests";
import FactionPicker from "../../components/FactionPicker";
import { titleOf, nextTitle } from "../../lib/titles";
import { SLOTS, ITEM_MAP, equippedOf, effectiveAttrs } from "../../lib/items";
import { wantedLevel, WANTED_NAMES, washCost } from "../../lib/darknet";
import WashButton from "../../components/WashButton";

export const dynamic = "force-dynamic";

export default async function CharPage() {
  const jar = await cookies();
  await pullStore(); const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) redirect("/login");

  const store = readStore();
  const user = store.users[phone];
  const ch = user?.character;
  if (!ch) redirect("/create");

  const year = currentYear(store.world); // 当前世界年
  const age = ageOf(ch, store.world); // 角色年龄
  const canJoin = age >= ADULT_AGE; // 是否成年
  const factionName = FACTIONS.find((f) => f.id === ch.faction)?.name || ch.faction;

  const stats = refillAp(user);
  const ap = canJoin ? stats.ap : 0; // 未成年没有行动点
  const title = titleOf(stats.points); // 当前称号
  const next = nextTitle(stats.points); // 下一个称号（用来显示还差多少）
  const eq = equippedOf(user); // 当前装备
  const eff = effectiveAttrs(ch, user); // 六维 + 装备加成（判定用的就是这一份）
  const wanted = wantedLevel(user); // 数值：通缉等级
  const wash = washCost(user); // 数值：洗白一级的价钱

  return (
    <>
      {/* ---------- 角色卡 ---------- */}
      <section className="section" style={{ marginTop: 44 }}>
        <div className="card">
          <div className="char-head">
            <div className="avatar-box">
              <img src={ch.avatar} alt="" width={92} height={112} />
            </div>
            <div style={{ flex: 1 }}>
              <h2>{ch.name}</h2>
              <div className="meta">
                {ch.raceName} · {ch.gender} · {age} 岁
              </div>
              <div>
                <span className="pill">
                  生于 {ERA} {ch.birthYear} 年 {ch.birthMonth} 月 {ch.birthDay} 日
                </span>
                {ch.faction ? (
                  <span className="pill pill-red">已入 {factionName}</span>
                ) : (
                  <span className="pill">尚未入阵营</span>
                )}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="muted">现在是</div>
              <div style={{ fontFamily: "KaiTi, serif", fontSize: 20 }}>
                {ERA} {year} 年
              </div>
              <a href="/api/auth/logout" className="link" style={{ fontSize: 12 }}>
                离开（退出登录）
              </a>
              <div>
                <a href="/admin" className="link" style={{ fontSize: 12, opacity: 0.5 }}>
                  管理者后台
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- 阵营 ---------- */}
      <section className="section">
        <div className="section-title">
          <h2>阵营</h2>
          <span className="note">{canJoin ? "十六岁以后，你属于谁" : "还没到时候"}</span>
        </div>

        {canJoin ? (
          <div className="card">
            {ch.faction ? (
              <p style={{ margin: 0 }}>
                你现在是 <b>{factionName}</b> 的人。
              </p>
            ) : (
              <FactionPicker current={ch.faction} />
            )}
          </div>
        ) : (
          <div className="card lock">
            <div className="lock-mark">未</div>
            <div>
              <div className="lock-title">你才 {age} 岁，还进不了任何人的门。</div>
              <div className="lock-body">
                这个世界里，{ADULT_AGE} 岁才算成年。还有 {ADULT_AGE - age} 年。
                <br />
                世界时间是全服共用的：你长大一岁，所有人也一起老一岁。
              </div>
              <div className="age-track">
                <div className="age-fill" style={{ width: `${(age / ADULT_AGE) * 100}%` }} />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ---------- 三个数值 ---------- */}
      <section className="section">
        <div className="grid-3">
          <div className="card">
            <div className="board-title">
              <h3>行动点</h3>
              <span>
                {ap} / {AP_PER_DAY}
              </span>
            </div>
            <div className="ap-track">
              <div className="ap-fill" style={{ width: `${Math.min(100, (ap / AP_PER_DAY) * 100)}%` }} />
            </div>
            <p className="muted" style={{ marginTop: 12, marginBottom: 0 }}>
              {canJoin
                ? "每天恢复 20 点，最多攒到 60 点。攒着不打，也是一种打法。"
                : "成年后才开始恢复。现在你只是一个孩子。"}
            </p>
          </div>
          <div className="card">
            <div className="board-title">
              <h3>钱袋</h3>
              <span>金</span>
            </div>
            <div style={{ fontFamily: "KaiTi, serif", fontSize: 34, color: "var(--seal)" }}>
              {stats.gold}
            </div>
            <p className="muted" style={{ marginTop: 6, marginBottom: 0 }}>
              存款、装备与悬赏都从这里出。
            </p>
          </div>
          <div className="card">
            <div className="board-title">
              <h3>名望</h3>
              <span>任务点</span>
            </div>
            <div style={{ fontFamily: "KaiTi, serif", fontSize: 34, color: "var(--seal)" }}>
              {stats.points}
            </div>
            <p className="muted" style={{ marginTop: 6, marginBottom: 0 }}>
              任务点不会减少，它是你在这个世界留下的痕迹。
            </p>
          </div>
        </div>
      </section>

      {/* ---------- 称号与装备 ---------- */}
      <section className="section">
        <div className="grid-2">
          <div className="card">
            <div className="board-title">
              <h3>称号</h3>
              <span>{stats.points} 任务点</span>
            </div>
            <div className="title-big">{title.name}</div>
            <p className="muted" style={{ margin: "6px 0 0" }}>
              接任务成功率 {title.bonus > 0 ? `+${Math.round(title.bonus * 100)}%` : "无加成"}
              {next
                ? ` · 还差 ${next.min - stats.points} 点升「${next.name}」`
                : " · 已经是最高称号"}
            </p>

            <div className="wanted-line">
              通缉：
              <b className={wanted > 0 ? "wanted-on" : ""}>
                {WANTED_NAMES[wanted]}
                {wanted > 0 ? ` · ${wanted} 级` : ""}
              </b>
              {wanted > 0 && <span className="muted">（所有任务成功率 −{wanted * 3}%）</span>}
            </div>
            <WashButton cost={wash} level={wanted} />
          </div>

          <div className="card">
            <div className="board-title">
              <h3>装备</h3>
              <a href="/shop" className="link" style={{ fontSize: 12 }}>
                去行商
              </a>
            </div>
            {SLOTS.map((slot) => {
              const item = ITEM_MAP[eq[slot]];
              return (
                <div className="equip-row" key={slot}>
                  <span className="equip-slot">{slot}</span>
                  <span className="equip-name">{item ? item.name : "空着"}</span>
                  <span className="equip-bonus">
                    {item
                      ? Object.entries(item.bonus)
                          .map(([k, v]) => `${k}+${v}`)
                          .join("  ")
                      : ""}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------- 六维 ---------- */}
      {ch.attrs && (
        <section className="section">
          <div className="card">
            <div className="board-title">
              <h3>六维</h3>
              <span>含装备加成</span>
            </div>
            <div className="attr-list">
              {ATTRS.map((k) => {
                const base = ch.attrs?.[k] ?? 0; // 数值：建号时分配的原始值
                const total = eff[k] ?? base; // 数值：加上装备之后的实际值
                const plus = total - base; // 数值：装备带来的加成
                return (
                  <div className="attr-row" key={k}>
                    <span className="attr-name">{k}</span>
                    <span className="attr-val" style={{ width: 52 }}>
                      {total}
                      {plus > 0 && <em className="attr-plus">+{plus}</em>}
                    </span>
                    <span className="attr-bar">
                      <span
                        className="attr-fill"
                        style={{ width: `${Math.min(100, (total / ATTR_MAX) * 100)}%` }}
                      />
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ---------- 日志 ---------- */}
      <section className="section">
        <div className="card">
          <div className="board-title">
            <h3>出生记录</h3>
            <span>日志</span>
          </div>
          <div className="log-item">
            <span className="t">
              {ERA} {ch.birthYear} 年 {ch.birthMonth} 月 {ch.birthDay} 日
            </span>
            你出生了。没有人知道你会成为什么样的人，包括你自己。
          </div>
          <div className="log-item">
            <span className="t">此刻</span>
            世界走到 {ERA} {year} 年，你 {age} 岁。
          </div>
        </div>
      </section>
    </>
  );
}

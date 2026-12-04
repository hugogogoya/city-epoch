import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { pullStore, readStore, getSessionPhone } from "../../lib/store";
import { COOKIE } from "../../lib/world";
import { darkTasks } from "../../lib/data";
import { ensureQuests, refillAp, apCost } from "../../lib/quests";
import { effectiveAttrs } from "../../lib/items";
import { titleOf } from "../../lib/titles";
import { todayEvent } from "../../lib/worldState";
import {
  darknetOpen,
  darknetGap,
  wantedLevel,
  WANTED_NAMES,
  washCost,
  DARKNET_REQUIRE,
} from "../../lib/darknet";
import QuestCard from "../../components/QuestCard";
import WashButton from "../../components/WashButton";
import BountyBoard from "../../components/BountyBoard";
import { FACTIONS } from "../../lib/world";

export const dynamic = "force-dynamic";

export default async function DarknetPage() {
  const jar = await cookies();
  const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) redirect("/login");

  await pullStore(); const store = readStore();
  const user = store.users[phone];
  const ch = user?.character;
  if (!ch) redirect("/create");

  const stats = refillAp(user);
  const quests = ensureQuests(user);
  const open = darknetOpen(user);
  const gap = darknetGap(user);
  const level = wantedLevel(user);
  const cost = washCost(user);

  const eff = effectiveAttrs(ch, user);
  const title = titleOf(stats.points);
  const ev = todayEvent();

  // ---- 悬赏活人：谁可以被悬赏、谁的单挂着、谁手上有人 ----
  const others = Object.values(store.users || {})
    .filter((u) => u.character && u.phone !== phone)
    .map((u) => ({
      phone: u.phone,
      name: u.character.name,
      race: u.character.raceName,
      city: FACTIONS.find((f) => f.id === u.character.faction)?.name || "未入阵营",
      points: u.stats?.points || 0,
    }));

  const allBounties = store.bounties || [];
  const openList = allBounties.filter(
    (b) => b.status === "open" && b.targetPhone !== phone && b.byPhone !== phone,
  );
  const takenList = allBounties.filter((b) => b.status === "taken" && b.takerPhone === phone);

  return (
    <div className="darkwrap">
      <div className="kicker">没有招牌的地方</div>
      <h1>幽巷</h1>
      <div className="sub">进来容易，出去要付代价</div>

      {!open ? (
        /* ---------- 还没被引荐 ---------- */
        <div className="gate">
          <p className="warn" style={{ fontSize: 14, color: "#c9a267", lineHeight: 2 }}>
            有人在你背后打听过你。传说中，工会里攒到 <b>{DARKNET_REQUIRE} 任务点</b>的人，
            会收到一张没有署名的纸条。
          </p>

          <div className="gate-track">
            <div className="gate-fill" style={{ width: `${Math.min(100, ((stats.points || 0) / DARKNET_REQUIRE) * 100)}%` }} />
          </div>

          <p className="warn">
            你还差 <b>{gap}</b> 任务点。
            <br />
            <span style={{ opacity: 0.6 }}>（现在 {stats.points} / {DARKNET_REQUIRE}）</span>
          </p>
        </div>
      ) : (
        /* ---------- 已经能看见暗网 ---------- */
        <>
          <div className="darkcard" style={{ marginTop: 28 }}>
            <h4>
              通缉：{WANTED_NAMES[level]}
              {level > 0 && <span style={{ color: "#a3553c" }}> · {level} 级</span>}
            </h4>
            <div className="n">
              {level === 0
                ? "你身上还很干净。趁现在。"
                : `每级通缉会让所有任务的成功率少 3%。现在扣 ${level * 3}%。`}
            </div>
            {level > 0 && (
              <>
                <div className="r">
                  降到上一级要 {cost} 金（{WANTED_NAMES[level - 1]}）。
                </div>
                <div style={{ marginTop: 10 }}>
                  <WashButton cost={cost} level={level} />
                </div>
              </>
            )}
          </div>

          <div className="card" style={{ marginTop: 22 }}>
            {darkTasks.map((t) => (
              <QuestCard
                key={t.id}
                task={t}
                status={quests[t.id]?.status || "open"}
                cost={apCost(t)}
                attrs={eff}
                titleBonus={title.bonus}
                event={ev}
                points={stats.points}
                progress={store.world.progress || 0}
                endpoint="/api/darknet"
              />
            ))}
          </div>

          <div style={{ marginTop: 34 }}>
            <div className="kicker">活人</div>
            <h2 style={{ fontFamily: "KaiTi, serif", fontSize: 26, letterSpacing: 4, margin: "6px 0 6px", color: "#d9c39a" }}>
              悬赏
            </h2>
            <p className="warn" style={{ marginTop: 0 }}>
              这里挂的不是 NPC，是真人。成事之后，那个人就没了——他的钱、他的名字，都会换主人。
            </p>
            <BountyBoard
              openList={openList}
              takenList={takenList}
              others={others}
              gold={stats.gold}
            />
          </div>

          <div className="warn" style={{ textAlign: "center", marginTop: 18 }}>
            成功会拿到钱，也会拿到名字。<br />
            失败只是白干一场——行动点不退。
          </div>
        </>
      )}
    </div>
  );
}

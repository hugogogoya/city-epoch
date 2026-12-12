import { cookies } from "next/headers";
import { pullStore, readStore, writeStore, getSessionPhone } from "../../../lib/store";
import { COOKIE, currentYear, ADULT_AGE } from "../../../lib/world";
import { darkTasks } from "../../../lib/data";
import { ensureQuests, refillAp, apCost, rollTask } from "../../../lib/quests";
import { effectiveAttrs } from "../../../lib/items";
import { titleOf } from "../../../lib/titles";
import { todayEvent, eventBonus } from "../../../lib/worldState";
import { darknetOpen, wantedLevel, wantedPenalty, WANTED_MAX, DARKNET_REQUIRE } from "../../../lib/darknet";

// 暗网：接单 / 交付 / 放弃。和工会共用一套任务状态，但 id 段不同（101+）
export async function POST(req) {
  const jar = await cookies();
  await pullStore(); const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) return Response.json({ error: "没有登录" }, { status: 401 });

  const { action, taskId } = await req.json();
  const store = readStore();
  const user = store.users[phone];
  const ch = user?.character;
  if (!ch) return Response.json({ error: "还没有角色" }, { status: 404 });

  const age = currentYear(store.world) - ch.birthYear;
  if (age < ADULT_AGE) return Response.json({ error: "成年之前别碰这些" }, { status: 403 });
  if (!darknetOpen(user)) {
    return Response.json(
      { error: `你还没被引荐。需要 ${DARKNET_REQUIRE} 任务点，你还差 ${DARKNET_REQUIRE - (user.stats?.points || 0)}` },
      { status: 403 },
    );
  }

  const task = darkTasks.find((t) => t.id === Number(taskId));
  if (!task) return Response.json({ error: "没有这一单" }, { status: 404 });

  const stats = refillAp(user);
  const quests = ensureQuests(user);
  const cost = apCost(task);
  const current = quests[task.id]?.status;

  if (action === "accept") {
    if (current === "active") return Response.json({ error: "已经在做了" }, { status: 400 });
    if (current === "done") return Response.json({ error: "这一单已经交过了" }, { status: 400 });
    if (stats.ap < cost) {
      return Response.json({ error: `行动点不够，需要 ${cost} 点` }, { status: 400 });
    }
    stats.ap -= cost;
    quests[task.id] = { status: "active", acceptedAt: Date.now() };
  } else if (action === "deliver") {
    if (current !== "active") return Response.json({ error: "没有接这一单" }, { status: 400 });

    const ev = todayEvent();
    const bonus = titleOf(stats.points).bonus + eventBonus(ev, task) + wantedPenalty(user);
    const roll = rollTask(effectiveAttrs(ch, user), task, bonus);

    if (roll.success) {
      quests[task.id] = { status: "done", doneAt: Date.now() };
      stats.gold += task.reward;
      stats.points += task.points;

      // 干黑活的代价：通缉度上涨
      const gain = Number(task.wanted) || 0;
      if (gain > 0) {
        user.wanted = Math.min(WANTED_MAX, wantedLevel(user) + gain);
      }
    } else {
      // 失手：这一单作废，行动点不退，但也不会立刻红名
      delete quests[task.id];
    }

    await writeStore(store);
    return Response.json({
      ok: true,
      result: {
        success: roll.success,
        chance: roll.chance,
        value: roll.value,
        need: roll.need,
      },
      stats,
      wanted: wantedLevel(user),
      quests,
    });
  } else if (action === "abandon") {
    if (current !== "active") return Response.json({ error: "没有接这一单" }, { status: 400 });
    delete quests[task.id];
  } else {
    return Response.json({ error: "不认识这个操作" }, { status: 400 });
  }

  await writeStore(store);
  return Response.json({ ok: true, stats, wanted: wantedLevel(user), quests });
}

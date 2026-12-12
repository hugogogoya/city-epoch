import { cookies } from "next/headers";
import { pullStore, readStore, writeStore, getSessionPhone } from "../../../lib/store";
import { COOKIE, currentYear } from "../../../lib/world";
import { tasks } from "../../../lib/data";
import { ensureQuests, refillAp, apCost, rollTask } from "../../../lib/quests";
import { effectiveAttrs } from "../../../lib/items";
import { titleOf } from "../../../lib/titles";
import { todayEvent, eventBonus, PROGRESS_MAX, PROGRESS_DIVISOR } from "../../../lib/worldState";
import { wantedPenalty } from "../../../lib/darknet";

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
  if (age < 16) {
    return Response.json({ error: "十六岁才能接悬赏" }, { status: 403 });
  }

  const task = tasks.find((t) => t.id === Number(taskId));
  if (!task) return Response.json({ error: "没有这个任务" }, { status: 404 });

  const stats = refillAp(user);
  const quests = ensureQuests(user);
  const cost = apCost(task);
  const current = quests[task.id]?.status;

  if (action === "accept") {
    if (current === "active") return Response.json({ error: "已经在做了" }, { status: 400 });
    if (current === "done") return Response.json({ error: "这一单已经交过了" }, { status: 400 });
    if (task.minPoints && stats.points < task.minPoints) {
      return Response.json(
        { error: `这是高阶任务，需要 ${task.minPoints} 任务点` },
        { status: 403 },
      );
    }
    if (task.unlockAt && (store.world.progress || 0) < task.unlockAt) {
      return Response.json(
        { error: `世界还没走到这一步（需要世界进度 ${task.unlockAt}）` },
        { status: 403 },
      );
    }
    if (stats.ap < cost) {
      return Response.json({ error: `行动点不够，需要 ${cost} 点` }, { status: 400 });
    }
    stats.ap -= cost;
    quests[task.id] = { status: "active", acceptedAt: Date.now() };
  } else if (action === "deliver") {
    if (current !== "active") return Response.json({ error: "没有接这一单" }, { status: 400 });

    // 交付时按"六维 + 装备"判定成败，并加上称号加成与今日事件修正
    const ev = todayEvent();
    const bonus =
      titleOf(stats.points).bonus + eventBonus(ev, task) + wantedPenalty(user);
    const roll = rollTask(effectiveAttrs(ch, user), task, bonus);

    if (roll.success) {
      quests[task.id] = { status: "done", doneAt: Date.now() };
      stats.gold += task.reward;
      stats.points += task.points;

      // 世界任务成功 → 推进全服世界进度
      if (task.kind === "世界") {
        store.world.progress = Math.min(
          PROGRESS_MAX,
          (store.world.progress || 0) + task.points / PROGRESS_DIVISOR,
        );
      }
    } else {
      // 失败：这一单作废，回到"可接"，行动点不退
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
      quests,
    });
  } else if (action === "abandon") {
    if (current !== "active") return Response.json({ error: "没有接这一单" }, { status: 400 });
    delete quests[task.id];
  } else {
    return Response.json({ error: "不认识这个操作" }, { status: 400 });
  }

  await writeStore(store);
  return Response.json({ ok: true, stats, quests });
}

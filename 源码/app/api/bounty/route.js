import { cookies } from "next/headers";
import { pullStore, readStore, writeStore, getSessionPhone } from "../../../lib/store";
import { COOKIE, currentYear, ADULT_AGE } from "../../../lib/world";
import { effectiveAttrs } from "../../../lib/items";
import { ensureStats, refillAp } from "../../../lib/quests";
import { wantedLevel, WANTED_MAX } from "../../../lib/darknet";
import { pushMail } from "../../../lib/mail";

const MIN_REWARD = 300; // 数值：最低悬赏金额
const TAKE_AP = 5; // 数值：接单一单要花的行动点
const STRIKE_AP = 10; // 数值：动手一次要花的行动点

function chanceOf(atk, def) {
  const a = ((atk.敏捷 || 1) + (atk.感知 || 1)) / 2; // 攻击方看敏捷与感知
  const d = ((def.感知 || 1) + (def.意志 || 1)) / 2; // 防守方看感知与意志
  return Math.max(0.15, Math.min(0.9, 0.5 + (a - d) * 0.06));
}

export async function POST(req) {
  const jar = await cookies();
  await pullStore(); const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) return Response.json({ error: "没有登录" }, { status: 401 });

  const { action, targetPhone, bountyId } = await req.json();
  const store = readStore();
  const me = store.users[phone];
  const ch = me?.character;
  if (!ch) return Response.json({ error: "还没有角色" }, { status: 404 });

  const age = currentYear(store.world) - ch.birthYear;
  if (age < ADULT_AGE) return Response.json({ error: "成年之前别碰这些" }, { status: 403 });

  const stats = refillAp(me);

  // ---------- 发布悬赏 ----------
  if (action === "post") {
    const target = store.users[targetPhone];
    if (!target?.character) return Response.json({ error: "没有这个目标" }, { status: 404 });
    if (targetPhone === phone) return Response.json({ error: "别悬赏自己" }, { status: 400 });
    if (stats.gold < MIN_REWARD) {
      return Response.json({ error: `至少 ${MIN_REWARD} 金` }, { status: 400 });
    }

    stats.gold -= MIN_REWARD;
    store.bounties = store.bounties || [];
    store.bounties.push({
      id: `b${Date.now()}`,
      targetPhone,
      targetName: target.character.name,
      byPhone: phone,
      byName: ch.name,
      reward: MIN_REWARD,
      at: Date.now(),
      status: "open",
      takerPhone: null,
    });

    // 被悬赏的人会收到风声
    pushMail(target, {
      from: "system",
      fromName: "一个不愿署名的人",
      subject: "有人在打听你",
      body: `今天有人在幽巷挂了一笔钱，写的是你的名字。\n\n金额不高，但挂上去的意思很明确。最近出门的时候，多回头看一眼。`,
    });

    await writeStore(store);
    return Response.json({ ok: true, gold: stats.gold });
  }

  // ---------- 接单 ----------
  if (action === "take") {
    const b = (store.bounties || []).find((x) => x.id === bountyId);
    if (!b) return Response.json({ error: "没有这单" }, { status: 404 });
    if (b.status !== "open") return Response.json({ error: "已经被人接了" }, { status: 400 });
    if (b.targetPhone === phone) return Response.json({ error: "不能接自己的单" }, { status: 400 });
    if (b.byPhone === phone) return Response.json({ error: "这是你自己挂的" }, { status: 400 });
    if (stats.ap < TAKE_AP) return Response.json({ error: `行动点不够，需要 ${TAKE_AP}` }, { status: 400 });

    stats.ap -= TAKE_AP;
    b.status = "taken";
    b.takerPhone = phone;

    await writeStore(store);
    return Response.json({ ok: true, ap: stats.ap });
  }

  // ---------- 动手 ----------
  if (action === "strike") {
    const b = (store.bounties || []).find((x) => x.id === bountyId);
    if (!b) return Response.json({ error: "没有这单" }, { status: 404 });
    if (b.takerPhone !== phone || b.status !== "taken") {
      return Response.json({ error: "这单不在你手上" }, { status: 400 });
    }
    if (stats.ap < STRIKE_AP) return Response.json({ error: `行动点不够，需要 ${STRIKE_AP}` }, { status: 400 });

    const target = store.users[b.targetPhone];
    if (!target?.character) {
      b.status = "done";
      await writeStore(store);
      return Response.json({ error: "目标已经不在了" }, { status: 400 });
    }

    stats.ap -= STRIKE_AP;

    const roll = Math.random();
    const chance = chanceOf(effectiveAttrs(ch, me), effectiveAttrs(target.character, target));

    if (roll >= chance) {
      // 失手：白干，单还在手上
      await writeStore(store);
      return Response.json({ ok: true, success: false, chance, ap: stats.ap });
    }

    // ---- 得手：目标死亡 ----
    const tgtStats = ensureStats(target);
    const loot = Math.floor((tgtStats.gold || 0) * 0.5);
    stats.gold += b.reward + loot;
    tgtStats.gold = (tgtStats.gold || 0) - loot;

    const victimName = target.character.name;
    target.character = null; // 永久死亡：角色没了，重新造人
    target.owned = [];
    target.equipped = {};
    target.quests = {};
    target.stats.points = 0;

    me.wanted = Math.min(WANTED_MAX, wantedLevel(me) + 2);
    b.status = "done";

    pushMail(target, {
      from: "system",
      fromName: "城邦议会",
      subject: "你死了",
      body: `${victimName} 死在了一个没有名字的夜里。\n\n没有人看见凶手，也没有人替你作证。你的钱少了一半，剩下的东西都散了。\n\n你可以重新出生——但这一个 ${victimName}，已经没有了。`,
    });

    pushMail(me, {
      from: "system",
      fromName: "一个不愿署名的人",
      subject: "钱已经放在老地方",
      body: `事情办完了。\n\n钱放在老地方，多出来的是他自己的。\n\n从现在起，你的名字会出现在那张榜上。有人会看见。`,
    });

    await writeStore(store);
    return Response.json({ ok: true, success: true, chance, ap: stats.ap, wanted: me.wanted, loot });
  }

  return Response.json({ error: "不认识这个操作" }, { status: 400 });
}

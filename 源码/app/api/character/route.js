import { cookies } from "next/headers";
import { pullStore, readStore, writeStore, getSessionPhone } from "../../../lib/store";
import {
  COOKIE,
  RACES,
  GENDERS,
  FACTIONS,
  ATTRS,
  ATTR_MIN,
  ATTR_MAX,
  MAX_START_AGE,
  MIN_START_AGE,
  currentYear,
  totalAttrPoints,
} from "../../../lib/world";
import { AP_PER_DAY } from "../../../lib/quests";
import { npcForRace } from "../../../lib/npcs";

export async function POST(req) {
  const jar = await cookies();
  await pullStore(); const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) return Response.json({ error: "没有登录" }, { status: 401 });

  const body = await req.json();
  const name = String(body.name || "").trim();
  const race = RACES.find((r) => r.id === body.race);
  const gender = GENDERS.includes(body.gender) ? body.gender : null;
  const birthMonth = Number(body.birthMonth);
  const birthDay = Number(body.birthDay);
  const startAge = Number(body.startAge);
  const avatar = String(body.avatar || "");

  if (!name || name.length > 12) {
    return Response.json({ error: "名字要 1–12 个字" }, { status: 400 });
  }
  if (!race) return Response.json({ error: "先选一个种族" }, { status: 400 });
  if (!gender) return Response.json({ error: "选一个性别" }, { status: 400 });
  if (!(birthMonth >= 1 && birthMonth <= 12)) {
    return Response.json({ error: "月份不对" }, { status: 400 });
  }
  if (!(birthDay >= 1 && birthDay <= 30)) {
    return Response.json({ error: "日子不对（每月 30 天）" }, { status: 400 });
  }
  if (!Number.isInteger(startAge) || startAge < MIN_START_AGE || startAge > MAX_START_AGE) {
    return Response.json(
      { error: `起始年龄要在 ${MIN_START_AGE}–${MAX_START_AGE} 岁之间` },
      { status: 400 },
    );
  }
  if (!avatar.startsWith("/")) {
    return Response.json({ error: "头像不对" }, { status: 400 });
  }

  // ---- 校验六维：每项 1–10，总和必须正好等于可分配点数 ----
  const rawAttrs = body.attrs || {};
  const attrs = {};
  let sum = 0;
  for (const key of ATTRS) {
    const v = Number(rawAttrs[key]);
    if (!Number.isInteger(v) || v < ATTR_MIN || v > ATTR_MAX) {
      return Response.json({ error: `「${key}」要填 ${ATTR_MIN}–${ATTR_MAX} 之间的整数` }, { status: 400 });
    }
    attrs[key] = v;
    sum += v;
  }
  const need = totalAttrPoints(startAge);
  if (sum !== need) {
    return Response.json({ error: `属性点要刚好分完：需要 ${need} 点，你分了 ${sum} 点` }, { status: 400 });
  }

  const store = readStore();
  const year = currentYear(store.world);

  const character = {
    name,
    race: race.id,
    raceName: race.name,
    gender,
    birthYear: year - startAge, // 起始年龄 N 岁 → 出生年往前推 N 年
    startAge, // 数值：建号时选的起始年龄（存档，用于统计）
    birthMonth,
    birthDay,
    avatar,
    attrs, // 数值：六维属性
    faction: null,
    createdAt: Date.now(),
  };

  store.users[phone].character = character;

  // 按种族分配一位导师（系统角色），之后由他发私信做引导
  store.users[phone].npcId = npcForRace(race.id).id;

  // 建号时就把数值初始化好，免得数据文件里缺字段
  if (!store.users[phone].stats) {
    store.users[phone].stats = {
      ap: AP_PER_DAY, // 数值：初始行动点
      apAt: Date.now(), // 数值：行动点计时起点
      points: 0, // 数值：初始任务点
      gold: 0, // 数值：初始金币
    };
  }
  if (!store.users[phone].quests) store.users[phone].quests = {};

  await writeStore(store);

  return Response.json({ ok: true, character });
}

export async function PATCH(req) {
  const jar = await cookies();
  await pullStore(); const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) return Response.json({ error: "没有登录" }, { status: 401 });

  const body = await req.json();
  const store = readStore();
  const ch = store.users[phone]?.character;
  if (!ch) return Response.json({ error: "还没有角色" }, { status: 404 });

  if (Object.prototype.hasOwnProperty.call(body, "faction")) {
    const age = currentYear(store.world) - ch.birthYear;
    if (age < 16) {
      return Response.json({ error: "要到 16 岁才能选择阵营" }, { status: 403 });
    }
    if (body.faction !== null && !FACTIONS.some((f) => f.id === body.faction)) {
      return Response.json({ error: "没有这个阵营" }, { status: 400 });
    }
    ch.faction = body.faction;
  }

  await writeStore(store);
  return Response.json({ ok: true, character: ch });
}

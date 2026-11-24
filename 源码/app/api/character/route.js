import { cookies } from "next/headers";
import { readStore, writeStore, getSessionPhone } from "../../../lib/store";
import { COOKIE, RACES, GENDERS, FACTIONS, currentYear } from "../../../lib/world";

export async function POST(req) {
  const jar = await cookies();
  const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) return Response.json({ error: "没有登录" }, { status: 401 });

  const body = await req.json();
  const name = String(body.name || "").trim();
  const race = RACES.find((r) => r.id === body.race);
  const gender = GENDERS.includes(body.gender) ? body.gender : null;
  const birthMonth = Number(body.birthMonth);
  const birthDay = Number(body.birthDay);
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
  if (!avatar.startsWith("/")) {
    return Response.json({ error: "头像不对" }, { status: 400 });
  }

  const store = readStore();
  const year = currentYear(store.world);

  const character = {
    name,
    race: race.id,
    raceName: race.name,
    gender,
    birthYear: year,
    birthMonth,
    birthDay,
    avatar,
    faction: null,
    createdAt: Date.now(),
  };

  store.users[phone].character = character;
  writeStore(store);

  return Response.json({ ok: true, character });
}

export async function PATCH(req) {
  const jar = await cookies();
  const phone = getSessionPhone(jar.get(COOKIE)?.value);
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

  writeStore(store);
  return Response.json({ ok: true, character: ch });
}

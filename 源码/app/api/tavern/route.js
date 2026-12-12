import { cookies } from "next/headers";
import crypto from "crypto";
import { pullStore, readStore, writeStore, getSessionPhone } from "../../../lib/store";
import { COOKIE } from "../../../lib/world";

const MAX_LEN = 300; // 数值：一条留言最多多少字
const COOLDOWN = 20 * 1000; // 数值：同一个人两次发言至少间隔多少毫秒
const KEEP = 200; // 数值：最多保留多少条留言

export async function POST(req) {
  const jar = await cookies();
  await pullStore(); const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) return Response.json({ error: "没有登录" }, { status: 401 });

  const { text } = await req.json();
  const body = String(text || "").trim();

  if (!body) return Response.json({ error: "说点什么" }, { status: 400 });
  if (body.length > MAX_LEN) {
    return Response.json({ error: `最多 ${MAX_LEN} 个字` }, { status: 400 });
  }

  const store = readStore();
  const user = store.users[phone];
  if (!user?.character) return Response.json({ error: "还没有角色" }, { status: 404 });

  const list = Array.isArray(store.messages) ? store.messages : [];
  const mine = [...list].reverse().find((m) => m.phone === phone);
  if (mine && Date.now() - mine.at < COOLDOWN) {
    return Response.json({ error: "刚说过一句，喘口气再来" }, { status: 429 });
  }

  const msg = {
    id: crypto.randomUUID(),
    phone,
    name: user.character.name,
    race: user.character.raceName,
    text: body,
    at: Date.now(),
  };

  store.messages = [...list, msg].slice(-KEEP);
  await writeStore(store);

  return Response.json({ ok: true, message: msg });
}

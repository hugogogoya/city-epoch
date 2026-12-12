import { cookies } from "next/headers";
import { pullStore, readStore, writeStore, getSessionPhone } from "../../../lib/store";
import { COOKIE } from "../../../lib/world";
import { pushMail } from "../../../lib/mail";

// 给另一个玩家写私信
export async function POST(req) {
  const jar = await cookies();
  await pullStore(); const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) return Response.json({ error: "没有登录" }, { status: 401 });

  const { to, text } = await req.json();
  const body = String(text || "").trim();
  if (!body) return Response.json({ error: "写点什么" }, { status: 400 });
  if (body.length > 300) return Response.json({ error: "最多 300 字" }, { status: 400 });
  if (to === phone) return Response.json({ error: "别给自己写信" }, { status: 400 });

  const store = readStore();
  const me = store.users[phone];
  const target = store.users[to];
  if (!me?.character) return Response.json({ error: "你还没有角色" }, { status: 404 });
  if (!target?.character) return Response.json({ error: "没有这个收信人" }, { status: 404 });

  pushMail(target, {
    from: phone,
    fromName: me.character.name,
    subject: `${me.character.name} 写给你的一封信`,
    body,
  });

  await writeStore(store);
  return Response.json({ ok: true });
}

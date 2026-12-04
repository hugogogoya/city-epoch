import { cookies } from "next/headers";
import crypto from "crypto";
import { pullStore, readStore, writeStore } from "../../../../lib/store";
import { COOKIE } from "../../../../lib/world";

export async function POST(req) {
  const { phone, code } = await req.json();
  await pullStore(); const store = readStore();
  const rec = store.codes[phone];

  // 口令模式：部署到公网后没有真短信，用一个统一口令代替验证码
  const beta = process.env.BETA_PASSWORD || "";
  const byBeta = beta && String(code || "").trim() === beta;

  if (!byBeta && !rec) {
    return Response.json({ error: "先获取验证码" }, { status: 400 });
  }
  if (!byBeta && Date.now() > rec.exp) {
    delete store.codes[phone];
    await writeStore(store);
    return Response.json({ error: "验证码过期了，重新发一次" }, { status: 400 });
  }
  if (!byBeta && rec.tries >= 5) {
    return Response.json({ error: "试错太多次，重新获取" }, { status: 429 });
  }
  if (!byBeta && String(code || "").trim() !== rec.code) {
    rec.tries += 1;
    await writeStore(store);
    return Response.json({ error: "验证码不对" }, { status: 400 });
  }

  if (rec) delete store.codes[phone];

  const sid = crypto.randomBytes(24).toString("hex");
  store.sessions[sid] = { phone, exp: Date.now() + 30 * 86400000 };

  if (!store.users[phone]) {
    store.users[phone] = { phone, createdAt: Date.now(), character: null };
  }

  await writeStore(store);

  const jar = await cookies();
  jar.set(COOKIE, sid, {
    httpOnly: true,
    path: "/",
    maxAge: 30 * 86400,
    sameSite: "lax",
  });

  return Response.json({
    ok: true,
    hasCharacter: Boolean(store.users[phone].character),
  });
}

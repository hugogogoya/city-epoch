import { pullStore, readStore, writeStore } from "../../../../lib/store";

export async function POST(req) {
  const { phone } = await req.json();

  if (!/^1[3-9]\d{9}$/.test(String(phone || ""))) {
    return Response.json({ error: "手机号看起来不对" }, { status: 400 });
  }

  await pullStore(); const store = readStore();
  const code = String(Math.floor(100000 + Math.random() * 900000));

  store.codes[phone] = {
    code,
    exp: Date.now() + 5 * 60 * 1000,
    tries: 0,
    sentAt: Date.now(),
  };
  await writeStore(store);

  // 演示模式：没有接短信服务，验证码直接返回给前端显示。
  // 部署到公网时设置 BETA_PASSWORD，改成"统一口令"，页面上不再显示验证码。
  const betaMode = Boolean(process.env.BETA_PASSWORD);
  return Response.json({ ok: true, demoCode: betaMode ? "" : code, beta: betaMode });
}

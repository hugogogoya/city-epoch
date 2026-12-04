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
  writeStore(store);

  // 演示模式：没有接短信服务，验证码直接返回给前端显示。
  // 接上阿里云/腾讯云短信后，删掉 demoCode 这一行即可。
  return Response.json({ ok: true, demoCode: code });
}

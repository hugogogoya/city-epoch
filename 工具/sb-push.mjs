// 把本地存档推到 Supabase，并读回来校验
import fs from "fs";

const URL = process.env.SB_URL;
const KEY = process.env.SB_KEY;
const FILE = process.env.STORE_FILE;

const headers = {
  apikey: KEY,
  Authorization: `Bearer ${KEY}`,
  "Content-Type": "application/json",
};

async function main() {
  const raw = fs.readFileSync(FILE, "utf8");
  const data = JSON.parse(raw);
  console.log("本地玩家:", Object.keys(data.users || {}).join(", "));

  // 1) 推上去
  const up = await fetch(`${URL}/rest/v1/store`, {
    method: "POST",
    headers: { ...headers, Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify([{ id: "main", data, updated_at: new Date().toISOString() }]),
  });
  console.log("上传状态:", up.status, up.ok ? "ok" : await up.text());
  if (!up.ok) process.exit(1);

  // 2) 读回来
  const r = await fetch(`${URL}/rest/v1/store?id=eq.main&select=data,updated_at`, { headers });
  const rows = await r.json();
  const back = rows?.[0]?.data;
  if (!back) {
    console.log("读回失败：表里没有 main 这一行");
    process.exit(1);
  }

  const users = Object.keys(back.users || {});
  console.log("云端玩家:", users.join(", "));
  console.log("云端酒馆留言:", (back.messages || []).length, "条");
  console.log("云端世界进度:", back.world?.progress ?? 0);
  console.log("updated_at:", rows[0].updated_at);
  console.log("大小:", JSON.stringify(back).length, "字节");
}

main().catch((e) => {
  console.error("ERR", e.message);
  process.exit(1);
});

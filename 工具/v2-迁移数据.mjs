// ============================================================
// 把旧存档（.data/store.json）拆进 v2 的 8 张表
// 用法（在 源码 目录下）：
//   node ..\工具\v2-迁移数据.mjs
// 需要环境变量 SB_URL / SB_KEY（可在脚本里直接改下面的常量）
// ============================================================
import fs from "fs";
import path from "path";

const SB_URL = process.env.SB_URL || "https://bjttwibehzzmctejpbqi.supabase.co";
const SB_KEY = process.env.SB_KEY || "";
const FILE = process.env.STORE_FILE || path.join(process.cwd(), ".data", "store.json");

const H = {
  apikey: SB_KEY,
  Authorization: `Bearer ${SB_KEY}`,
  "Content-Type": "application/json",
};

async function insert(table, rows) {
  if (!rows.length) {
    console.log(`  ${table}: 0 行`);
    return;
  }
  const r = await fetch(`${SB_URL}/rest/v1/${table}`, {
    method: "POST",
    headers: { ...H, Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify(rows),
  });
  if (!r.ok) {
    console.log(`  ${table}: 失败 ${r.status} ${(await r.text()).slice(0, 300)}`);
    return;
  }
  console.log(`  ${table}: ${rows.length} 行 ✓`);
}

async function main() {
  const store = JSON.parse(fs.readFileSync(FILE, "utf8"));
  const users = Object.values(store.users || {});

  console.log("迁移开始，玩家数:", users.length);

  // 1) 世界
  const w = store.world || {};
  await insert("world", [
    {
      id: "main",
      base_year: w.baseYear ?? 121,
      launch_at: w.launchAt ?? Date.now(),
      season: w.season ?? 1,
      progress: w.progress ?? 0,
      settled_season: w.settledSeason ?? 1,
    },
  ]);

  // 2) 玩家 + 角色 + 任务 + 信件
  const userRows = [];
  const charRows = [];
  const questRows = [];
  const mailRows = [];
  const sessionRows = [];

  for (const u of users) {
    const s = u.stats || {};
    userRows.push({
      phone: u.phone,
      npc_id: u.npcId || null,
      wanted: u.wanted || 0,
      ap: s.ap ?? 20,
      ap_at: s.apAt ?? Date.now(),
      points: s.points || 0,
      gold: s.gold || 0,
      mail_tags: u.mailTags || [],
      created_at: u.createdAt || null,
    });

    const ch = u.character;
    if (ch) {
      charRows.push({
        phone: u.phone,
        name: ch.name,
        race: ch.race,
        race_name: ch.raceName || null,
        gender: ch.gender || null,
        birth_year: ch.birthYear ?? null,
        start_age: ch.startAge ?? null,
        birth_month: ch.birthMonth ?? null,
        birth_day: ch.birthDay ?? null,
        avatar: ch.avatar || null,
        attrs: ch.attrs || {},
        faction: ch.faction || null,
        created_at: ch.createdAt || null,
      });
    }

    const items = u.quests?.items || {};
    for (const [taskId, q] of Object.entries(items)) {
      questRows.push({
        phone: u.phone,
        task_id: Number(taskId),
        status: q.status,
        accepted_at: q.acceptedAt ?? null,
        done_at: q.doneAt ?? null,
      });
    }

    for (const m of u.mails || []) {
      mailRows.push({
        id: m.id,
        phone: u.phone,
        from_id: m.from || null,
        from_name: m.fromName || null,
        subject: m.subject || null,
        body: m.body || null,
        tag: m.tag || null,
        is_read: Boolean(m.read),
        at: m.at || Date.now(),
      });
    }
  }

  for (const [sid, s] of Object.entries(store.sessions || {})) {
    sessionRows.push({ sid, phone: s.phone, exp: s.exp ?? null });
  }

  await insert("users", userRows);
  await insert("characters", charRows);
  await insert("quests", questRows);
  await insert("mails", mailRows);
  await insert("sessions", sessionRows);

  // 3) 酒馆 / 悬赏
  await insert(
    "messages",
    (store.messages || []).map((m) => ({
      id: m.id,
      phone: m.phone,
      name: m.name || null,
      race: m.race || null,
      content: m.text,
      at: m.at,
    })),
  );

  await insert(
    "bounties",
    (store.bounties || []).map((b) => ({
      id: b.id,
      target_phone: b.targetPhone,
      target_name: b.targetName || null,
      by_phone: b.byPhone,
      by_name: b.byName || null,
      reward: b.reward,
      status: b.status,
      taker_phone: b.takerPhone || null,
      at: b.at,
    })),
  );

  console.log("迁移完成。旧表 store 先别删，等 v2 验证通过再删。");
}

main().catch((e) => {
  console.error("失败:", e.message);
  process.exit(1);
});

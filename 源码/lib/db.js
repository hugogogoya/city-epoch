// ============================================================
// 数据库层（v2）：按表读写 Supabase
// - loadStore()：把 8 张表拼回一份"像旧存档"的对象，页面代码不用改
// - saveDiff(prev, next)：只把变了的行写回去
//   · 数字（行动点/金币/任务点/世界进度）用"读出→算新值→带上旧值做条件更新"，
//     撞车就重试，所以不会互相覆盖
//   · 其余按主键 upsert，天然只影响自己那一行
// ============================================================

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SB_KEY = process.env.SUPABASE_ANON_KEY || "";
export const USING_CLOUD = Boolean(SB_URL && SB_KEY);

async function rest(path, init = {}) {
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SB_KEY,
      Authorization: `Bearer ${SB_KEY}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`REST ${path} -> ${r.status} ${(await r.text()).slice(0, 200)}`);
  const txt = await r.text();
  return txt ? JSON.parse(txt) : null;
}

// ---------- 读 ----------

export async function loadStore() {
  const [worldRows, userRows, charRows, questRows, mailRows, msgRows, bountyRows, sessionRows] =
    await Promise.all([
      rest("world?select=*&limit=1"),
      rest("users?select=*"),
      rest("characters?select=*"),
      rest("quests?select=*"),
      rest("mails?select=*&order=at.asc"),
      rest("messages?select=*&order=at.asc"),
      rest("bounties?select=*&order=at.asc"),
      rest("sessions?select=*"),
    ]);

  const w = worldRows?.[0] || {};
  const store = {
    world: {
      baseYear: w.base_year ?? 121,
      launchAt: w.launch_at ?? Date.now(),
      season: w.season ?? 1,
      progress: Number(w.progress ?? 0),
      settledSeason: w.settled_season ?? 1,
    },
    users: {},
    sessions: {},
    codes: {},
    messages: [],
    bounties: [],
    hallOfFame: [],
  };

  // 用户基本信息
  for (const u of userRows || []) {
    store.users[u.phone] = {
      phone: u.phone,
      npcId: u.npc_id || null,
      wanted: u.wanted ?? 0,
      stats: {
        ap: u.ap ?? 20,
        apAt: Number(u.ap_at ?? 0) || Date.now(),
        points: u.points ?? 0,
        gold: u.gold ?? 0,
      },
      mailTags: Array.isArray(u.mail_tags) ? u.mail_tags : [],
      mails: [],
      quests: { period: 0, items: {} },
      character: null,
      owned: [], // 拥有的装备 id（存在 characters.owned 里）
      equipped: {}, // 三个槽位装了什么（存在 characters.equipped 里）
    };
  }

  // 角色
  for (const c of charRows || []) {
    const u = store.users[c.phone];
    if (!u) continue;
    u.character = {
      name: c.name,
      race: c.race,
      raceName: c.race_name,
      gender: c.gender,
      birthYear: c.birth_year,
      startAge: c.start_age,
      birthMonth: c.birth_month,
      birthDay: c.birth_day,
      avatar: c.avatar,
      attrs: c.attrs || {},
      faction: c.faction,
      createdAt: Number(c.created_at) || null,
    };
    u.owned = Array.isArray(c.owned) ? c.owned : [];
    u.equipped = c.equipped && typeof c.equipped === "object" ? c.equipped : {};
  }

  // 任务（task_id = -1 的那一行存"期号"）
  for (const q of questRows || []) {
    const u = store.users[q.phone];
    if (!u) continue;
    if (q.task_id === -1) {
      u.quests.period = Number(q.status) || 0;
    } else {
      u.quests.items[q.task_id] = {
        status: q.status,
        acceptedAt: q.accepted_at ? Number(q.accepted_at) : undefined,
        doneAt: q.done_at ? Number(q.done_at) : undefined,
      };
    }
  }

  // 信
  for (const m of mailRows || []) {
    const u = store.users[m.phone];
    if (!u) continue;
    u.mails.push({
      id: m.id,
      from: m.from_id,
      fromName: m.from_name,
      subject: m.subject,
      body: m.body,
      tag: m.tag,
      read: Boolean(m.is_read),
      at: Number(m.at),
    });
  }

  // 酒馆
  store.messages = (msgRows || []).map((m) => ({
    id: m.id,
    phone: m.phone,
    name: m.name,
    race: m.race,
    text: m.content,
    at: Number(m.at),
  }));

  // 悬赏
  store.bounties = (bountyRows || []).map((b) => ({
    id: b.id,
    targetPhone: b.target_phone,
    targetName: b.target_name,
    byPhone: b.by_phone,
    byName: b.by_name,
    reward: b.reward,
    status: b.status,
    takerPhone: b.taker_phone,
    at: Number(b.at),
  }));

  // 会话 / 验证码
  for (const s of sessionRows || []) {
    if (String(s.sid).startsWith("code:")) {
      const phone = String(s.sid).slice(5);
      store.codes[phone] = { code: s.phone, exp: Number(s.exp) || 0 };
    } else {
      store.sessions[s.sid] = { phone: s.phone, exp: Number(s.exp) || undefined };
    }
  }

  return store;
}

// ---------- 写：只有变化的部分 ----------

function eq(a, b) {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}

// 数字字段的安全加法：读出当前值 → 算目标 → 带上旧值做条件更新，失败重试
async function bumpNumber(table, idFilter, col, delta, retries = 6) {
  if (!delta) return;
  for (let i = 0; i < retries; i++) {
    const rows = await rest(`${table}?${idFilter}&select=${col}`);
    if (!rows?.length) return;
    const cur = Number(rows[0][col] ?? 0);
    const next = cur + delta;
    const r = await fetch(`${SB_URL}/rest/v1/${table}?${idFilter}&${col}=eq.${cur}`, {
      method: "PATCH",
      headers: {
        apikey: SB_KEY,
        Authorization: `Bearer ${SB_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({ [col]: next }),
    });
    if (!r.ok) throw new Error(`bump ${table}.${col} -> ${r.status}`);
    const updated = await r.json();
    if (Array.isArray(updated) && updated.length > 0) return; // 成功
    // 被别人抢先改了，重来
  }
}

async function upsert(table, rows) {
  if (!rows.length) return;
  const r = await fetch(`${SB_URL}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      apikey: SB_KEY,
      Authorization: `Bearer ${SB_KEY}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify(rows),
  });
  if (!r.ok) throw new Error(`upsert ${table} -> ${r.status} ${(await r.text()).slice(0, 200)}`);
}

async function del(table, filter) {
  const r = await fetch(`${SB_URL}/rest/v1/${table}?${filter}`, {
    method: "DELETE",
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
  });
  if (!r.ok) throw new Error(`delete ${table} -> ${r.status}`);
}

export async function saveDiff(prev, next) {
  if (!USING_CLOUD || !prev) return false;

  // ---- 世界 ----
  if (next.world.progress !== prev.world.progress) {
    await bumpNumber("world", "id=eq.main", "progress", next.world.progress - prev.world.progress);
  }
  if (next.world.settledSeason !== prev.world.settledSeason) {
    await rest("world?id=eq.main", {
      method: "PATCH",
      body: JSON.stringify({ settled_season: next.world.settledSeason, season: next.world.season }),
    });
  }

  // ---- 用户 ----
  const userPatches = [];
  const charRows = [];
  const questRows = [];
  const questDeletes = [];
  const mailRows = [];

  for (const [phone, u] of Object.entries(next.users || {})) {
    const p = prev.users?.[phone];

    if (!p) {
      // 新玩家：整行插入
      userPatches.push({
        phone,
        npc_id: u.npcId || null,
        wanted: u.wanted || 0,
        ap: u.stats?.ap ?? 20,
        ap_at: u.stats?.apAt ?? Date.now(),
        points: u.stats?.points ?? 0,
        gold: u.stats?.gold ?? 0,
        mail_tags: u.mailTags || [],
      });
    } else {
      // 行动点 / 任务点 / 金币：用增量，避免互相覆盖
      await bumpNumber("users", `phone=eq.${encodeURIComponent(phone)}`, "ap", (u.stats?.ap ?? 0) - (p.stats?.ap ?? 0));
      await bumpNumber("users", `phone=eq.${encodeURIComponent(phone)}`, "points", (u.stats?.points ?? 0) - (p.stats?.points ?? 0));
      await bumpNumber("users", `phone=eq.${encodeURIComponent(phone)}`, "gold", (u.stats?.gold ?? 0) - (p.stats?.gold ?? 0));

      const patch = {};
      if ((u.wanted || 0) !== (p.wanted || 0)) patch.wanted = u.wanted || 0;
      if ((u.npcId || null) !== (p.npcId || null)) patch.npc_id = u.npcId || null;
      if (!eq(u.mailTags || [], p.mailTags || [])) patch.mail_tags = u.mailTags || [];
      if (u.stats?.apAt !== p.stats?.apAt) patch.ap_at = u.stats?.apAt ?? Date.now();
      if (Object.keys(patch).length) {
        await rest(`users?phone=eq.${encodeURIComponent(phone)}`, {
          method: "PATCH",
          body: JSON.stringify(patch),
        });
      }
    }

    // 角色
    // 角色（含装备：owned / equipped 存在 characters 表里）
    const ownedChanged = !eq(u.owned || [], p?.owned || []);
    const equippedChanged = !eq(u.equipped || {}, p?.equipped || {});
    if (u.character && (!eq(u.character, p?.character) || ownedChanged || equippedChanged)) {
      const c = u.character;
      charRows.push({
        phone,
        name: c.name,
        race: c.race,
        race_name: c.raceName || null,
        gender: c.gender || null,
        birth_year: c.birthYear ?? null,
        start_age: c.startAge ?? null,
        birth_month: c.birthMonth ?? null,
        birth_day: c.birthDay ?? null,
        avatar: c.avatar || null,
        attrs: c.attrs || {},
        owned: u.owned || [],
        equipped: u.equipped || {},
        faction: c.faction || null,
        created_at: c.createdAt || null,
      });
    }

    // 任务：期号 + 每一条状态
    const prevQ = p?.quests?.items || {};
    const nextQ = u.quests?.items || {};
    if ((u.quests?.period ?? 0) !== (p?.quests?.period ?? 0)) {
      // 期号存在 task_id = -1 这一行里；字段必须和下面保持一致，否则批量插入会被拒
      questRows.push({
        phone,
        task_id: -1,
        status: String(u.quests?.period ?? 0),
        accepted_at: null,
        done_at: null,
      });
    }
    for (const [taskId, q] of Object.entries(nextQ)) {
      if (String(q.status) !== String(prevQ[taskId]?.status ?? "")) {
        questRows.push({
          phone,
          task_id: Number(taskId),
          status: q.status,
          accepted_at: q.acceptedAt ?? null,
          done_at: q.doneAt ?? null,
        });
      }
    }
    for (const taskId of Object.keys(prevQ)) {
      if (!nextQ[taskId]) questDeletes.push({ phone, taskId: Number(taskId) });
    }

    // 新信
    const prevMailIds = new Set((p?.mails || []).map((m) => m.id));
    for (const m of u.mails || []) {
      if (!prevMailIds.has(m.id)) {
        mailRows.push({
          id: m.id,
          phone,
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
    // 已读状态变化
    const readChanged = (u.mails || []).filter((m) => {
      const old = (p?.mails || []).find((x) => x.id === m.id);
      return old && old.read !== m.read;
    });
    for (const m of readChanged) {
      await rest(`mails?id=eq.${encodeURIComponent(m.id)}`, {
        method: "PATCH",
        body: JSON.stringify({ is_read: Boolean(m.read) }),
      });
    }
  }

  if (userPatches.length) await upsert("users", userPatches);
  if (charRows.length) await upsert("characters", charRows);
  if (questRows.length) await upsert("quests", questRows);
  for (const d of questDeletes) {
    await del("quests", `phone=eq.${encodeURIComponent(d.phone)}&task_id=eq.${d.taskId}`);
  }
  if (mailRows.length) await upsert("mails", mailRows);

  // ---- 酒馆 ----
  const prevMsg = new Set((prev.messages || []).map((m) => m.id));
  const newMsgs = (next.messages || [])
    .filter((m) => !prevMsg.has(m.id))
    .map((m) => ({
      id: m.id,
      phone: m.phone,
      name: m.name || null,
      race: m.race || null,
      content: m.text,
      at: m.at,
    }));
  if (newMsgs.length) await upsert("messages", newMsgs);

  // ---- 悬赏 ----
  const prevB = new Map((prev.bounties || []).map((b) => [b.id, b]));
  const changedB = (next.bounties || [])
    .filter((b) => !eq(b, prevB.get(b.id)))
    .map((b) => ({
      id: b.id,
      target_phone: b.targetPhone,
      target_name: b.targetName || null,
      by_phone: b.byPhone,
      by_name: b.byName || null,
      reward: b.reward,
      status: b.status,
      taker_phone: b.takerPhone || null,
      at: b.at,
    }));
  if (changedB.length) await upsert("bounties", changedB);

  // ---- 会话 / 验证码 ----
  const sessionRows = [];
  for (const [sid, s] of Object.entries(next.sessions || {})) {
    if (!eq(s, prev.sessions?.[sid])) sessionRows.push({ sid, phone: s.phone, exp: s.exp ?? null });
  }
  for (const [phone, c] of Object.entries(next.codes || {})) {
    if (!eq(c, prev.codes?.[phone])) {
      sessionRows.push({ sid: `code:${phone}`, phone: c.code, exp: c.exp ?? null });
    }
  }
  if (sessionRows.length) await upsert("sessions", sessionRows);

  for (const sid of Object.keys(prev.sessions || {})) {
    if (!next.sessions?.[sid]) await del("sessions", `sid=eq.${encodeURIComponent(sid)}`);
  }
  for (const phone of Object.keys(prev.codes || {})) {
    if (!next.codes?.[phone]) await del("sessions", `sid=eq.${encodeURIComponent(`code:${phone}`)}`);
  }

  return true;
}


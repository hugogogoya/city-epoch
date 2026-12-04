// ============================================================
// 存储：优先走 Supabase（云端），失败时回落到本地 JSON 文件
// 云端只有一张表 store：id='main' + data(jsonb)，整份档案存在里面
// 本地文件（源码/.data/store.json）当作缓存，断网也能玩
// ============================================================

import fs from "fs";
import path from "path";

const DIR = path.join(process.cwd(), ".data"); // 本地缓存目录
const FILE = path.join(DIR, "store.json"); // 本地缓存文件

// 云端配置（写在 .env.local 里；没配就一直用本地文件）
const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SB_KEY = process.env.SUPABASE_ANON_KEY || "";
export const USING_CLOUD = Boolean(SB_URL && SB_KEY);

// 空档案的初始模样（第一次运行、或文件被删掉时会用这个）
function empty() {
  const now = Date.now();
  return {
    world: {
      baseYear: 121, // 数值：世界起始年份（德里纪元 121 年）
      launchAt: now, // 数值：开服时间戳，全服共用的时间起点
      season: 1, // 数值：第几赛季
      progress: 0, // 数值：世界进度 0–100（全服共享，完成世界任务会推进）
      settledSeason: 1, // 数值：已经结算到第几赛季
    },
    users: {}, // 玩家：键是手机号
    sessions: {}, // 登录会话：键是随机串
    codes: {}, // 验证码：键是手机号（5 分钟过期）
    messages: [], // 酒馆留言：所有人共用一份
    bounties: [], // 玩家之间的悬赏（PvP）
    hallOfFame: [], // 历届赛季前三
  };
}

function normalize(s) {
  const base = empty();
  return {
    ...base,
    ...s,
    world: { ...base.world, ...(s.world || {}) },
    users: s.users || {},
    sessions: s.sessions || {},
    codes: s.codes || {},
    messages: s.messages || [],
    bounties: s.bounties || [],
    hallOfFame: s.hallOfFame || [],
  };
}

function saveLocal(s) {
  try {
    fs.mkdirSync(DIR, { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(s, null, 2), "utf8");
  } catch {}
}

// 读取档案（同步，读本地缓存；进页面/接口前先调 pullStore 同步云端）
export function readStore() {
  try {
    return normalize(JSON.parse(fs.readFileSync(FILE, "utf8")));
  } catch {
    const s = empty();
    saveLocal(s);
    return s;
  }
}

// 写档案：本地立刻写，云端尽量写（不阻塞页面）
export function writeStore(s) {
  saveLocal(s);
  if (USING_CLOUD) {
    return pushStore(s).catch(() => false);
  }
  return Promise.resolve(false);
}

// ---------- 云端读写 ----------

function headers() {
  return {
    apikey: SB_KEY,
    Authorization: `Bearer ${SB_KEY}`,
    "Content-Type": "application/json",
  };
}

// 从云端拉一份，覆盖本地缓存。返回是否成功。
export async function pullStore() {
  if (!USING_CLOUD) return false;
  try {
    const r = await fetch(`${SB_URL}/rest/v1/store?id=eq.main&select=data`, {
      headers: headers(),
      cache: "no-store",
    });
    if (!r.ok) return false;
    const rows = await r.json();
    const data = rows?.[0]?.data;
    if (!data || typeof data !== "object") return false;

    // 会话和验证码是"这台机器上的临时状态"，云端可能还没收到刚写的那份，
    // 所以这里做一次合并，避免刚登录就被云端旧数据冲掉。
    const local = readStore();
    data.sessions = { ...(data.sessions || {}), ...(local.sessions || {}) };
    data.codes = { ...(data.codes || {}), ...(local.codes || {}) };

    saveLocal(normalize(data));
    return true;
  } catch {
    return false;
  }
}

// 把整份档案推到云端（整行覆盖）
export async function pushStore(s) {
  if (!USING_CLOUD) return false;
  try {
    const r = await fetch(`${SB_URL}/rest/v1/store`, {
      method: "POST",
      headers: { ...headers(), Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify([{ id: "main", data: s, updated_at: new Date().toISOString() }]),
    });
    return r.ok;
  } catch {
    return false;
  }
}

// 根据登录凭证（cookie 里的随机串）找到手机号
export function getSessionPhone(sid) {
  if (!sid) return null;
  const store = readStore();
  const s = store.sessions[sid];
  if (!s) return null;
  if (s.exp && Date.now() > s.exp) return null; // 会话过期（30 天）
  return s.phone;
}

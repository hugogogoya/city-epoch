// ============================================================
// 本地 JSON 存储：账号、角色、会话、行动点、任务状态、世界时钟
// 文件位置：源码/.data/store.json（删了这个文件 = 删档）
// ============================================================

import fs from "fs";
import path from "path";

const DIR = path.join(process.cwd(), ".data"); // 数据目录
const FILE = path.join(DIR, "store.json"); // 数据文件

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

// 读取档案（文件不存在就新建一个）
export function readStore() {
  try {
    const raw = fs.readFileSync(FILE, "utf8");
    const s = JSON.parse(raw);
    const base = empty();
    return {
      ...base,
      ...s,
      world: { ...base.world, ...(s.world || {}) },
      users: s.users || {},
      sessions: s.sessions || {},
      codes: s.codes || {},
    };
  } catch {
    const s = empty();
    try {
      fs.mkdirSync(DIR, { recursive: true });
      fs.writeFileSync(FILE, JSON.stringify(s, null, 2), "utf8");
    } catch {}
    return s;
  }
}

// 写档案（每次改动都要调用，不然改动只在内存里）
export function writeStore(s) {
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(s, null, 2), "utf8");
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

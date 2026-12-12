// ============================================================
// 存储入口（v2）
// 有云：pullStore() 从 8 张表拼出一份存档放进内存；
//        writeStore() 只把"变了的行"写回去（见 lib/db.js）
// 没云/断网：回落到本地文件 .data/store.json，单机也能玩
// ============================================================

import fs from "fs";
import path from "path";
import { USING_CLOUD, loadStore, saveDiff } from "./db";

const DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DIR, "store.json");

let current = null; // 本次请求的内存副本
let baseline = null; // 拉取时的原始快照，用来算差异（页面会就地修改 current）
let cloudDown = false; // 云端是否连不上（连不上就进入只读模式，避免改动和云端分叉）

function empty() {
  const now = Date.now();
  return {
    world: {
      baseYear: 121,
      launchAt: now,
      season: 1,
      progress: 0,
      settledSeason: 1,
    },
    users: {},
    sessions: {},
    codes: {},
    messages: [],
    bounties: [],
    hallOfFame: [],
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

// Vercel 上文件系统是只读的（除了 /tmp），所以那里只走内存 + 云端，不碰磁盘
const NO_FS = Boolean(process.env.VERCEL);

function localRead() {
  if (NO_FS) return empty();
  try {
    return normalize(JSON.parse(fs.readFileSync(FILE, "utf8")));
  } catch {
    const s = empty();
    localSave(s);
    return s;
  }
}

function localSave(s) {
  if (NO_FS) return; // 云端部署时不写本地文件
  try {
    fs.mkdirSync(DIR, { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(s, null, 2), "utf8");
  } catch {}
}

// 进页面/接口前调用：把最新状态装进内存
export async function pullStore() {
  if (USING_CLOUD) {
    try {
      current = normalize(await loadStore());
      baseline = structuredClone(current);
      cloudDown = false;
      localSave(current); // 顺手留一份本地缓存
      return true;
    } catch {
      // 云端不可用 → 用本地缓存继续，但标记成只读
      cloudDown = true;
    }
  }
  current = localRead();
  baseline = structuredClone(current);
  return false;
}

// 同步读（页面里到处在用；前提是先 await pullStore()）
export function readStore() {
  if (!current) current = localRead();
  return current;
}

// 写：先更新内存和本地，再把差异写回云端
// 页面是"就地修改" current 的，所以差异要拿拉取时的 baseline 来比
export function writeStore(next) {
  const prev = baseline ? structuredClone(baseline) : null;
  current = normalize(next);
  baseline = structuredClone(current);
  localSave(current);
  if (USING_CLOUD && prev) {
    return saveDiff(prev, current).catch((e) => { console.error("[saveDiff]", e.message); return false; });
  }
  return Promise.resolve(false);
}

// 根据登录凭证（cookie 里的随机串）找到手机号
export function getSessionPhone(sid) {
  if (!sid) return null;
  const store = readStore();
  const s = store.sessions[sid];
  if (!s) return null;
  if (s.exp && Date.now() > s.exp) return null;
  return s.phone;
}

export function isCloudDown() {
  return USING_CLOUD && cloudDown;
}

export { USING_CLOUD };


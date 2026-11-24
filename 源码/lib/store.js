import fs from "fs";
import path from "path";

const DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DIR, "store.json");

function empty() {
  const now = Date.now();
  return {
    world: { baseYear: 121, launchAt: now, offset: 0 },
    users: {},
    sessions: {},
    codes: {},
  };
}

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

export function writeStore(s) {
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(s, null, 2), "utf8");
}

export function saveCharacter(phone, character) {
  const store = readStore();
  const user = store.users[phone];
  if (!user) return null;
  user.character = character;
  writeStore(store);
  return character;
}

export function getSessionPhone(sid) {
  if (!sid) return null;
  const store = readStore();
  const s = store.sessions[sid];
  if (!s) return null;
  if (s.exp && Date.now() > s.exp) return null;
  return s.phone;
}

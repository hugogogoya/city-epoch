import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { pullStore, readStore, writeStore } from "../../../../lib/store";
import { COOKIE } from "../../../../lib/world";

export async function GET(req) {
  const jar = await cookies();
  const sid = jar.get(COOKIE)?.value;

  if (sid) {
    await pullStore(); const store = readStore();
    delete store.sessions[sid];
    await writeStore(store);
  }

  const res = NextResponse.redirect(new URL("/login", req.url));
  res.cookies.set(COOKIE, "", { maxAge: 0, path: "/" });
  return res;
}

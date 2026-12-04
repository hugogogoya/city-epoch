import fs from "fs";
import path from "path";
import crypto from "crypto";
import { cookies } from "next/headers";
import { getSessionPhone } from "../../../lib/store";
import { COOKIE } from "../../../lib/world";

const OK_EXT = ["png", "jpg", "jpeg", "webp", "gif"];

export async function POST(req) {
  const jar = await cookies();
  await pullStore(); const phone = getSessionPhone(jar.get(COOKIE)?.value);
  if (!phone) return Response.json({ error: "没有登录" }, { status: 401 });

  const form = await req.formData();
  const file = form.get("file");
  if (!file || typeof file === "string") {
    return Response.json({ error: "没有收到文件" }, { status: 400 });
  }

  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.length > 3 * 1024 * 1024) {
    return Response.json({ error: "图片太大（最多 3 MB）" }, { status: 400 });
  }

  const ext = (file.name.split(".").pop() || "").toLowerCase();
  if (!OK_EXT.includes(ext)) {
    return Response.json({ error: "只支持 png / jpg / webp / gif" }, { status: 400 });
  }

  const dir = path.join(process.cwd(), "public", "uploads");
  fs.mkdirSync(dir, { recursive: true });

  const name = `${crypto.randomBytes(8).toString("hex")}.${ext}`;
  fs.writeFileSync(path.join(dir, name), buf);

  return Response.json({ ok: true, url: `/uploads/${name}` });
}

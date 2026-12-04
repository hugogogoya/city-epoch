import fs from "fs";
import path from "path";
import crypto from "crypto";
import { cookies } from "next/headers";
import { getSessionPhone } from "../../../lib/store";
import { COOKIE } from "../../../lib/world";

const OK_EXT = ["png", "jpg", "jpeg", "webp", "gif"];

export async function POST(req) {
  // Vercel 上文件系统只读，上传会失败 —— 先明确告诉玩家用种族印记
  if (process.env.VERCEL) {
    return Response.json(
      { error: "线上版暂不支持上传头像，先用种族印记吧" },
      { status: 400 },
    );
  }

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

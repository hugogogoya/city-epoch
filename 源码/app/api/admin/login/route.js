import { cookies } from "next/headers";
import { ADMIN_COOKIE, ADMIN_PASSWORD, isAdmin } from "../../../../lib/admin";

export async function POST(req) {
  const { password } = await req.json();

  if (String(password || "") !== ADMIN_PASSWORD) {
    return Response.json({ error: "口令不对" }, { status: 401 });
  }

  const jar = await cookies();
  jar.set(ADMIN_COOKIE, "yes", {
    httpOnly: true,
    path: "/",
    maxAge: 8 * 3600, // 数值：管理员登录有效 8 小时
    sameSite: "lax",
  });

  return Response.json({ ok: true });
}

// 退出管理后台（不是退出游戏账号）
export async function DELETE() {
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, "", { maxAge: 0, path: "/" });
  return Response.json({ ok: true, isAdmin: isAdmin("") });
}

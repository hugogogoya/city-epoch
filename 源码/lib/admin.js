// ============================================================
// 管理者后台的口令与权限
// ============================================================

// 文案/数值：管理后台的密码。改这里就能换密码（改完要重启服务）
export const ADMIN_PASSWORD = "admin123";

// 数值：管理员登录后写进浏览器的 cookie 名
export const ADMIN_COOKIE = "ce_admin";

// 判断当前请求是不是管理员（cookie 值是 yes 就算）
export function isAdmin(value) {
  return value === "yes";
}

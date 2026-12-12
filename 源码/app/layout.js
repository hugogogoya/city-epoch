import "./globals.css";
import { cookies } from "next/headers";
import Nav from "../components/Nav";
import { pullStore, readStore, getSessionPhone, isCloudDown } from "../lib/store";
import { COOKIE } from "../lib/world";
import { unreadCount } from "../lib/mail";

export const metadata = {
  title: "城邦纪元 · 悬赏与暗网",
  description: "多城邦论坛式异步游戏 · 开发版",
};

export default async function RootLayout({ children }) {
  // 顶栏要显示未读信数，所以这里先读一眼当前玩家
  const jar = await cookies();
  await pullStore(); const phone = getSessionPhone(jar.get(COOKIE)?.value);

  let unread = 0;
  let name = "";
  if (phone) {
    const store = readStore();
    const user = store.users[phone];
    unread = unreadCount(user || {});
    name = user?.character?.name || "";
  }

  return (
    <html lang="zh-CN">
      <body>
        {isCloudDown() && (
          <div className="cloud-down">
            数据库连不上（可能在暂停中）· 现在是只读模式，你的改动不会保存
          </div>
        )}
        <Nav unread={unread} name={name} />
        <main className="wrap main">{children}</main>
        {/* 文案：页脚 */}
        <footer className="foot">城邦纪元 · 开发版 · 仅本机可见 · 数据存在本地</footer>
      </body>
    </html>
  );
}

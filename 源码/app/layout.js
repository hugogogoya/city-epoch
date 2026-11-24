import "./globals.css";
import Nav from "../components/Nav";

export const metadata = {
  title: "城邦纪元 · 悬赏与暗网",
  description: "多城邦论坛式异步游戏 · 开发版 v0.1",
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>
        <Nav />
        <main className="wrap main">{children}</main>
        <footer className="foot">
          城邦纪元 · 开发版 v0.1 · 仅本机可见 · 数据为演示内容
        </footer>
      </body>
    </html>
  );
}

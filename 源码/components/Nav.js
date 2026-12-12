"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "城门" },
  { href: "/cities", label: "城邦" },
  { href: "/guild", label: "冒险家工会" },
  { href: "/shop", label: "行商" },
  { href: "/bag", label: "背包" },
  { href: "/tavern", label: "酒馆" },
  { href: "/char", label: "我的角色" },
];

export default function Nav({ unread = 0, name = "" }) {
  const path = usePathname();

  return (
    <header className="topbar">
      <div className="wrap bar">
        <Link href="/" className="brand">
          <span className="seal-mini">城</span>
          <span>城邦纪元</span>
        </Link>

        <nav className="links">
          {items.map((i) => (
            <Link
              key={i.href}
              href={i.href}
              className={path === i.href ? "link on" : "link"}
            >
              {i.label}
            </Link>
          ))}
          <Link
            href="/darknet"
            className={path === "/darknet" ? "link link-dark on" : "link link-dark"}
            title="?"
          >
            幽巷
          </Link>
        </nav>

        <div className="nav-right">
          <Link href="/friends" className={path === "/friends" ? "nav-icon on" : "nav-icon"} title="人">
            人
          </Link>
          <Link href="/mail" className={path === "/mail" ? "nav-icon on" : "nav-icon"} title="邮箱">
            信
            {unread > 0 && <span className="badge">{unread}</span>}
          </Link>
          {name && (
            <Link href="/char" className="nav-me" title="我的角色">
              {name}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

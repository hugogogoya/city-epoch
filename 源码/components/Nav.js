"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "城门" },
  { href: "/cities", label: "城邦" },
  { href: "/guild", label: "冒险家工会" },
  { href: "/shop", label: "行商" },
  { href: "/tavern", label: "酒馆" },
  { href: "/char", label: "我的角色" },
];

export default function Nav() {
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
      </div>
    </header>
  );
}

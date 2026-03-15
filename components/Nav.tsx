"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Nav.module.css";

export default function Nav() {
  const pathname = usePathname();

  return (
    <nav className={styles.nav}>
      <Link
        href="/"
        className={`${styles.link} ${pathname === "/" ? styles.linkActive : ""}`}
      >
        Dashboard
      </Link>
      <Link
        href="/saved"
        className={`${styles.link} ${
          pathname === "/saved" ? styles.linkActive : ""
        }`}
      >
        Saved
      </Link>
      <Link
        href="/ideas"
        className={`${styles.link} ${
          pathname === "/ideas" ? styles.linkActive : ""
        }`}
      >
        Ideas
      </Link>
      <Link
        href="/settings"
        className={`${styles.link} ${
          pathname === "/settings" ? styles.linkActive : ""
        }`}
      >
        Settings
      </Link>
    </nav>
  );
}

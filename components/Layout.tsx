import { ReactNode } from "react";
import Nav from "./Nav";
import styles from "./Layout.module.css";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.layout}>
      <Nav />
      <main>{children}</main>
    </div>
  );
}

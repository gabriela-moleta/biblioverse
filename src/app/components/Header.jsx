"use client";
import Link from "next/link";
import styles from "../layout.module.css";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/livros", label: "Listagem" },
  { href: "/favoritos", label: "Favoritos" },
  { href: "/sobre-mim", label: "Sobre Mim" },
];

export default function Header(){
  const pathname = usePathname();
  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="Navegação principal">
        <div className={styles.brand}>📚 Biblioverse</div>
        <ul className={styles.menu}>
          {links.map(l => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={pathname === l.href ? styles.activeLink : undefined}
                aria-current={pathname === l.href ? 'page' : undefined}
              >{l.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

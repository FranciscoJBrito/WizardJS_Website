import type { Release } from "../_lib/releases";
import { Download } from "./Download";
import s from "./home.module.css";
import { Logo } from "./Logo";
import { SECTIONS } from "./sections";
import { GitHubButton } from "./Stars";

export function Header({ stars, release }: { stars: number | null; release: Release }) {
  return (
    <header className={s.nav}>
      <div className={s.navInner}>
        <Logo />
        <nav className={s.links}>
          {SECTIONS.map((section) => (
            <a key={section.href} href={section.href}>{section.label}</a>
          ))}
        </nav>
        <div className={s.navActions}>
          <GitHubButton count={stars} />
          <Download variant="nav" release={release} />
        </div>
      </div>
    </header>
  );
}

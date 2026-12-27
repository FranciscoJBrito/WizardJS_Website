import Link from "next/link";
import { CONTRIBUTING_URL, RELEASES_URL, REPO_URL } from "../_lib/releases";
import s from "./home.module.css";
import { Logo } from "./Logo";
import { SECTIONS } from "./sections";

const PROJECT = [
  { href: REPO_URL, label: "GitHub" },
  { href: RELEASES_URL, label: "Releases" },
  { href: CONTRIBUTING_URL, label: "Contributing" },
  { href: `${REPO_URL}/discussions`, label: "Discussions" },
  { href: `${REPO_URL}/blob/develop/LICENSE`, label: "MIT License" },
];

export function Footer() {
  return (
    <footer className={s.footer}>
      <div>
        <Logo />
        <p>The open source JavaScript and TypeScript playground for your desktop.</p>
      </div>
      <div className={s.footerLinks}>
        <nav aria-label="Product">
          <h3>Product</h3>
          {SECTIONS.map((section) => (
            <a key={section.href} href={section.href}>{section.label}</a>
          ))}
          <Link href="/capabilities">What it can run</Link>
        </nav>
        <nav aria-label="Project">
          <h3>Project</h3>
          {PROJECT.map((link) => (
            <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>
          ))}
        </nav>
      </div>
    </footer>
  );
}

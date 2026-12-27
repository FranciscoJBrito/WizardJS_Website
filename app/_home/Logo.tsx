import Link from "next/link";
import s from "./home.module.css";

/** The app's hat, cut out of its icon with scripts/logo.mjs. */
export function Logo() {
  return (
    <Link className={s.brand} href="/#top">
      {/* eslint-disable-next-line @next/next/no-img-element -- one small static file */}
      <img src="/logo.png" width={576} height={482} alt="" />
      WizardJS
    </Link>
  );
}

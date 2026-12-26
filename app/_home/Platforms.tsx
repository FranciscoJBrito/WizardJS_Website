"use client";

import { useEffect, useState } from "react";
import { LinuxIcon } from "@/assets/icons";
import { EDITIONS, OS_NAMES, REPO, fetchLatestRelease, type OS, type Release } from "../_lib/releases";
import s from "./home.module.css";

function OsIcon({ os }: { os: OS }) {
  if (os === "linux") return <LinuxIcon className={s.osIcon} data-os="linux" aria-hidden="true" />;
  return (
    <svg className={s.osIcon} viewBox={os === "macos" ? "0 0 24 24" : "0 0 20 20"} fill="currentColor" aria-hidden="true">
      {os === "macos" ? (
        <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
      ) : (
        <path d="M1 1h8.4v8.4H1zM10.6 1H19v8.4h-8.4zM1 10.6h8.4V19H1zM10.6 10.6H19V19h-8.4z" />
      )}
    </svg>
  );
}

const ORDER: OS[] = ["macos", "windows", "linux"];

/** One card per operating system, each linking straight to its installers. */
export function Platforms() {
  const [release, setRelease] = useState<Release>({ version: null, urls: {} });

  useEffect(() => {
    fetchLatestRelease().then(setRelease);
  }, []);

  return (
    <ul className={s.platforms}>
      {ORDER.map((os) => (
        <li key={os}>
          <OsIcon os={os} />
          <h3>{OS_NAMES[os]}</h3>
          <ul>
            {EDITIONS.filter((edition) => edition.os === os).map((edition) => (
              <li key={edition.id}>
                <a href={release.urls[edition.id] ?? edition.fallbackUrl}>
                  {edition.detail}
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M10 3v10M5.5 8.5 10 13l4.5-4.5M4 17h12" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
          {os === "macos" && (
            <p>
              WizardJS isn’t signed with an Apple certificate, so the first launch needs{" "}
              <a href={`https://github.com/${REPO}#macos-installation`} target="_blank" rel="noopener noreferrer">
                one extra step
              </a>
              .
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

"use client";

import { useEffect, useId, useRef, useState } from "react";
import { EDITIONS, OS_NAMES, RELEASES_URL, detectOS, fetchLatestRelease, type Edition, type OS, type Release } from "../_lib/releases";
import s from "./home.module.css";

/** Download button with a list of every edition. In the hero and closing panel it also links straight to the visitor's own. */
export function Download({ variant }: { variant: "nav" | "hero" | "closing" }) {
  const [open, setOpen] = useState(false);
  const [os, setOS] = useState<OS | null>(null);
  const [release, setRelease] = useState<Release>({ version: null, urls: {} });
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    setOS(detectOS());
    fetchLatestRelease().then(setRelease);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const urlFor = (edition: Edition) => release.urls[edition.id] ?? edition.fallbackUrl;
  const own = variant !== "nav" ? EDITIONS.find((e) => e.os === os) : undefined;

  return (
    <div ref={rootRef} className={s.download} data-variant={variant}>
      {own && (
        <a className={s.primary} href={urlFor(own)}>
          Download for {OS_NAMES[own.os]}
        </a>
      )}
      <button
        key={own ? "secondary" : "primary"}
        ref={toggleRef}
        type="button"
        className={own ? s.secondary : s.primary}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        {own ? "All platforms" : "Download"}
      </button>
      <div id={panelId} className={s.menu} hidden={!open}>
        <ul>
          {EDITIONS.map((edition) => (
            <li key={edition.id}>
              <a href={urlFor(edition)} onClick={() => setOpen(false)}>
                <span>{edition.name}</span>
                <small>{edition.detail}</small>
              </a>
            </li>
          ))}
        </ul>
        <a className={s.allReleases} href={RELEASES_URL} target="_blank" rel="noopener noreferrer">
          All releases on GitHub{release.version && ` · latest ${release.version}`}
        </a>
      </div>
    </div>
  );
}

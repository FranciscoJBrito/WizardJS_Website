"use client";

import { useEffect, useState } from "react";
import { REPO } from "../_lib/releases";
import s from "./home.module.css";

/** Shown until the live list arrives, or if GitHub can't be reached. */
const FALLBACK = ["FranciscoJBrito", "massman07", "fipppi", "moosetraveller", "techkayacodes", "iannini25", "kragent66-glitch"];
const MAX = 12;

/** Everyone who has contributed code, from the live GitHub list. */
export function Contributors() {
  const [people, setPeople] = useState(FALLBACK);

  useEffect(() => {
    fetch(`https://api.github.com/repos/${REPO}/contributors?per_page=${MAX}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data: { login: string; type: string }[]) => {
        const humans = data.filter((c) => c.type === "User").map((c) => c.login);
        if (humans.length) setPeople(humans);
      })
      .catch(() => {});
  }, []);

  return (
    <ul className={s.people} aria-label="Contributors">
      {people.map((name) => (
        <li key={name}>
          <a href={`https://github.com/${name}`} target="_blank" rel="noopener noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element -- small avatars, already resized by GitHub */}
            <img src={`https://github.com/${name}.png?size=96`} width={44} height={44} alt="" loading="lazy" />
            <span>{name}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

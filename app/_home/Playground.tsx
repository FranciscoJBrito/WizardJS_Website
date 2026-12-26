"use client";

import { useEffect, useState } from "react";
import { Code } from "./Code";
import s from "./home.module.css";
import { SNIPPETS } from "./snippets";

const LENGTHS = SNIPPETS.map((snippet) => snippet.lines.reduce((sum, line) => sum + line.code.length + 1, 0));
const FIRST_SWITCH_MS = 3200;
const TYPE_MS = 26;
/** Pause between the last keystroke and the results */
const RUN_DELAY_MS = 450;

type Phase = "typing" | "done" | "stopped";

/** The WizardJS window: types each file, then shows its results beside the code. */
export function Playground() {
  const [tab, setTab] = useState(0);
  const [typed, setTyped] = useState(LENGTHS[0]);
  const [phase, setPhase] = useState<Phase>("done");
  const [touched, setTouched] = useState(false);

  const play = (index: number) => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTab(index);
    setTyped(still ? LENGTHS[index] : 0);
    setPhase(still ? "done" : "typing");
  };

  // Shows the second file once, unless the visitor takes over first
  useEffect(() => {
    if (touched || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => play(1), FIRST_SWITCH_MS);
    return () => clearTimeout(timer);
  }, [touched]);

  useEffect(() => {
    if (phase !== "typing") return;
    const finished = typed >= LENGTHS[tab];
    const timer = setTimeout(
      () => (finished ? setPhase("done") : setTyped((n) => n + 1)),
      finished ? RUN_DELAY_MS : TYPE_MS,
    );
    return () => clearTimeout(timer);
  }, [phase, typed, tab]);

  const take = (action: () => void) => () => {
    setTouched(true);
    action();
  };

  const { lines } = SNIPPETS[tab];
  let offset = 0;

  return (
    <div className={s.window}>
      <div className={s.tabs}>
        <span className={s.dots} aria-hidden="true"><i /><i /><i /></span>
        {SNIPPETS.map((snippet, i) => (
          <button key={snippet.file} type="button" className={s.tab} aria-pressed={i === tab} onClick={take(() => play(i))}>
            {snippet.file}
          </button>
        ))}
      </div>
      <div className={s.workspace}>
        <div className={s.sidebar}>
          <button type="button" aria-label="Run this file again" onClick={take(() => play(tab))}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.8v10.4L13 8z" /></svg>
          </button>
          <button type="button" aria-label="Stop" disabled={phase !== "typing"} onClick={take(() => setPhase("stopped"))}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="3.5" width="9" height="9" rx="1.2" /></svg>
          </button>
        </div>
        <ol className={s.code}>
          {lines.map((line, i) => {
            const start = offset;
            offset += line.code.length + 1;
            const active = phase === "typing" && typed >= start && typed < offset;
            return (
              <li key={i} data-active={active || undefined}>
                <Code code={line.code} visible={typed - start} />
              </li>
            );
          })}
        </ol>
        <ol className={s.output} aria-label="Output" data-ready={phase === "done"}>
          {lines.map((line, i) => (
            <li key={i} data-empty={!line.output || undefined} className={line.output && s[line.output.kind]}>
              {line.output?.text}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { Code } from "../_home/Code";
import { Download } from "../_home/Download";
import { Footer } from "../_home/Footer";
import { Header } from "../_home/Header";
import home from "../_home/home.module.css";
import { getLatestRelease, getStars } from "../_lib/github";
import { REPO_URL } from "../_lib/releases";
import s from "./capabilities.module.css";

const TITLE = "What WizardJS Can and Can’t Run";
const DESCRIPTION =
  "What works in WizardJS, the free desktop playground for JavaScript and TypeScript, and what doesn’t: npm packages, network requests, timers and async output.";
const URL = "https://wizardjs.com/capabilities";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    siteName: "WizardJS",
    type: "website",
    locale: "en_US",
    images: [{ url: "https://wizardjs.com/og-image.png", width: 1200, height: 630, alt: "WizardJS - JavaScript & TypeScript Playground" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    creator: "@FranciscoJBrito",
    images: ["https://wizardjs.com/og-image.png"],
  },
};

const RUNS = [
  { title: "Modern JavaScript", text: "Classes, destructuring, array methods, regular expressions, dates, JSON and the rest of the core language." },
  { title: "TypeScript", text: "Types, interfaces, generics and enums, with nothing to configure." },
  { title: "Values as you type", text: "Leave an expression on its own line and its result appears, with the line number. So does anything you log." },
  { title: "Your files", text: "Open and save .js and .ts files, and keep several open in tabs." },
];

/** `issue` marks what the roadmap already plans to support: https://github.com/FranciscoJBrito/WizardJS/issues/40 */
const DOES_NOT_RUN: { title: string; text: string; issue?: number }[] = [
  { title: "Packages and modules", text: "import, export and require aren’t supported yet, so npm packages and Node.js modules can’t be loaded.", issue: 5 },
  { title: "Network requests", text: "Code that uses fetch or XMLHttpRequest isn’t run." },
  { title: "Timers", text: "Code that uses setTimeout or setInterval isn’t run yet.", issue: 27 },
  { title: "Page and storage APIs", text: "There’s no page to work with: document, window and localStorage are off limits." },
  { title: "Async output", text: "Top-level await isn’t supported, and anything logged after an await or inside then() doesn’t appear." },
  { title: "Type checking", text: "Types are removed before the code runs, so a type error isn’t reported." },
];

const CALLS = ["const add = (a, b) => a + b", "", "add(2, 3)", "console.log(add(2, 3)) // 5"];

/** Seconds before the page is rebuilt with fresh GitHub data. */
export const revalidate = 600;

export default async function Capabilities() {
  const [stars, release] = await Promise.all([getStars(), getLatestRelease()]);

  return (
    <div className={home.root} id="top">
      <Header stars={stars} release={release} />

      <main className={s.page}>
        <h1>What WizardJS can and can’t run</h1>
        <p className={s.lede}>
          WizardJS is made for short, self-contained snippets: checking how a method behaves, working out some logic or
          trying a type. Here’s what fits, and what needs another tool.
        </p>

        <section>
          <h2>What it runs</h2>
          <ul className={s.list}>
            {RUNS.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>What it doesn’t run</h2>
          <ul className={s.list}>
            {DOES_NOT_RUN.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                {item.issue && (
                  <a
                    className={s.planned}
                    href={`${REPO_URL}/issues/${item.issue}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${item.title}: planned, see the issue on GitHub`}
                  >
                    Planned
                  </a>
                )}
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Good to know</h2>
          <div className={s.prose}>
            <h3>Log the result of a function call</h3>
            <p>
              A call on its own line, like the first one here, runs without showing what it returns. Wrap it in
              console.log to see the value.
            </p>
            <ol className={`${home.code} ${s.snippet}`}>
              {CALLS.map((line, i) => (
                <li key={i}><Code code={line} /></li>
              ))}
            </ol>
            <h3>Loops have a limit</h3>
            <p>A run stops after 100,000 loop turns, counting every loop in the code together.</p>
            <h3>It isn’t a sandbox</h3>
            <p>
              The limits catch accidents, not attacks. Code runs inside the app on your computer, so only run code you
              trust.
            </p>
          </div>
        </section>

        <section>
          <h2>Coming from RunJS?</h2>
          <div className={s.prose}>
            <p>
              WizardJS is a free, open source alternative for quick snippets. RunJS also supports npm packages and
              Node.js APIs, so it’s the better fit if you need those.
            </p>
          </div>
        </section>

        <section className={s.end}>
          <h2>Try it on your desktop</h2>
          <Download variant="hero" release={release} />
        </section>
      </main>

      <Footer />
    </div>
  );
}

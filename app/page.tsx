import { Code } from "./_home/Code";
import { Contributors } from "./_home/Contributors";
import { Download } from "./_home/Download";
import s from "./_home/home.module.css";
import { Logo } from "./_home/Logo";
import { Platforms } from "./_home/Platforms";
import { Playground } from "./_home/Playground";
import { ERASED, LOOP, TYPED } from "./_home/snippets";
import { GitHubButton, Stars } from "./_home/Stars";
import { getContributors, getLatestRelease, getStars } from "./_lib/github";
import { RELEASES_URL, REPO } from "./_lib/releases";

const LOOP_ERROR = `  2 |
> 3 | while (true) {
    | ^
  4 |   power++`;

const LIMITS = [
  { title: "Loop guard", text: "A loop that passes 100,000 turns is stopped, and the error points to the line." },
  { title: "Output limit", text: "Results are capped at 1,000 lines, so a noisy script can’t flood the panel." },
  { title: "Guarded APIs", text: "Code that calls network, storage or page APIs isn’t run." },
];

const REPO_URL = `https://github.com/${REPO}`;
const CONTRIBUTING_URL = `${REPO_URL}/blob/develop/CONTRIBUTING.md`;

const SECTIONS = [
  { href: "#typescript", label: "TypeScript" },
  { href: "#safe", label: "Safe execution" },
  { href: "#offline", label: "Offline" },
  { href: "#platforms", label: "Platforms" },
  { href: "#open-source", label: "Open source" },
];

const PROJECT = [
  { href: REPO_URL, label: "GitHub" },
  { href: RELEASES_URL, label: "Releases" },
  { href: CONTRIBUTING_URL, label: "Contributing" },
  { href: `${REPO_URL}/discussions`, label: "Discussions" },
  { href: `${REPO_URL}/blob/develop/LICENSE`, label: "MIT License" },
];

/** Seconds before the page is rebuilt with fresh GitHub data. */
export const revalidate = 600;

export default async function Home() {
  const [stars, release, people] = await Promise.all([getStars(), getLatestRelease(), getContributors()]);

  return (
    <div className={s.root} id="top">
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

      <main>
        <section className={s.hero}>
          <p className={s.eyebrow}>The open source JavaScript and TypeScript playground for desktop</p>
          <h1>Write the spell, <br />watch the magic</h1>
          <p className={s.lede}>
            WizardJS runs your JavaScript and TypeScript as you write it. Free, offline and right on your desktop.
          </p>
          <Download variant="hero" release={release} />
          <div className={s.stage}>
            <picture>
              <source media="(max-width: 760px)" srcSet="/art/tall.webp" width={1200} height={2080} />
              <img src="/art/wide.webp" width={2400} height={1260} alt="" fetchPriority="high" />
            </picture>
            <Playground />
          </div>
        </section>

        <section id="typescript" className={s.typescript}>
          <div>
            <h2>TypeScript, without the setup</h2>
            <p>
              Write types when they help and skip them when they don’t. WizardJS spots TypeScript on its own and turns it
              into JavaScript before each run. No project, no config, no build step.
            </p>
            <p>
              The editor is Monaco, the one inside VS Code, with autocompletion and parameter hints as you type.
            </p>
          </div>
          <div className={s.translation}>
            <figure className={s.window}>
              <figcaption className={s.tabs}><span className={s.tab} data-current>You write</span></figcaption>
              <ol className={s.code}>
                {TYPED.map((line, i) => (
                  <li key={i}>
                    {line.split(/[«»]/).map((part, j) =>
                      j % 2 ? <mark key={j}><Code code={part} /></mark> : <Code key={j} code={part} />,
                    )}
                  </li>
                ))}
              </ol>
            </figure>
            <figure className={s.window}>
              <figcaption className={s.tabs}><span className={s.tab} data-current>WizardJS runs</span></figcaption>
              <ol className={s.code}>
                {ERASED.map((line, i) => (
                  <li key={i}><Code code={line} /></li>
                ))}
              </ol>
            </figure>
          </div>
        </section>

        <section id="safe" className={s.safe}>
          <div className={s.intro}>
            <h2>Try anything. Runaway code stops itself.</h2>
            <p>
              Experiments go wrong, and that’s the point of a playground. WizardJS watches every run and steps in before a
              bad loop takes the app down with it.
            </p>
          </div>

          <div className={s.cards}>
            <div className={s.loopCard}>
              <div className={s.window}>
                <div className={s.tabs}>
                  <span className={s.dots} aria-hidden="true"><i /><i /><i /></span>
                  <span className={s.tab} data-current>power.js</span>
                </div>
                <ol className={s.code}>
                  {LOOP.map((line, i) => (
                    <li key={i}><Code code={line} /></li>
                  ))}
                </ol>
                <div className={s.error}>
                  <p>Error: Infinite loop detected - execution stopped for security</p>
                  <pre>{LOOP_ERROR}</pre>
                </div>
              </div>
            </div>
            <div className={s.orbCard}>
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized static artwork */}
              <img src="/art/ward.webp" width={1400} height={1400} alt="" loading="lazy" />
              <p>The spell stays inside the glass.</p>
            </div>
          </div>

          <ul className={s.limits}>
            {LIMITS.map((limit) => (
              <li key={limit.title}>
                <h3>{limit.title}</h3>
                <p>{limit.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="offline" className={s.offline}>
          <picture>
            <source media="(max-width: 760px)" srcSet="/art/tower-tall.webp" width={1200} height={1900} />
            <img src="/art/tower.webp" width={2400} height={1240} alt="" loading="lazy" />
          </picture>
          <div>
            <h2>Your code never leaves the tower</h2>
            <p>
              Everything runs on your own machine. There’s no account to create and no server in the middle, so you can
              keep working on a plane, on a train or behind a firewall.
            </p>
            <p>WizardJS checks GitHub for new versions when it starts. Your code is never part of that.</p>
          </div>
        </section>

        <section id="platforms" className={s.section}>
          <div className={s.intro}>
            <h2>At home on every desktop</h2>
            <p>The same app on macOS, Windows and Linux. Pick your installer and you’re ready to write.</p>
          </div>
          <Platforms release={release} />
        </section>

        <section id="open-source" className={s.openSource}>
          <div>
            <h2>Written in the open, by people who use it</h2>
            <p>
              WizardJS is free under the MIT license. Read the code, report a bug, add a translation or send a pull
              request. These are the people building it.
            </p>
            <div className={s.actions}>
              <a className={s.primary} href={REPO_URL} target="_blank" rel="noopener noreferrer">Star on GitHub <Stars count={stars} /></a>
              <a className={s.secondary} href={CONTRIBUTING_URL} target="_blank" rel="noopener noreferrer">How to contribute</a>
            </div>
          </div>
          <Contributors people={people} />
        </section>

        <section className={s.closing}>
          <picture>
            <source media="(max-width: 760px)" srcSet="/art/wand-tall.webp" width={1200} height={1200} />
            <img src="/art/wand.webp" width={2400} height={1000} alt="" loading="lazy" />
          </picture>
          <div>
            <h2>Cast your first spell today</h2>
            <Download variant="closing" release={release} />
          </div>
        </section>
      </main>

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
          </nav>
          <nav aria-label="Project">
            <h3>Project</h3>
            {PROJECT.map((link) => (
              <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}

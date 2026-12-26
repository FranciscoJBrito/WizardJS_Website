import { EDITIONS, REPO, type Release } from "./releases";

/*
 * GitHub data for the page, fetched on the server. GitHub allows 60 anonymous requests an hour per address,
 * so the page is rebuilt every few minutes (see `revalidate` in page.tsx) instead of asking from each visitor's browser.
 */

const REVALIDATE = 600;
const MAX_CONTRIBUTORS = 12;

/** Used only if GitHub can't be reached while building. */
const FALLBACK_CONTRIBUTORS = [
  "FranciscoJBrito",
  "Riyanshverma",
  "massman07",
  "fipppi",
  "moosetraveller",
  "techkayacodes",
  "RID-Techs",
  "iannini25",
  "kragent66-glitch",
];

async function github<T, R>(path: string, read: (data: T) => R, fallback: R): Promise<R> {
  // Optional: raises the limit to 5,000 requests an hour
  const token = process.env.GITHUB_TOKEN;
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
      headers: { Accept: "application/vnd.github+json", ...(token && { Authorization: `Bearer ${token}` }) },
      next: { revalidate: REVALIDATE },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`GitHub answered ${res.status} for ${path || "/"}`);
    return read(await res.json());
  } catch (error) {
    // Failing a background rebuild makes Next.js keep serving the last good page
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.warn("Using fallback GitHub data:", error);
    return fallback;
  }
}

/** Null if GitHub can't be reached. */
export function getStars(): Promise<number | null> {
  return github("", (data: { stargazers_count: number }) => data.stargazers_count, null);
}

export function getLatestRelease(): Promise<Release> {
  return github<{ tag_name: string; assets: { name: string; browser_download_url: string }[] }, Release>(
    "/releases/latest",
    (data) => {
      const urls: Record<string, string> = {};
      for (const edition of EDITIONS) {
        const asset = data.assets.find((a) => edition.asset.test(a.name));
        if (asset) urls[edition.id] = asset.browser_download_url;
      }
      return { version: data.tag_name, urls };
    },
    { version: null, urls: {} },
  );
}

/** Everyone who has contributed code, most commits first. */
export function getContributors(): Promise<string[]> {
  return github(
    `/contributors?per_page=${MAX_CONTRIBUTORS}`,
    (data: { login: string; type: string }[]) => data.filter((c) => c.type === "User").map((c) => c.login),
    FALLBACK_CONTRIBUTORS,
  );
}

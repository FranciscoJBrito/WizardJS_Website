export const REPO = "FranciscoJBrito/WizardJS";
export const REPO_URL = `https://github.com/${REPO}`;
export const RELEASES_URL = `${REPO_URL}/releases`;
export const CONTRIBUTING_URL = `${REPO_URL}/blob/develop/CONTRIBUTING.md`;
const LATEST_URL = `${RELEASES_URL}/latest`;

export type OS = "windows" | "macos" | "linux";

export type Edition = {
  id: string;
  os: OS;
  name: string;
  detail: string;
  /** Matches the asset name in the GitHub release */
  asset: RegExp;
  /** Used until the release is fetched, or if fetching fails */
  fallbackUrl: string;
};

export const EDITIONS: Edition[] = [
  { id: "win", os: "windows", name: "Windows", detail: "Windows 10 / 11 · 64-bit", asset: /\.exe$/i, fallbackUrl: LATEST_URL },
  { id: "mac-arm", os: "macos", name: "macOS", detail: "Apple Silicon · M1 and later", asset: /AppleSilicon\.zip$/i, fallbackUrl: `${LATEST_URL}/download/WizardJS-macOS-AppleSilicon.zip` },
  { id: "mac-intel", os: "macos", name: "macOS", detail: "Intel · x64", asset: /Intel\.zip$/i, fallbackUrl: `${LATEST_URL}/download/WizardJS-macOS-Intel.zip` },
  { id: "deb", os: "linux", name: "Linux", detail: "Debian / Ubuntu · .deb", asset: /\.deb$/i, fallbackUrl: LATEST_URL },
  { id: "rpm", os: "linux", name: "Linux", detail: "Fedora / RHEL · .rpm", asset: /\.rpm$/i, fallbackUrl: LATEST_URL },
];

export const OS_NAMES: Record<OS, string> = { windows: "Windows", macos: "macOS", linux: "Linux" };

export type Release = { version: string | null; urls: Record<string, string> };

export function detectOS(): OS | null {
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|android/.test(ua)) return null;
  if (ua.includes("win")) return "windows";
  if (ua.includes("mac")) return "macos";
  if (ua.includes("linux")) return "linux";
  return null;
}

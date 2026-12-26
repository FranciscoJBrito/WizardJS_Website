import type { Metadata, Viewport } from "next";
import { Cinzel, IM_Fell_English, UnifrakturMaguntia } from "next/font/google";
import Grimoire from "../_grimoire/Grimoire";

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const fell = IM_Fell_English({
  variable: "--font-fell",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const fraktur = UnifrakturMaguntia({
  variable: "--font-fraktur",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const TITLE = "The WizardJS Grimoire";
const DESCRIPTION = "The story of WizardJS, the open source JavaScript and TypeScript playground, told as a spellbook.";
const IMAGE = { url: "https://wizardjs.com/og-grimoire.png", width: 1200, height: 630, alt: TITLE };

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://wizardjs.com/grimoire" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://wizardjs.com/grimoire",
    siteName: "WizardJS",
    type: "website",
    locale: "en_US",
    images: [IMAGE],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [IMAGE.url] },
};

export const viewport: Viewport = { themeColor: "#07060a" };

export default function GrimoirePage() {
  return (
    <div className={`${cinzel.variable} ${fell.variable} ${fraktur.variable}`}>
      <Grimoire />
    </div>
  );
}

import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://wizardjs.com" }, { url: "https://wizardjs.com/capabilities" }];
}

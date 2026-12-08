import type { MetadataRoute } from "next";

const SITE_URL = "https://www.noahrijkaard.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/benchmark"].map((path) => ({ url: new URL(path, SITE_URL).toString() }));
}

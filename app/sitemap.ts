import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/about", "/experience", "/contact"].map((path) => ({
    url: `https://parkerparkerparker.com${path}`,
  }));
}

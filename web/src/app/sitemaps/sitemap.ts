import { MetadataRoute } from "next";
import jobsSitemap from "./data/jobs";
import landingPagesSitemap from "./data/landingPages";
import staticPagesSitemap from "./data/staticPages";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [staticPages, landingPages, jobs] = await Promise.all([
    staticPagesSitemap(),
    landingPagesSitemap(),
    jobsSitemap(),
  ]);

  return [...staticPages, ...landingPages, ...jobs];
}

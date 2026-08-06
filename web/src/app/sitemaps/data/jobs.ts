import APP_CONSTANTS from "../../../lib/application/shared/app_constants";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import { Job } from "@/src/lib/types/job";
import { JobStatus } from "@/src/lib/types/job";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { MetadataRoute } from "next";
import { getCompanyById } from "@/src/lib/api/(services)/company";
import routes from "@/src/lib/application/routes";

// Skip the fetch when the API base isn't a real remote URL (e.g. no backend
// configured), otherwise the invalid "http://localhost:undefined/..." URL
// stalls Next's patched fetch during the static build.
function isFetchableApiUrl(url: string): boolean {
  try {
    const { protocol, hostname } = new URL(url);
    if (protocol !== "http:" && protocol !== "https:") return false;
    if (hostname === "localhost" || hostname === "127.0.0.1") return false;
    return true;
  } catch {
    return false;
  }
}

// Sitemap-specific fetch that doesn't throw notFound()
async function fetchAllJobsForSitemap(): Promise<Job[]> {
  if (!isFetchableApiUrl(END_POINTS.JOB.GET_ALL_JOBS)) {
    return [];
  }

  try {
    const response = await fetch(END_POINTS.JOB.GET_ALL_JOBS, {
      // Add cache revalidation for sitemap generation
      next: { revalidate: 3600 }, // Revalidate every hour
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      console.warn(
        `⚠️ Failed to fetch jobs for sitemap: ${response.status} ${response.statusText}`
      );
      return [];
    }

    const results = await response.json();
    return results.results || [];
  } catch (error) {
    console.error(`❌ Error fetching jobs for sitemap:`, error);
    return [];
  }
}

export default async function jobsSitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = APP_CONSTANTS.MAIN_URL;
  const jobsSitemapEntries: MetadataRoute.Sitemap = [];

  try {
    // Fetch all jobs using sitemap-specific function
    const jobs = await fetchAllJobsForSitemap();

    // Filter only active jobs (exclude paused and archived)
    const activeJobs = jobs.filter((job) => job.status === JobStatus.ACTIVE);

    // Cache companies to avoid fetching the same company multiple times
    const companyCache = new Map<string, { slug: string } | null>();

    // Process jobs
    for (const job of activeJobs) {
      try {
        // Fetch company to get the slug
        if (!job.companyId) {
          console.warn(`⚠️ Job ${job.slug} has no companyId, skipping`);
          continue;
        }

        // Check cache first
        let company = companyCache.get(job.companyId);

        if (company === undefined) {
          // Fetch company if not in cache
          const fetchedCompany = await getCompanyById(job.companyId);
          company = fetchedCompany ? { slug: fetchedCompany.slug } : null;
          companyCache.set(job.companyId, company);
        }

        if (!company) {
          console.warn(`⚠️ Company not found for job ${job.slug}, skipping`);
          continue;
        }

        // Build job URL for each locale
        const jobUrl = routes.jobs.job(company.slug, job.slug);

        // Get last modified date from job's updatedAt or createdAt
        const lastModified = job.updatedAt
          ? new Date(job.updatedAt)
          : job.createdAt
          ? new Date(job.createdAt)
          : new Date();

        // Create sitemap entries for all locales
        Object.values(LocaleCodeEnum).forEach((locale) => {
          jobsSitemapEntries.push({
            url: `${baseUrl}/${locale}${jobUrl}`,
            lastModified,
            changeFrequency: "weekly" as const,
            priority: 0.8,
          });
        });
      } catch (error) {
        // Log error but continue processing other jobs
        console.error(
          `❌ Error processing job ${job.slug} for sitemap:`,
          error
        );
        continue;
      }
    }

    console.log(
      `✅ Generated sitemap for ${jobsSitemapEntries.length} job URLs (${
        activeJobs.length
      } active jobs × ${Object.values(LocaleCodeEnum).length} locales)`
    );
  } catch (error) {
    console.error("❌ Error generating jobs sitemap:", error);
    // Return empty array on error to prevent sitemap from breaking
    return [];
  }

  return jobsSitemapEntries;
}

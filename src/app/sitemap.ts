import { MetadataRoute } from "next";
import { initialBlogs } from "@/data/blogs";
import { supabase } from "@/lib/supabase";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://bhuvanamohan.dev";

  // Base routes
  const routes = [
    "",
    "/blog",
    "/llms.txt",
    "/llms-full.txt",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : route.startsWith("/llms") ? 0.9 : 0.8,
  }));

  // Start with static blog slugs
  const blogSlugs: string[] = initialBlogs.map((b) => b.slug);

  // Merge dynamic slugs from Supabase (DB-created posts not in static list)
  if (supabase) {
    try {
      const { data } = await supabase
        .from("posts")
        .select("slug")
        .order("created_at", { ascending: false });

      if (data && data.length > 0) {
        const dbSlugs = data.map((d: { slug: string }) => d.slug);
        // Merge without duplicates
        const staticSlugSet = new Set(blogSlugs);
        for (const slug of dbSlugs) {
          if (!staticSlugSet.has(slug)) {
            blogSlugs.push(slug);
          }
        }
      }
    } catch (err) {
      console.error("Sitemap: failed to fetch slugs from Supabase:", err);
    }
  }

  const blogRoutes = blogSlugs.map((slug) => ({
    url: `${baseUrl}/blog/${slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...routes, ...blogRoutes];
}

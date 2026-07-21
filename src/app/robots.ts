import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://bhuvanamohan.dev";

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/admin", // Keep the admin dashboard private from search engine indexes
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

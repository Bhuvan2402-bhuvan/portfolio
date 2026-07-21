import { initialBlogs, BlogPost } from "@/data/blogs";
import { supabase } from "@/lib/supabase";
import BlogIndexClient from "./BlogIndexClient";

export const revalidate = 60; // Revalidate cache every minute

export default async function BlogPage() {
  let blogs: BlogPost[] = [...initialBlogs];

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Supabase fetch error on blog page:", error.message);
      } else if (data && data.length > 0) {
        // Map database row keys back to BlogPost camelCase properties
        blogs = data.map((row: { slug: string; title: string; description?: string; category: string; date?: string; read_time?: string; tags?: string[]; cover_image?: string; content?: string }) => ({
          slug: row.slug,
          title: row.title,
          description: row.description || "",
          category: row.category as BlogPost["category"],
          date: row.date || "",
          readTime: row.read_time || "",
          tags: row.tags || [],
          coverImage: row.cover_image || "",
          content: row.content || "",
        }));
      }
    } catch (err) {
      console.error("Exception loading blogs from Supabase:", err);
    }
  }

  return <BlogIndexClient initialBlogs={blogs} />;
}

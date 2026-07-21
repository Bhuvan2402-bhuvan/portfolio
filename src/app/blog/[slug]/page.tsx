import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Share2, MessageSquare, ChevronRight, Tag } from "lucide-react";
import { LinkedInIcon as Linkedin, TwitterIcon as Twitter } from "@/components/SocialIcons";
import { initialBlogs, BlogPost } from "@/data/blogs";
import { supabase } from "@/lib/supabase";
import MarkdownRenderer from "@/components/MarkdownRenderer";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  // Return static paths for all initial blogs to enable fast static loading/pre-rendering
  return initialBlogs.map((post) => ({
    slug: post.slug,
  }));
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  
  let post: BlogPost | null = null;

  // 1. Try fetching from Supabase
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();

      if (!error && data) {
        post = {
          slug: data.slug,
          title: data.title,
          description: data.description || "",
          category: data.category as BlogPost["category"],
          date: data.date || "",
          readTime: data.read_time || "",
          tags: data.tags || [],
          coverImage: data.cover_image || "",
          content: data.content || "",
        };
      }
    } catch (err) {
      console.error("Exception loading blog post slug from Supabase:", err);
    }
  }

  // 2. Fallback to static list if not found in database
  if (!post) {
    const staticPost = initialBlogs.find((p) => p.slug === slug);
    if (staticPost) {
      post = staticPost;
    }
  }

  // If still not found, trigger Next.js 404
  if (!post) {
    notFound();
  }

  // Gather recommendations from the pool (mix of database and local)
  let allBlogsList: BlogPost[] = [...initialBlogs];
  if (supabase) {
    try {
      const { data } = await supabase.from("posts").select("slug, title, description, category, date, read_time, tags, cover_image");
      if (data && data.length > 0) {
        const dbBlogs: BlogPost[] = data.map((d: { slug: string; title: string; description?: string; category: string; date?: string; read_time?: string; tags?: string[]; cover_image?: string }) => ({
          slug: d.slug,
          title: d.title,
          description: d.description || "",
          category: d.category as BlogPost["category"],
          date: d.date || "",
          readTime: d.read_time || "",
          tags: d.tags || [],
          coverImage: d.cover_image || "",
          content: "", // Content not needed for listing related
        }));
        
        // Merge list filter duplicates
        const dbSlugs = new Set(dbBlogs.map(b => b.slug));
        const staticFiltered = initialBlogs.filter(b => !dbSlugs.has(b.slug));
        allBlogsList = [...dbBlogs, ...staticFiltered];
      }
    } catch {
      // ignore
    }
  }

  // Filter related posts
  const relatedPosts = allBlogsList
    .filter((p) => p.slug !== slug && (p.category === post!.category || p.tags.some(t => post!.tags.includes(t))))
    .slice(0, 2);

  const shareText = encodeURIComponent(`Check out this blog post: "${post.title}" by Bhuvana Mohan Chowdary`);
  const shareUrl = encodeURIComponent(`https://bhuvanamohan.dev/blog/${post.slug}`);

  return (
    <article className="min-h-screen pt-28 pb-20 relative overflow-hidden">
      
      {/* Decorative glows */}
      <div className="absolute top-[15%] left-[-5%] w-[35%] h-[35%] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-[25%] right-[-5%] w-[35%] h-[35%] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none -z-10" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Back Link */}
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-cyan-400 transition-colors mb-8 group"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
          Back to Journal
        </Link>

        {/* Post Header Meta */}
        <div className="space-y-4">
          <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 bg-cyan-950/20 px-2.5 py-1 rounded border border-cyan-500/10">
            {post.category}
          </span>
          
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            {post.title}
          </h1>

          <p className="text-slate-400 text-base sm:text-lg leading-relaxed font-normal">
            {post.description}
          </p>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-2 text-xs text-slate-500 font-semibold uppercase tracking-wider">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              {post.date}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              {post.readTime}
            </span>
          </div>
        </div>

        {/* Featured Image */}
        <div className="relative h-64 sm:h-[400px] w-full my-10 rounded-2xl overflow-hidden border border-slate-900 shadow-xl bg-slate-950">
          <img
            src={post.coverImage}
            alt={post.title}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>

        {/* Layout Grid: Article Content and Share Options */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Main Article Body */}
          <div className="lg:col-span-9 space-y-6">
            <MarkdownRenderer content={post.content} />
            
            {/* Tags Box */}
            <div className="flex flex-wrap gap-2 pt-8 border-t border-slate-900/60 mt-12">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-950 border border-slate-900 px-2.5 py-1 rounded-md flex items-center gap-1"
                >
                  <Tag className="w-3 h-3 text-cyan-400" />
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Sidebar Actions (Share Widget) */}
          <div className="lg:col-span-3 lg:sticky lg:top-24 space-y-6">
            <div className="p-5 rounded-xl bg-slate-900/40 border border-slate-900 backdrop-blur-sm space-y-4">
              <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5 text-cyan-400" />
                Share Article
              </h3>

              <div className="flex flex-col gap-2.5">
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-blue-500/30 text-slate-300 hover:text-blue-400 text-xs font-semibold transition-all"
                >
                  <Linkedin className="w-4 h-4 text-blue-400" />
                  LinkedIn
                </a>
                
                <a
                  href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-400 text-slate-300 hover:text-white text-xs font-semibold transition-all"
                >
                  <Twitter className="w-4 h-4 text-slate-200" />
                  Twitter / X
                </a>

                <a
                  href={`https://api.whatsapp.com/send?text=${shareText}%20${shareUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-emerald-500/30 text-slate-300 hover:text-emerald-400 text-xs font-semibold transition-all"
                >
                  <MessageSquare className="w-4 h-4 text-emerald-400" />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>

        </div>

        {/* Related Posts Section */}
        {relatedPosts.length > 0 && (
          <div className="mt-20 pt-10 border-t border-slate-900/80">
            <h3 className="font-heading text-lg font-bold text-white mb-6">Related Articles</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {relatedPosts.map((rPost) => (
                <Link
                  key={rPost.slug}
                  href={`/blog/${rPost.slug}`}
                  className="group block p-5 rounded-xl bg-slate-900/35 border border-slate-900 hover:border-cyan-500/15 hover:bg-slate-900/50 transition-all duration-300"
                >
                  <span className="text-[9px] uppercase tracking-widest text-cyan-400 font-bold">
                    {rPost.category}
                  </span>
                  <h4 className="font-heading text-sm font-bold text-white mt-2 group-hover:text-cyan-400 transition-colors line-clamp-2">
                    {rPost.title}
                  </h4>
                  <p className="text-xs text-slate-455 mt-1 line-clamp-2 font-normal">
                    {rPost.description}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-cyan-400 mt-4">
                    Read Article
                    <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>
    </article>
  );
}

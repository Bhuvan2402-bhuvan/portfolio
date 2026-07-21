"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, Clock, ArrowRight, BookOpen } from "lucide-react";
import { BlogPost } from "@/data/blogs";

interface BlogSectionProps {
  initialBlogs: BlogPost[];
}

export default function BlogSection({ initialBlogs = [] }: BlogSectionProps) {
  // Take latest 3 posts
  const latestBlogs = initialBlogs.slice(0, 3);

  if (latestBlogs.length === 0) return null;

  return (
    <section id="blog" className="py-20 bg-slate-950/20 border-b border-slate-900/60 relative overflow-hidden">
      {/* Decorative background glows */}
      <div className="absolute top-[20%] left-[-10%] w-80 h-80 rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-[20%] right-[-10%] w-80 h-80 rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Heading */}
        <div className="flex flex-col items-center justify-center text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-white"
          >
            Latest <span className="text-cyan-400">Journal</span> & Insights
          </motion.h2>
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: "80px" }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="h-1 bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-full mt-3"
          />
        </div>

        {/* Blogs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {latestBlogs.map((post, index) => (
            <motion.div
              key={post.slug}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group flex flex-col h-full rounded-2xl bg-gradient-to-b from-slate-900/50 to-slate-950/20 border border-slate-900 hover:border-cyan-500/20 hover:shadow-[0_10px_30px_-10px_rgba(34,211,238,0.08)] transition-all duration-500 overflow-hidden"
            >
              {/* Card Image */}
              <div className="relative h-48 w-full overflow-hidden border-b border-slate-900/60 bg-slate-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.coverImage || "/placeholder.png"}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-4 left-4 text-[9px] uppercase font-bold tracking-widest text-cyan-400 bg-slate-950/90 border border-cyan-500/10 px-2.5 py-1 rounded-md backdrop-blur-sm">
                  {post.category}
                </span>
              </div>

              {/* Card Content */}
              <div className="p-6 flex-grow flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-4 text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-3">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {post.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {post.readTime}
                    </span>
                  </div>

                  <h3 className="font-heading text-lg font-bold text-white group-hover:text-cyan-400 transition-colors duration-300 line-clamp-2 leading-tight">
                    {post.title}
                  </h3>
                  
                  <p className="text-xs text-slate-400 mt-3.5 leading-relaxed line-clamp-3 font-normal">
                    {post.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-900/60">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors group/link"
                  >
                    Read Article
                    <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* View All Button */}
        <div className="flex justify-center mt-12">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-900 bg-slate-900/40 hover:bg-slate-900/60 hover:border-cyan-500/30 text-slate-350 hover:text-cyan-400 font-semibold transition-all duration-300 group text-sm shadow-md"
          >
            <BookOpen className="w-4 h-4 text-cyan-400" />
            View All Articles
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

      </div>
    </section>
  );
}

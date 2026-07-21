"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, Calendar, Clock, ArrowRight, BookOpen } from "lucide-react";
import { BlogPost } from "@/data/blogs";

const categories = [
  "All",
  "AI & Automation",
  "Electronics",
  "Cybersecurity",
  "Digital Marketing",
  "Leadership",
  "Photography",
];

interface BlogIndexClientProps {
  initialBlogs: BlogPost[];
}

export default function BlogIndexClient({ initialBlogs }: BlogIndexClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredBlogs = useMemo(() => {
    return initialBlogs.filter((post) => {
      const matchesSearch =
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory =
        selectedCategory === "All" || post.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory, initialBlogs]);

  return (
    <div className="min-h-screen pt-28 pb-20 relative overflow-hidden">
      
      {/* Decorative glows */}
      <div className="absolute top-[10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-[20%] right-[-5%] w-[40%] h-[40%] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none -z-10 animate-pulse-glow" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-2"
          >
            <BookOpen className="w-4 h-4" />
            My Journal
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-heading text-4xl sm:text-5xl font-extrabold tracking-tight text-white"
          >
            Writing on <span className="text-gradient">Tech & Leadership</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 text-sm mt-3 leading-relaxed max-w-xl"
          >
            Insights, tutorials, and reflections about electronics design, artificial intelligence systems, community service events, and photography techniques.
          </motion.p>
        </div>

        {/* Search and Filter Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="flex flex-col md:flex-row gap-4 justify-between items-center mb-10 pb-6 border-b border-slate-900/60"
        >
          {/* Search Bar */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search posts or tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-900/40 border border-slate-900 focus:border-cyan-500/30 text-slate-200 placeholder-slate-600 text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500/10 transition-all duration-300"
            />
          </div>

          {/* Categories select */}
          <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 border flex-shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-cyan-500 text-slate-950 border-cyan-400 font-bold shadow-md shadow-cyan-500/10"
                    : "bg-slate-900/40 text-slate-400 border-slate-900 hover:text-cyan-400 hover:border-slate-800"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Blog Posts Grid */}
        {filteredBlogs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredBlogs.map((post, index) => (
              <motion.article
                key={post.slug}
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                className="group flex flex-col justify-between rounded-xl bg-slate-900/25 border border-slate-900/80 hover:border-cyan-500/20 transition-all duration-500 overflow-hidden shadow-md"
              >
                <Link href={`/blog/${post.slug}`} className="block relative h-48 w-full overflow-hidden bg-slate-950">
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-slate-950/20 group-hover:bg-slate-950/0 transition-colors duration-300" />
                </Link>

                <div className="p-5 flex-grow flex flex-col justify-between">
                  <div>
                    {/* Category Label */}
                    <span className="text-[9px] font-bold uppercase tracking-widest text-cyan-400 bg-cyan-950/20 px-2.5 py-0.5 rounded border border-cyan-500/10">
                      {post.category}
                    </span>

                    <Link href={`/blog/${post.slug}`} className="block mt-4 group/title">
                      <h2 className="font-heading text-lg font-bold text-white group-hover/title:text-cyan-400 transition-colors line-clamp-2 leading-tight">
                        {post.title}
                      </h2>
                    </Link>

                    <p className="text-xs text-slate-400 mt-2 font-normal leading-relaxed line-clamp-3">
                      {post.description}
                    </p>
                  </div>

                  <div className="mt-5 space-y-4 pt-4 border-t border-slate-950">
                    {/* Meta Info */}
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {post.date}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {post.readTime}
                      </span>
                    </div>

                    {/* CTA link */}
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-colors group/link"
                    >
                      Read Article
                      <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 rounded-2xl bg-slate-900/10 border border-slate-900"
          >
            <p className="text-slate-500 text-sm">No articles found matching your search options.</p>
          </motion.div>
        )}

      </div>
    </div>
  );
}

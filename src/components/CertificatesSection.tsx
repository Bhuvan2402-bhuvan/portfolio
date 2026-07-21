"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Award, Shield, ArrowUpRight, Bookmark } from "lucide-react";

import { Credential, initialCredentials } from "@/data/credentials";

const TYPE_META = {
  certification: {
    icon: <Award className="w-5 h-5 text-indigo-400" />,
    color: "from-indigo-500/10 to-transparent border-indigo-500/25",
  },
  internship: {
    icon: <Shield className="w-5 h-5 text-cyan-400" />,
    color: "from-cyan-500/10 to-transparent border-cyan-500/25",
  },
  badge: {
    icon: <Bookmark className="w-5 h-5 text-pink-400" />,
    color: "from-pink-500/10 to-transparent border-pink-500/25",
  },
};

const categories = ["All", "Certifications", "Internships", "Badges"];

interface CertificatesSectionProps {
  initialCredentialsList?: Credential[];
}

export default function CertificatesSection({ initialCredentialsList = initialCredentials }: CertificatesSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredCredentials = initialCredentialsList.filter((cred) => {
    if (selectedCategory === "All") return true;
    if (selectedCategory === "Certifications") return cred.type === "certification";
    if (selectedCategory === "Internships") return cred.type === "internship";
    if (selectedCategory === "Badges") return cred.type === "badge";
    return true;
  });

  return (
    <section id="certificates" className="py-20 border-b border-slate-900/60 relative overflow-hidden">
      {/* Background glow decorator */}
      <div className="absolute top-[30%] right-[-5%] w-72 h-72 bg-indigo-500/5 blur-[120px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Heading */}
        <div className="flex flex-col items-center justify-center text-center mb-12">
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight"
          >
            Certificates & <span className="text-cyan-400">Badges</span>
          </motion.h2>
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: "80px" }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="h-1 bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-full mt-3"
          />
        </div>

        {/* Tab Filters */}
        <div className="flex justify-center mb-10 overflow-x-auto pb-2 no-scrollbar">
          <div className="flex gap-2 p-1.5 rounded-xl bg-slate-900/40 border border-slate-900/80 backdrop-blur-sm">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/10"
                    : "text-slate-400 hover:text-cyan-400"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Credentials Grid */}
        <motion.div 
          layout
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredCredentials.map((cred) => {
              const meta = TYPE_META[cred.type] || {
                icon: <Award className="w-5 h-5 text-indigo-400" />,
                color: "from-indigo-500/10 to-transparent border-indigo-500/25",
              };
              
              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  key={cred.id}
                  className={`rounded-2xl bg-gradient-to-b ${meta.color} border border-slate-900 backdrop-blur-md hover:border-cyan-500/20 hover:shadow-[0_10px_30px_-10px_rgba(34,211,238,0.1)] transition-all duration-500 flex flex-col justify-between overflow-hidden group`}
                >
                  {cred.coverImage ? (
                    <div className="h-44 relative w-full overflow-hidden border-b border-slate-900/60">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cred.coverImage}
                        alt={cred.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  ) : (
                    <div className={`h-32 relative w-full border-b border-slate-900/60 bg-gradient-to-br ${meta.color} flex items-center justify-center overflow-hidden`}>
                      {/* Decorative background pattern */}
                      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:24px_24px]" />
                      <div className="relative flex flex-col items-center gap-2 opacity-40 group-hover:opacity-60 transition-opacity">
                        <div className="w-12 h-12 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-center">
                          {meta.icon}
                        </div>
                        <span className="text-[9px] uppercase tracking-widest text-slate-400 font-bold">{cred.type}</span>
                      </div>
                    </div>
                  )}


                  <div className="p-6 flex-grow flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-900 flex items-center justify-center shadow-sm">
                          {meta.icon}
                        </div>
                        <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 bg-slate-950 px-3 py-1 rounded-full border border-slate-900">
                          {cred.date}
                        </span>
                      </div>
                      
                      <h3 className="font-heading text-lg font-bold text-white leading-tight">
                        {cred.title}
                      </h3>
                      <p className="text-xs text-cyan-400/80 font-semibold mt-1">
                        {cred.issuer}
                      </p>
                      
                      <p className="text-xs text-slate-400 mt-3.5 leading-relaxed font-normal">
                        {cred.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-950 flex items-center justify-between">
                      <span className="text-[9px] uppercase font-bold tracking-widest text-cyan-400 bg-cyan-950/20 px-2 py-0.5 rounded border border-cyan-500/10">
                        {cred.type}
                      </span>
                      
                      {cred.verificationLink ? (
                        <a
                          href={cred.verificationLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white font-semibold transition-colors group"
                        >
                          Verify
                          <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </a>
                      ) : (
                        <a
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            alert(`Credential verification link for "${cred.title}" is coming soon.`);
                          }}
                          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-400 font-semibold transition-colors group"
                        >
                          Verify
                          <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

      </div>
    </section>
  );
}

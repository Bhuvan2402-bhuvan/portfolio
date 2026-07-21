"use client";

import { motion } from "framer-motion";
import { ExternalLink, Layers, Eye, Cpu } from "lucide-react";
import { GitHubIcon as Github } from "@/components/SocialIcons";

import { Project, initialProjects } from "@/data/projects";

interface ProjectsSectionProps {
  initialProjectsList?: Project[];
}

export default function ProjectsSection({ initialProjectsList = initialProjects }: ProjectsSectionProps) {
  const displayProjects = initialProjectsList;
  return (
    <section id="projects" className="py-20 border-b border-slate-900/60 relative overflow-hidden">
      
      {/* Background glow decorator */}
      <div className="absolute bottom-[-10%] left-[5%] w-80 h-80 rounded-full bg-cyan-500/5 blur-[130px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Heading */}
        <div className="flex flex-col items-center justify-center text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight"
          >
            Featured <span className="text-cyan-400">Projects</span>
          </motion.h2>
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: "80px" }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="h-1 bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-full mt-3"
          />
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {displayProjects.map((project, index) => (
            <motion.div
              key={project.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="group relative rounded-2xl bg-slate-900/30 border border-slate-900 hover:border-cyan-500/20 transition-all duration-500 backdrop-blur-md overflow-hidden flex flex-col justify-between"
            >
              {/* Card Top Graphics Placeholder or Cover Image */}
              <div className={`h-40 relative ${project.coverImage ? "" : `bg-gradient-to-b ${project.bgGradient}`} flex items-center justify-center border-b border-slate-900/60 overflow-hidden`}>
                {project.coverImage ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={project.coverImage}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <>
                    {/* Accent glow on hover */}
                    <div className="absolute inset-0 bg-cyan-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    
                    {/* Stylized Visual Mock according to project type */}
                    {project.type === "ai" && (
                      <div className="relative w-full h-full flex items-center justify-center">
                        <div className="w-16 h-16 rounded-full border border-cyan-400/30 flex items-center justify-center animate-pulse-glow">
                          <div className="w-10 h-10 rounded-full border border-indigo-400/40 flex items-center justify-center">
                            <div className="w-4 h-4 rounded-full bg-cyan-400/60" />
                          </div>
                        </div>
                        {/* Floating elements */}
                        <div className="absolute top-1/4 left-1/3 w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                        <div className="absolute bottom-1/4 right-1/3 w-1.5 h-1.5 rounded-full bg-indigo-400" />
                      </div>
                    )}
                    {project.type === "hardware" && (
                      <div className="flex items-center gap-3">
                        <Cpu className="w-10 h-10 text-emerald-400/70" />
                        <div className="h-0.5 w-16 bg-slate-800 relative">
                          <div className="absolute top-[-4px] left-0 w-2 h-2 rounded-full bg-teal-400" />
                          <div className="absolute top-[-4px] right-0 w-2 h-2 rounded-full bg-emerald-400" />
                        </div>
                        <Layers className="w-8 h-8 text-teal-400/60" />
                      </div>
                    )}
                    {project.type === "software" && (
                      <div className="flex flex-col items-center gap-2">
                        <div className="flex gap-1">
                          <span className="w-2 h-2 rounded-full bg-red-500/60" />
                          <span className="w-2 h-2 rounded-full bg-yellow-500/60" />
                          <span className="w-2 h-2 rounded-full bg-green-500/60" />
                        </div>
                        <div className="w-32 h-10 rounded border border-slate-800 bg-slate-950/80 flex items-center justify-start px-2 gap-1 text-[8px] text-slate-500 font-mono">
                          <span>$</span>
                          <span className="text-cyan-400/70">npm run start</span>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Card Body */}
              <div className="p-6 flex-grow flex flex-col justify-between">
                <div>
                  <h3 className="font-heading text-xl font-bold text-white group-hover:text-cyan-400 transition-colors duration-300">
                    {project.title}
                  </h3>
                  <p className="text-sm text-slate-400 mt-3 font-normal leading-relaxed">
                    {project.description}
                  </p>
                </div>

                {/* Tech Badges & CTA links */}
                <div className="mt-6 space-y-4">
                  {/* Badges */}
                  <div className="flex flex-wrap gap-1.5">
                    {project.tech.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] font-semibold tracking-wider uppercase bg-slate-950 text-slate-400 px-2.5 py-1 rounded-md border border-slate-900"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Links */}
                  <div className="flex items-center gap-3 pt-2 border-t border-slate-900/60">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Live Demo
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors"
                      >
                        <Github className="w-3.5 h-3.5" />
                        Repository
                      </a>
                    )}
                    {!project.liveUrl && !project.githubUrl && (
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-950/20 border border-amber-500/20 px-2.5 py-1 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                        In Development
                      </span>
                    )}
                  </div>

                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}

"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Download } from "lucide-react";
import { LinkedInIcon as Linkedin, GitHubIcon as Github, InstagramIcon as Instagram } from "@/components/SocialIcons";

const roles = [
  "AI Enthusiast",
  "ECE Student",
  "Digital Creator",
  "Event Leader",
  "Entrepreneurial Thinker",
];

export default function HeroSection({ profileImage = "/profile.webp" }: { profileImage?: string }) {
  const [currentRoleIndex, setCurrentRoleIndex] = useState(0);
  const [currentText, setCurrentText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    const fullText = roles[currentRoleIndex];
    
    // Typing speed control
    const typingSpeed = isDeleting ? 30 : 80;
    
    const handleType = () => {
      if (!isDeleting) {
        // Typing characters
        setCurrentText(fullText.substring(0, currentText.length + 1));
        
        if (currentText === fullText) {
          // Pause at full word before deleting
          timer = setTimeout(() => setIsDeleting(true), 2000);
          return;
        }
      } else {
        // Deleting characters
        setCurrentText(fullText.substring(0, currentText.length - 1));
        
        if (currentText === "") {
          setIsDeleting(false);
          setCurrentRoleIndex((prev) => (prev + 1) % roles.length);
          return;
        }
      }
      
      timer = setTimeout(handleType, typingSpeed);
    };

    timer = setTimeout(handleType, typingSpeed);
    return () => clearTimeout(timer);
  }, [currentText, isDeleting, currentRoleIndex]);

  const handleScrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const socials = [
    {
      name: "LinkedIn",
      href: "https://www.linkedin.com/in/yenuga-bhuvana-mohan-chowdary-649bb431b",
      icon: <Linkedin className="w-5 h-5" />,
    },
    {
      name: "GitHub",
      href: "https://github.com/Bhuvan2402-bhuvan",
      icon: <Github className="w-5 h-5" />,
    },
    {
      name: "Personal Instagram",
      href: "https://www.instagram.com/i_am_bhuvan_mohan_chowdary_",
      icon: <Instagram className="w-5 h-5" />,
    },
  ];

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center pt-24 pb-16 overflow-hidden"
    >
      {/* Dynamic tech-grid background overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 pointer-events-none -z-20" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Content Side (Left) */}
        <div className="lg:col-span-7 flex flex-col space-y-6 text-center lg:text-left justify-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex self-center lg:self-start items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-950/30 border border-cyan-500/20 text-cyan-400 text-xs font-semibold uppercase tracking-wider"
          >
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            Welcome to my digital space
          </motion.div>

          <div className="space-y-3">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl md:text-6xl font-heading font-extrabold tracking-tight"
            >
              Hi, I&apos;m <span className="text-gradient font-black">Bhuvana Mohan</span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="h-10 text-xl sm:text-2xl font-medium text-slate-300 flex items-center justify-center lg:justify-start"
            >
              <span className="mr-2">I am an</span>
              <span className="text-cyan-400 font-semibold border-r-2 border-cyan-400 pr-1 animate-caret">
                {currentText}
              </span>
            </motion.div>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="text-lg md:text-xl text-slate-400 font-normal max-w-2xl leading-relaxed mx-auto lg:mx-0"
          >
            Building AI-powered solutions, leading communities, and creating impactful digital experiences. ECE student with a focus on automation and digital tools.
          </motion.p>

          {/* Social Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex items-center justify-center lg:justify-start gap-4"
          >
            {socials.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                title={social.name}
                className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/30 transition-all duration-300"
              >
                {social.icon}
              </a>
            ))}
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4"
          >
            <button
              onClick={() => handleScrollTo("projects")}
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 font-bold rounded-lg shadow-md hover:shadow-cyan-400/25 transition-all duration-300 gap-2 cursor-pointer group text-sm"
            >
              View Projects
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            
            <button
              onClick={() => handleScrollTo("contact")}
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-200 font-semibold rounded-lg transition-all duration-300 gap-2 cursor-pointer text-sm"
            >
              Contact Me
            </button>

            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                const el = document.getElementById("contact");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              title="Resume available on request — contact me directly!"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 bg-slate-950 hover:bg-slate-900/50 border border-cyan-500/30 hover:border-cyan-400 text-cyan-400 font-semibold rounded-lg transition-all duration-300 gap-2 cursor-pointer text-sm group relative"
            >
              <Download className="w-4 h-4" />
              Download Resume
              {/* Tooltip */}
              <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium bg-slate-900 border border-slate-800 text-slate-300 px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none shadow-xl">
                Available on request — click to contact me!
              </span>
            </a>

          </motion.div>
        </div>

        {/* Profile Picture Side (Right) */}
        <div className="lg:col-span-5 flex justify-center items-center relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative w-72 h-72 sm:w-80 sm:h-80 md:w-96 md:h-96 group"
          >
            {/* Glowing background ring */}
            <div className="absolute inset-[-4px] rounded-full bg-gradient-to-tr from-cyan-400 via-transparent to-indigo-500 opacity-60 blur-xl group-hover:opacity-85 transition-opacity duration-500 -z-10 animate-spin-slow" />
            
            {/* Inner frame wrapper */}
            <div className="absolute inset-0 rounded-full bg-slate-950 p-1 border border-slate-800 group-hover:border-cyan-400/50 transition-colors duration-500 overflow-hidden flex items-center justify-center">
              <div className="relative w-full h-full rounded-full overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={profileImage}
                  alt="Bhuvana Mohan Chowdary portrait"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>

            {/* Glowing orb badges representing details */}
            <div className="absolute top-[10%] right-[5%] w-10 h-10 rounded-lg bg-slate-900/90 border border-slate-800 flex items-center justify-center text-cyan-400 shadow-md shadow-black/40 backdrop-blur-md group-hover:translate-y-[-5px] transition-transform duration-300">
              ⚡
            </div>
            <div className="absolute bottom-[10%] left-[5%] w-10 h-10 rounded-lg bg-slate-900/90 border border-slate-800 flex items-center justify-center text-indigo-400 shadow-md shadow-black/40 backdrop-blur-md group-hover:translate-y-[5px] transition-transform duration-300">
              📸
            </div>
          </motion.div>
        </div>

      </div>
    </section>
  );
}

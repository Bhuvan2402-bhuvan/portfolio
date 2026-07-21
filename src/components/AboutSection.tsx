"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Cpu, Bot, Rocket, Megaphone, Camera, Award, BookOpen } from "lucide-react";

interface CounterProps {
  value: number;
  suffix?: string;
  duration?: number;
}

function AnimatedCounter({ value, suffix = "", duration = 1.5 }: CounterProps) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  useEffect(() => {
    if (!isInView) return;

    let start = 0;
    const end = value;
    if (start === end) return;

    const totalMiliseconds = duration * 1000;
    const incrementTime = Math.max(Math.floor(totalMiliseconds / end), 30);
    
    const timer = setInterval(() => {
      start += Math.ceil(end / (totalMiliseconds / incrementTime));
      if (start >= end) {
        clearInterval(timer);
        setCount(end);
      } else {
        const currentStart = start;
        setCount((prev) => {
          if (prev !== currentStart) return currentStart;
          return prev;
        });
      }
    }, incrementTime);

    return () => clearInterval(timer);
  }, [isInView, value, duration]);

  // Handle value changes dynamically
  useEffect(() => {
    if (isInView) {
      const t = setTimeout(() => {
        setCount(value);
      }, 0);
      return () => clearTimeout(t);
    }
  }, [value, isInView]);

  return (
    <span ref={ref} className="font-heading text-4xl sm:text-5xl font-extrabold text-cyan-400">
      {count}
      {suffix}
    </span>
  );
}

import { initialSettings } from "@/data/settings";

interface AboutSectionProps {
  bio?: string;
  statProjects?: number;
  statCertificates?: number;
  statEvents?: number;
  statLeadership?: number;
}

const interests = [
  {
    title: "Artificial Intelligence",
    description: "Building intelligent applications, automating workflows, and utilizing computer vision.",
    icon: <Bot className="w-5 h-5 text-cyan-400" />,
  },
  {
    title: "Electronics & ECE",
    description: "Designing circuits, sensor-based prototypes, and microcontroller integrations.",
    icon: <Cpu className="w-5 h-5 text-indigo-400" />,
  },
  {
    title: "Workflow Automation",
    description: "Connecting digital pipelines to boost operational efficiency and cut repetitive tasks.",
    icon: <Rocket className="w-5 h-5 text-purple-400" />,
  },
  {
    title: "Digital Marketing",
    description: "Creating brand identities and organizing viral social media campaigns.",
    icon: <Megaphone className="w-5 h-5 text-pink-400" />,
  },
  {
    title: "Photography",
    description: "Capturing details and visual storytelling through mobile editing and photography.",
    icon: <Camera className="w-5 h-5 text-emerald-400" />,
  },
];

export default function AboutSection({
  bio = initialSettings.bio,
  statProjects = initialSettings.statProjects,
  statCertificates = initialSettings.statCertificates,
  statEvents = initialSettings.statEvents,
  statLeadership = initialSettings.statLeadership,
}: AboutSectionProps) {

  const stats = [
    { label: "Projects Completed", value: statProjects, suffix: "+" },
    { label: "Certifications Earned", value: statCertificates, suffix: "+" },
    { label: "Events Organized", value: statEvents, suffix: "+" },
    { label: "Leadership Roles", value: statLeadership, suffix: "" },
  ];

  return (
    <section id="about" className="py-20 border-b border-slate-900/60 relative overflow-hidden">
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
            About <span className="text-cyan-400">Me</span>
          </motion.h2>
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: "80px" }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="h-1 bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-full mt-3"
          />
        </div>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Bio Side (Left) */}
          <div className="lg:col-span-7 space-y-6">
            <motion.h3
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="text-2xl font-bold tracking-tight text-white flex items-center gap-2"
            >
              <BookOpen className="w-6 h-6 text-cyan-400" />
              My Academic & Creative Journey
            </motion.h3>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="space-y-4 text-slate-350 leading-relaxed font-normal whitespace-pre-line"
            >
              {bio}
            </motion.div>

            {/* Stats Counter Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
              {stats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="p-4 rounded-xl bg-slate-900/40 border border-slate-900 hover:border-slate-800/80 text-center flex flex-col justify-center items-center backdrop-blur-sm"
                >
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  <span className="text-xs text-slate-400 mt-2 font-medium uppercase tracking-wider">
                    {stat.label}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Interests Side (Right) */}
          <div className="lg:col-span-5 space-y-6">
            <motion.h3
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="text-2xl font-bold tracking-tight text-white flex items-center gap-2"
            >
              <Award className="w-6 h-6 text-indigo-400" />
              Areas of Interest
            </motion.h3>

            <div className="space-y-4">
              {interests.map((interest, index) => (
                <motion.div
                  key={interest.title}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex gap-4 p-4 rounded-xl bg-slate-900/30 border border-slate-900/60 hover:bg-slate-900/50 hover:border-slate-800 transition-colors"
                >
                  <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-slate-950 flex items-center justify-center border border-slate-850">
                    {interest.icon}
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-100 text-sm">{interest.title}</h4>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{interest.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Internships & Certifications */}
            <motion.h3
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="text-2xl font-bold tracking-tight text-white flex items-center gap-2 pt-6"
            >
              <Award className="w-6 h-6 text-cyan-400" />
              Credentials & Internships
            </motion.h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="p-4 rounded-xl bg-slate-900/30 border border-slate-900/60 hover:bg-slate-900/50 hover:border-slate-800 transition-colors flex flex-col justify-between"
              >
                <div>
                  <h4 className="font-semibold text-slate-100 text-sm">Palo Alto Cybersecurity Internship</h4>
                  <p className="text-xs text-slate-455 mt-1 leading-relaxed">
                    Virtual training experience in threat identification, firewall management, and network security protocols.
                  </p>
                </div>
                <span className="text-[9px] uppercase tracking-widest text-cyan-400 font-bold mt-4">
                  Internship
                </span>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="p-4 rounded-xl bg-slate-900/30 border border-slate-900/60 hover:bg-slate-900/50 hover:border-slate-800 transition-colors flex flex-col justify-between"
              >
                <div>
                  <h4 className="font-semibold text-slate-100 text-sm">Python Programming</h4>
                  <p className="text-xs text-slate-455 mt-1 leading-relaxed">
                    Certification in foundational script development, object-oriented concepts, and logical algorithms.
                  </p>
                </div>
                <span className="text-[9px] uppercase tracking-widest text-indigo-400 font-bold mt-4">
                  Certification
                </span>
              </motion.div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}

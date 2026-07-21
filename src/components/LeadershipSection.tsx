"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Calendar, Paintbrush } from "lucide-react";
import { LeadershipEvent } from "@/data/leadership";

interface LeadershipSectionProps {
  initialEvents?: LeadershipEvent[];
}

function getEventIcon(organization: string, index: number) {
  const org = organization.toLowerCase();
  if (org.includes("nss") || org.includes("scheme") || org.includes("service") || org.includes("national")) {
    return <ShieldCheck className="w-5 h-5 text-cyan-400" />;
  }
  if (org.includes("anime") || org.includes("club") || org.includes("design") || org.includes("edit") || org.includes("creative")) {
    return <Paintbrush className="w-5 h-5 text-pink-400" />;
  }
  
  // Default circular rotation
  const icons = [
    <ShieldCheck key="shield" className="w-5 h-5 text-cyan-400" />,
    <Calendar key="calendar" className="w-5 h-5 text-indigo-400" />,
    <Paintbrush key="paintbrush" className="w-5 h-5 text-pink-400" />,
  ];
  return icons[index % icons.length];
}

export default function LeadershipSection({ initialEvents = [] }: LeadershipSectionProps) {
  return (
    <section id="leadership" className="py-20 bg-slate-950/40 border-b border-slate-900/60 relative overflow-hidden">
      
      {/* Dynamic ambient background glows */}
      <div className="absolute top-[30%] left-[-5%] w-72 h-72 rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Heading */}
        <div className="flex flex-col items-center justify-center text-center mb-20">
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight"
          >
            Leadership & <span className="text-cyan-400">Experience</span>
          </motion.h2>
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: "80px" }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="h-1 bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-full mt-3"
          />
        </div>

        {/* Timeline container */}
        <div className="relative border-l border-slate-800 md:border-l-0 md:before:absolute md:before:inset-y-0 md:before:left-1/2 md:before:w-0.5 md:before:bg-slate-800/80 max-w-4xl mx-auto pl-6 md:pl-0">
          
          {initialEvents.map((item, index) => {
            const isEven = index % 2 === 0;
            const icon = getEventIcon(item.organization, index);
            return (
              <div
                key={`${item.role}-${item.organization}-${index}`}
                className="relative mb-12 last:mb-0 flex flex-col md:flex-row items-start md:justify-between"
              >
                {/* Timeline Icon Node */}
                <div className="absolute top-1.5 left-[-35px] md:left-1/2 md:-ml-5 w-10 h-10 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center z-20 shadow-md transition-transform duration-300">
                  {icon}
                </div>

                {/* Left Card (Desktop only, for odd indexes) */}
                <div className={`hidden md:block w-[45%] ${isEven ? "opacity-0 pointer-events-none" : ""}`}>
                  {!isEven && (
                    <TimelineCard item={item} index={index} />
                  )}
                </div>

                {/* Right Card (Mobile always, Desktop for even indexes) */}
                <div className={`w-full md:w-[45%] ${!isEven ? "md:opacity-0 md:pointer-events-none" : ""}`}>
                  {/* Render on mobile */}
                  <div className="md:hidden">
                    <TimelineCard item={item} index={index} />
                  </div>
                  {/* Render on desktop */}
                  <div className="hidden md:block">
                    {isEven && (
                      <TimelineCard item={item} index={index} />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

function TimelineCard({ item, index }: { item: LeadershipEvent; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="p-6 rounded-2xl bg-slate-900/40 border border-slate-900 hover:border-cyan-500/20 transition-all duration-300 backdrop-blur-md relative"
    >
      {/* Date tag */}
      <span className="text-[10px] uppercase font-bold tracking-widest text-cyan-400/80 bg-cyan-950/20 px-2.5 py-1 rounded-full border border-cyan-500/10">
        {item.period}
      </span>

      <h3 className="font-heading text-lg font-bold text-white mt-4">{item.role}</h3>
      <p className="text-xs font-semibold text-slate-400 mt-1">{item.organization}</p>
      
      <p className="text-sm text-slate-300 mt-3 font-normal leading-relaxed">
        {item.description}
      </p>

      {/* Bullet lists */}
      {item.details && item.details.length > 0 && (
        <ul className="mt-4 space-y-2 border-t border-slate-950 pt-4">
          {item.details.map((detail, i) => (
            <li key={i} className="text-xs text-slate-400 flex items-start gap-2 leading-relaxed">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500/60 mt-1.5 flex-shrink-0" />
              <span>{detail}</span>
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}

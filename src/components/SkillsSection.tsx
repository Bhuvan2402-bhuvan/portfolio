"use client";

import { motion } from "framer-motion";
import { Code, Users, Paintbrush, CheckCircle2 } from "lucide-react";
import { Skill } from "@/data/skills";

const CATEGORY_META: Record<string, { icon: React.ReactNode; color: string }> = {
  "Technical Skills": {
    icon: <Code className="w-5 h-5 text-cyan-400" />,
    color: "from-cyan-500/10 to-transparent border-cyan-500/20",
  },
  "Professional Skills": {
    icon: <Users className="w-5 h-5 text-indigo-400" />,
    color: "from-indigo-500/10 to-transparent border-indigo-500/20",
  },
  "Creative Skills": {
    icon: <Paintbrush className="w-5 h-5 text-pink-400" />,
    color: "from-pink-500/10 to-transparent border-pink-500/20",
  },
};

interface SkillsSectionProps {
  initialSkills?: Skill[];
}

export default function SkillsSection({ initialSkills = [] }: SkillsSectionProps) {
  // Group the skills by their category
  const categoriesOrder = ["Technical Skills", "Professional Skills", "Creative Skills"];
  const grouped: Record<string, Skill[]> = {};

  initialSkills.forEach((skill) => {
    if (!grouped[skill.category]) {
      grouped[skill.category] = [];
    }
    grouped[skill.category].push(skill);
  });

  // Filter out categories with no skills, maintaining order
  const activeCategories = categoriesOrder.filter((cat) => grouped[cat] && grouped[cat].length > 0);
  
  // Append any categories from the database that aren't in the default categoriesOrder list
  Object.keys(grouped).forEach((cat) => {
    if (grouped[cat].length > 0 && !activeCategories.includes(cat)) {
      activeCategories.push(cat);
    }
  });

  // Map to categories layout list
  const skillCategories = activeCategories.map((catName) => {
    const meta = CATEGORY_META[catName] || {
      icon: <Code className="w-5 h-5 text-cyan-400" />,
      color: "from-cyan-500/10 to-transparent border-cyan-500/20",
    };
    return {
      name: catName,
      icon: meta.icon,
      color: meta.color,
      skills: grouped[catName],
    };
  });

  return (
    <section id="skills" className="py-20 bg-slate-950/40 border-b border-slate-900/60 relative overflow-hidden">
      
      {/* Decorative background overlay */}
      <div className="absolute top-[20%] right-[-5%] w-72 h-72 rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none -z-10" />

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
            My <span className="text-cyan-400">Skills</span>
          </motion.h2>
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: "80px" }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="h-1 bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-full mt-3"
          />
        </div>

        {/* Skill Card Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {skillCategories.map((category, catIndex) => (
            <motion.div
              key={category.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: catIndex * 0.15 }}
              className={`p-6 rounded-2xl bg-gradient-to-b ${category.color} border border-slate-900/80 backdrop-blur-md hover:border-cyan-500/25 transition-all duration-500`}
            >
              {/* Category Title Header */}
              <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-slate-900/60">
                <div className="w-10 h-10 rounded-lg bg-slate-950 flex items-center justify-center border border-slate-900 shadow-sm">
                  {category.icon}
                </div>
                <h3 className="font-heading text-lg font-bold text-white">{category.name}</h3>
              </div>

              {/* Skills List */}
              <div className="grid grid-cols-2 gap-2.5">
                {category.skills.map((skill, skillIndex) => (
                  <motion.div
                    key={skill.id !== undefined ? skill.id : `${skill.name}-${skillIndex}`}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: catIndex * 0.08 + skillIndex * 0.03 }}
                    className="flex flex-col justify-between p-3 rounded-xl bg-slate-950/50 border border-slate-900/60 hover:border-cyan-500/30 transition-all duration-300 backdrop-blur-sm group"
                  >
                    <div className="flex items-start gap-1.5 mb-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0 mt-0.5" />
                      <span className="text-xs font-semibold text-slate-200 leading-snug group-hover:text-cyan-300 transition-colors">
                        {skill.name}
                      </span>
                    </div>
                    <span className="text-[9px] uppercase font-extrabold tracking-wider text-cyan-400/90 bg-cyan-950/35 px-2 py-0.5 rounded border border-cyan-500/15 w-max">
                      {skill.level}
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}

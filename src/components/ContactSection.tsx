"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { motion, AnimatePresence } from "framer-motion";
import { Send, CheckCircle2, AlertCircle, Mail, MapPin, Loader2 } from "lucide-react";
import { LinkedInIcon as Linkedin, GitHubIcon as Github, InstagramIcon as Instagram } from "@/components/SocialIcons";
import confetti from "canvas-confetti";

interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
  confirmEmail?: string;
}

export default function ContactSection() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"success" | "error" | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>();

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      // Send to local API handler
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setSubmitStatus("success");
        reset();
        
        // Trigger celebratory confetti burst!
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.8 },
          colors: ["#22d3ee", "#6366f1", "#c084fc"],
        });
      } else {
        setSubmitStatus("error");
      }
    } catch (error) {
      console.error(error);
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactInfos = [
    {
      label: "Email Address",
      value: "yenugabhuvanamohanchowdary24@gmail.com",
      href: "mailto:yenugabhuvanamohanchowdary24@gmail.com",
      icon: <Mail className="w-5 h-5 text-cyan-400" />,
    },
    {
      label: "WhatsApp Chat",
      value: "+91 94917 96224",
      href: "https://wa.me/919491796224",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-emerald-400">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.963C16.63 2.028 14.154.85 11.514.85c-5.442 0-9.87 4.372-9.874 9.802-.001 1.83.5 3.61 1.45 5.212L2.094 21.93l6.305-1.654-.002-.001zM11.51 6.5c-.2-.001-.4-.001-.6-.001h-.001c-.4 0-.8.2-1 .5-.3.4-1.2 1.3-1.2 3.1 0 1.8 1.3 3.6 1.5 3.8.2.2 2.6 4 6.2 5.5.9.4 1.5.6 2.1.8.9.3 1.7.2 2.3.1.7-.1 2.2-.9 2.5-1.8.3-.9.3-1.7.2-1.8-.1-.1-.3-.2-.6-.4-.3-.2-1.8-1-2.1-1.1-.3-.1-.5-.2-.7.1-.2.3-.8 1.1-.9 1.3-.2.2-.3.2-.6.1-.3-.2-1.4-.5-2.6-1.6-1-1-1.6-2.1-1.8-2.4-.2-.3 0-.5.2-.6.2-.2.4-.5.6-.7.2-.2.3-.4.4-.6.1-.2.1-.4 0-.6-.1-.2-.7-1.7-1-2.4-.3-.8-.6-.6-.7-.6z" />
        </svg>
      ),
    },
    {
      label: "Location",
      value: "Guntur, Andhra Pradesh, India",
      href: "#",
      icon: <MapPin className="w-5 h-5 text-indigo-400" />,
    },
  ];

  return (
    <section id="contact" className="py-20 relative overflow-hidden">
      
      {/* Decorative gradient blur background */}
      <div className="absolute bottom-[-10%] right-[-10%] w-80 h-80 rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none -z-10" />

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
            Get In <span className="text-cyan-400">Touch</span>
          </motion.h2>
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: "80px" }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="h-1 bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-full mt-3"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start max-w-5xl mx-auto">
          
          {/* Info Side (Left) */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h3 className="font-heading text-xl font-bold text-white">Let&apos;s build something together!</h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                Whether you have an interesting project, a job opening, event proposal, or just want to connect over automation, ECE, or photography, drop a line.
              </p>
            </div>

            <div className="space-y-4">
              {contactInfos.map((info) => (
                <div
                  key={info.label}
                  className="flex items-center gap-4 p-4 rounded-xl bg-slate-900/40 border border-slate-900 backdrop-blur-sm"
                >
                  <div className="w-10 h-10 rounded-lg bg-slate-950 flex items-center justify-center border border-slate-800">
                    {info.icon}
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block">
                      {info.label}
                    </span>
                    <a
                      href={info.href}
                      target={info.href.startsWith("#") ? undefined : "_blank"}
                      rel={info.href.startsWith("#") ? undefined : "noopener noreferrer"}
                      className="text-sm font-semibold text-slate-200 hover:text-cyan-400 transition-colors mt-0.5 break-all block"
                    >
                      {info.value}
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Links Social */}
            <div className="pt-6">
              <h4 className="text-xs uppercase tracking-widest text-slate-500 font-bold mb-4">Connect Socially</h4>
              <div className="flex gap-3">
                <a
                  href="https://www.linkedin.com/in/yenuga-bhuvana-mohan-chowdary-649bb431b"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-blue-400 transition-all duration-300"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
                <a
                  href="https://github.com/Bhuvan2402-bhuvan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-slate-100 transition-all duration-300"
                >
                  <Github className="w-4 h-4" />
                </a>
                <a
                  href="https://www.instagram.com/i_am_bhuvan_mohan_chowdary_"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-pink-400 transition-all duration-300"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Form Side (Right) */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-2xl bg-slate-900/40 border border-slate-900 backdrop-blur-sm">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                
                {/* Honeypot field - hidden from users, completed by bots */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="confirmEmail">Confirm Email</label>
                  <input
                    id="confirmEmail"
                    type="text"
                    {...register("confirmEmail")}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                {/* Name */}
                <div className="space-y-2">
                  <label htmlFor="name" className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                    Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    {...register("name", { required: "Name is required" })}
                    placeholder="Your name"
                    className="w-full px-4 py-3 rounded-lg bg-slate-950 border border-slate-800/80 focus:border-cyan-500/40 focus:ring-1 focus:ring-cyan-500/20 text-slate-200 placeholder-slate-600 text-sm focus:outline-none transition-all duration-300"
                  />
                  {errors.name && (
                    <span className="text-xs text-red-500 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.name.message}
                    </span>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label htmlFor="email" className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: "Invalid email address",
                      },
                    })}
                    placeholder="yourname@example.com"
                    className="w-full px-4 py-3 rounded-lg bg-slate-950 border border-slate-800/80 focus:border-cyan-500/40 focus:ring-1 focus:ring-cyan-500/20 text-slate-200 placeholder-slate-600 text-sm focus:outline-none transition-all duration-300"
                  />
                  {errors.email && (
                    <span className="text-xs text-red-500 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.email.message}
                    </span>
                  )}
                </div>

                {/* Subject */}
                <div className="space-y-2">
                  <label htmlFor="subject" className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                    Subject
                  </label>
                  <input
                    id="subject"
                    type="text"
                    {...register("subject", { required: "Subject is required" })}
                    placeholder="What is this about?"
                    className="w-full px-4 py-3 rounded-lg bg-slate-950 border border-slate-800/80 focus:border-cyan-500/40 focus:ring-1 focus:ring-cyan-500/20 text-slate-200 placeholder-slate-600 text-sm focus:outline-none transition-all duration-300"
                  />
                  {errors.subject && (
                    <span className="text-xs text-red-500 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.subject.message}
                    </span>
                  )}
                </div>

                {/* Message */}
                <div className="space-y-2">
                  <label htmlFor="message" className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                    Message
                  </label>
                  <textarea
                    id="message"
                    rows={5}
                    {...register("message", { required: "Message is required" })}
                    placeholder="Your message here..."
                    className="w-full px-4 py-3 rounded-lg bg-slate-950 border border-slate-800/80 focus:border-cyan-500/40 focus:ring-1 focus:ring-cyan-500/20 text-slate-200 placeholder-slate-600 text-sm focus:outline-none transition-all duration-300 resize-none"
                  />
                  {errors.message && (
                    <span className="text-xs text-red-500 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.message.message}
                    </span>
                  )}
                </div>

                {/* Feedback Banners */}
                <AnimatePresence mode="wait">
                  {submitStatus === "success" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-3.5 rounded-lg bg-cyan-950/20 border border-cyan-500/20 text-cyan-400 text-xs flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                      Message sent successfully! Thank you, I will get back to you shortly.
                    </motion.div>
                  )}
                  {submitStatus === "error" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-3.5 rounded-lg bg-red-950/20 border border-red-500/20 text-red-400 text-xs flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      Something went wrong. Please check your connection and try again.
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full px-6 py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 disabled:from-slate-800 disabled:to-slate-800 text-slate-950 disabled:text-slate-500 font-bold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-cyan-400/15"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Send Message
                    </>
                  )}
                </button>

              </form>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}

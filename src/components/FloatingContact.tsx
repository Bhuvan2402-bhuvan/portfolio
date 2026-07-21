"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, MessageSquare, X } from "lucide-react";

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.963C16.63 2.028 14.154.85 11.514.85c-5.442 0-9.87 4.372-9.874 9.802-.001 1.83.5 3.61 1.45 5.212L2.094 21.93l6.305-1.654-.002-.001zM11.51 6.5c-.2-.001-.4-.001-.6-.001h-.001c-.4 0-.8.2-1 .5-.3.4-1.2 1.3-1.2 3.1 0 1.8 1.3 3.6 1.5 3.8.2.2 2.6 4 6.2 5.5.9.4 1.5.6 2.1.8.9.3 1.7.2 2.3.1.7-.1 2.2-.9 2.5-1.8.3-.9.3-1.7.2-1.8-.1-.1-.3-.2-.6-.4-.3-.2-1.8-1-2.1-1.1-.3-.1-.5-.2-.7.1-.2.3-.8 1.1-.9 1.3-.2.2-.3.2-.6.1-.3-.2-1.4-.5-2.6-1.6-1-1-1.6-2.1-1.8-2.4-.2-.3 0-.5.2-.6.2-.2.4-.5.6-.7.2-.2.3-.4.4-.6.1-.2.1-.4 0-.6-.1-.2-.7-1.7-1-2.4-.3-.8-.6-.6-.7-.6z"/>
  </svg>
);

export default function FloatingContact() {
  const [isOpen, setIsOpen] = useState(false);
  const [showButton, setShowButton] = useState(false);
  const pathname = usePathname();

  // Hide button on Admin pages
  const isAdmin = pathname?.startsWith("/admin");

  useEffect(() => {
    // Only show button after scrolling down 300px
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowButton(true);
      } else {
        setShowButton(false);
        setIsOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (isAdmin || !showButton) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* Floating Options Menu */}
      <AnimatePresence>
        {isOpen && (
          <div className="flex flex-col items-end gap-3 mb-1">
            {/* WhatsApp option */}
            <motion.a
              href="https://wa.me/919491796224"
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 15, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.8 }}
              transition={{ duration: 0.2, delay: 0.05 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-slate-900 border border-slate-800 text-emerald-400 font-semibold text-xs shadow-xl backdrop-blur-md hover:border-emerald-500/30 transition-colors"
            >
              <span>Chat on WhatsApp</span>
              <div className="w-8 h-8 rounded-full bg-emerald-500/15 flex items-center justify-center border border-emerald-500/25">
                <WhatsAppIcon className="w-4 h-4 text-emerald-400" />
              </div>
            </motion.a>

            {/* Email option */}
            <motion.a
              href="mailto:yenugabhuvanamohanchowdary24@gmail.com"
              initial={{ opacity: 0, y: 15, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.8 }}
              transition={{ duration: 0.2 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-slate-900 border border-slate-800 text-cyan-400 font-semibold text-xs shadow-xl backdrop-blur-md hover:border-cyan-500/30 transition-colors"
            >
              <span>Send Email</span>
              <div className="w-8 h-8 rounded-full bg-cyan-500/15 flex items-center justify-center border border-cyan-500/25">
                <Mail className="w-4 h-4 text-cyan-400" />
              </div>
            </motion.a>
          </div>
        )}
      </AnimatePresence>

      {/* Main Floating Action Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        className="w-14 h-14 rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-500 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-cyan-500/20 cursor-pointer border border-cyan-400/20 focus:outline-none relative group"
        aria-label="Contact options"
      >
        {/* Pulsing glow ring around the button */}
        <span className="absolute inset-[-2px] rounded-full bg-gradient-to-tr from-cyan-400 to-indigo-500 opacity-40 blur-sm animate-pulse pointer-events-none" />
        
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <X className="w-6 h-6" />
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center justify-center"
            >
              <MessageSquare className="w-6 h-6" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}

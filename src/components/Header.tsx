"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, Terminal, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const navItems = [
  { name: "Home", href: "/#home", sectionId: "home" },
  { name: "About", href: "/#about", sectionId: "about" },
  { name: "Skills", href: "/#skills", sectionId: "skills" },
  { name: "Certificates", href: "/#certificates", sectionId: "certificates" },
  { name: "Projects", href: "/#projects", sectionId: "projects" },
  { name: "Leadership", href: "/#leadership", sectionId: "leadership" },
  { name: "Photography", href: "/#photography", sectionId: "photography" },
  { name: "Blog", href: "/#blog", sectionId: "blog" },
  { name: "Contact", href: "/#contact", sectionId: "contact" },
  { name: "WhatsApp", href: "https://wa.me/919491796224", isExternal: true },
];

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const pathname = usePathname();
  const router = useRouter();

  // Scroll logic for sticky border and glass opacity
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Track active section for on-page navigation
  useEffect(() => {
    if (pathname !== "/") return;

    const observers = navItems
      .filter((item) => item.sectionId)
      .map((item) => {
        const el = document.getElementById(item.sectionId!);
        if (!el) return null;

        const observer = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              setActiveSection(item.sectionId!);
            }
          },
          { rootMargin: "-30% 0px -60% 0px" }
        );
        observer.observe(el);
        return { observer, el };
      });

    return () => {
      observers.forEach((obs) => {
        if (obs) obs.observer.unobserve(obs.el);
      });
    };
  }, [pathname]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string, sectionId?: string) => {
    setIsOpen(false);
    if (pathname !== "/" && href.startsWith("/#")) {
      e.preventDefault();
      router.push(href);
    } else if (pathname === "/" && href.startsWith("/#") && sectionId) {
      e.preventDefault();
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-slate-950/70 border-b border-cyan-500/10 py-3 shadow-lg shadow-black/20 backdrop-blur-md"
          : "bg-transparent border-b border-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo / Branding */}
          <Link
            href="/#home"
            onClick={(e) => handleNavClick(e, "/#home", "home")}
            className="flex items-center space-x-2 group focus:outline-none"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-cyan-400 to-indigo-500 flex items-center justify-center shadow-md shadow-cyan-500/10 group-hover:scale-105 transition-transform duration-300">
              <Terminal className="w-5 h-5 text-slate-950 font-bold" />
            </div>
            <span className="font-heading text-lg font-bold tracking-tight bg-gradient-to-r from-slate-50 to-slate-200 bg-clip-text text-transparent group-hover:text-cyan-400 transition-colors duration-300">
              BMC<span className="text-cyan-400">.</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const isBlogPage = pathname.startsWith("/blog");
              const isItemBlog = item.name === "Blog";
              const isActive = isBlogPage
                ? isItemBlog
                : pathname === "/" && activeSection === item.sectionId;

              if ('isExternal' in item && item.isExternal) {
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative px-4 py-2 text-sm font-medium transition-colors duration-300 rounded-md focus:outline-none hover:text-cyan-400 text-slate-400"
                  >
                    {item.name}
                  </a>
                );
              }

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href, item.sectionId)}
                  className={`relative px-4 py-2 text-sm font-medium transition-colors duration-300 rounded-md focus:outline-none hover:text-cyan-400 ${
                    isActive ? "text-cyan-400" : "text-slate-400"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavBg"
                      className="absolute inset-0 bg-cyan-950/20 border border-cyan-500/15 rounded-md -z-10"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Extra Action (Discreet Admin Page link or Resume CTA) */}
          <div className="hidden md:flex items-center space-x-4">
            <Link
              href="/#contact"
              onClick={(e) => handleNavClick(e, "/#contact", "contact")}
              className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-cyan-400 border border-cyan-400/30 hover:border-cyan-400 hover:bg-cyan-400/5 rounded-md transition-all duration-300 flex items-center gap-1.5 shadow-sm hover:shadow-cyan-400/10"
            >
              Hire Me
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-slate-900/50 rounded-lg transition-colors focus:outline-none border border-slate-800/40"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-slate-950/95 border-b border-slate-900 backdrop-blur-lg overflow-hidden"
          >
            <div className="px-2 pt-3 pb-6 space-y-1 sm:px-3">
              {navItems.map((item) => {
                const isBlogPage = pathname.startsWith("/blog");
                const isItemBlog = item.name === "Blog";
                const isActive = isBlogPage
                  ? isItemBlog
                  : pathname === "/" && activeSection === item.sectionId;

                if ('isExternal' in item && item.isExternal) {
                  return (
                    <a
                      key={item.name}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block px-4 py-2.5 rounded-md text-base font-medium transition-colors text-slate-300 hover:text-cyan-400 hover:bg-slate-900/60"
                    >
                      {item.name}
                    </a>
                  );
                }

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href, item.sectionId)}
                    className={`block px-4 py-2.5 rounded-md text-base font-medium transition-colors ${
                      isActive
                        ? "text-cyan-400 bg-cyan-950/20 border-l-2 border-cyan-400"
                        : "text-slate-300 hover:text-cyan-400 hover:bg-slate-900/60"
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
              <div className="pt-4 px-4">
                <Link
                  href="/#contact"
                  onClick={(e) => handleNavClick(e, "/#contact", "contact")}
                  className="w-full text-center block px-4 py-3 bg-gradient-to-r from-cyan-500 to-indigo-500 text-slate-950 font-bold rounded-md transition-all duration-300 text-sm shadow-md shadow-cyan-500/10"
                >
                  Hire Me
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

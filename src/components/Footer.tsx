import Link from "next/link";
import { Heart, Camera } from "lucide-react";
import { LinkedInIcon as Linkedin, GitHubIcon as Github, InstagramIcon as Instagram } from "@/components/SocialIcons";

export default function Footer() {
  const socialLinks = [
    {
      name: "LinkedIn",
      href: "https://www.linkedin.com/in/yenuga-bhuvana-mohan-chowdary-649bb431b",
      icon: <Linkedin className="w-5 h-5" />,
      color: "hover:text-blue-400 hover:shadow-[0_0_10px_rgba(96,165,250,0.3)]",
    },
    {
      name: "GitHub",
      href: "https://github.com/Bhuvan2402-bhuvan",
      icon: <Github className="w-5 h-5" />,
      color: "hover:text-slate-200 hover:shadow-[0_0_10px_rgba(255,255,255,0.2)]",
    },
    {
      name: "Instagram",
      href: "https://www.instagram.com/i_am_bhuvan_mohan_chowdary_",
      icon: <Instagram className="w-5 h-5" />,
      color: "hover:text-pink-400 hover:shadow-[0_0_10px_rgba(244,114,182,0.3)]",
    },
    {
      name: "Phonetastic Visions",
      href: "https://www.instagram.com/phonetastic_visions_/",
      icon: <Camera className="w-5 h-5" />,
      color: "hover:text-cyan-400 hover:shadow-[0_0_10px_rgba(34,211,238,0.3)]",
    },
  ];

  return (
    <footer className="bg-slate-950 border-t border-slate-900 py-12 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-0">
          
          {/* Logo / Branding */}
          <div className="flex flex-col items-center md:items-start space-y-2">
            <Link href="/#home" className="font-heading text-xl font-bold tracking-tight text-white hover:text-cyan-400 transition-colors">
              Bhuvana Mohan<span className="text-cyan-400">.</span>
            </Link>
            <p className="text-xs text-slate-500 text-center md:text-left max-w-sm">
              ECE Student • AI Enthusiast • Digital Creator. Building digital solutions and capturing visions.
            </p>
          </div>

          {/* Social Icons */}
          <div className="flex items-center space-x-4">
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                title={social.name}
                className={`p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80 text-slate-400 transition-all duration-300 ${social.color}`}
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>

        <hr className="border-slate-900 my-8" />

        {/* Legal & Tech Stack info */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4 sm:gap-0">
          <p className="flex items-center gap-1">
            &copy; {new Date().getFullYear()} Bhuvana Mohan Chowdary. All rights reserved.
            <Link href="/admin" className="ml-1 opacity-0 hover:opacity-100 transition-opacity text-slate-700 hover:text-cyan-600">
              Admin
            </Link>
          </p>
          <p className="flex items-center gap-1.5 text-center sm:text-right">
            Built with
            <Heart className="w-3.5 h-3.5 text-cyan-400 fill-cyan-400/20 animate-pulse" />
            using Next.js, Tailwind CSS, and Framer Motion.
          </p>
        </div>
      </div>
    </footer>
  );
}

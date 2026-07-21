export interface Project {
  id: number;
  title: string;
  description: string;
  tech: string[];
  liveUrl?: string;
  githubUrl?: string;
  type: "software" | "hardware" | "ai";
  bgGradient: string;
  coverImage?: string;
}

export const initialProjects: Project[] = [
  {
    id: 1,
    title: "Jignasa",
    description: "Accessibility-focused web platform designed to improve user experience, making content and tools more reachable for diverse users.",
    tech: ["React", "Web Speech API", "Tailwind CSS", "JavaScript"],
    liveUrl: "https://jignasa.vercel.app",
    githubUrl: "https://github.com/Bhuvan2402-bhuvan/jignasa",
    type: "software",
    bgGradient: "from-cyan-500/20 via-blue-500/10 to-transparent",
    coverImage: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 2,
    title: "ERP Web Application",
    description: "A comprehensive web-based Enterprise Resource Planning (ERP) solution built for streamlined workflow management, student logs, and institution operations.",
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "MongoDB", "Express"],
    liveUrl: "https://erp-tan-six.vercel.app",
    githubUrl: "https://github.com/Bhuvan2402-bhuvan/erp-system",
    type: "software",
    bgGradient: "from-indigo-500/20 via-purple-500/10 to-transparent",
    coverImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 3,
    title: "Biometric Face Detection Using AI",
    description: "AI-powered face recognition and detection system using advanced computer vision and neural networks for high-precision biometric authentication.",
    tech: ["Python", "OpenCV", "TensorFlow", "FastAPI"],
    type: "ai",
    bgGradient: "from-purple-500/20 via-pink-500/10 to-transparent",
    coverImage: "https://images.unsplash.com/photo-1535378917042-10a22c95931a?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 4,
    title: "Vehicle Anti-Collision System",
    description: "Prototype obstacle detection and distance tracking system designed to enhance safety in transportation environments using sensor networks.",
    tech: ["C++", "Arduino / microcontrollers", "Ultrasonic Sensors", "Embedded Systems"],
    type: "hardware",
    bgGradient: "from-emerald-500/20 via-teal-500/10 to-transparent",
    coverImage: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80",
  },
];

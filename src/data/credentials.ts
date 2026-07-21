export interface Credential {
  id: number;
  title: string;
  issuer: string;
  type: "certification" | "internship" | "badge";
  date: string;
  description: string;
  verificationLink?: string;
  coverImage?: string;
}

export const initialCredentials: Credential[] = [
  {
    id: 1,
    title: "Palo Alto Cybersecurity Internship",
    issuer: "Palo Alto Networks",
    type: "internship",
    date: "2024",
    description: "Hands-on experience in cloud security, firewall configurations, threat landscape intelligence, and secure network architectures.",
    coverImage: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 2,
    title: "Python Programming Certification",
    issuer: "Cisco Networking Academy",
    type: "certification",
    date: "2024",
    description: "Certified in core Python syntax, operational flow controls, modular script design, object-oriented concepts, and algorithmic solutions.",
    coverImage: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 3,
    title: "AI & Workflow Automation Badge",
    issuer: "Make.com & Zapier",
    type: "badge",
    date: "2025",
    description: "Credential in building API Webhook integrations, dynamic data pipes, and automating repetitive business operations using LLMs.",
    coverImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 4,
    title: "Web Engineering Fundamentals",
    issuer: "FreeCodeCamp & Dev Community",
    type: "certification",
    date: "2024",
    description: "Certified in HTML5 layout designs, CSS3 properties, vanilla JavaScript rendering, responsive containers, and semantic node structures.",
    coverImage: "https://images.unsplash.com/photo-1547658719-da2b51169166?auto=format&fit=crop&w=800&q=80",
  },
];

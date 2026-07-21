export interface Skill {
  id?: number;
  name: string;
  level: "Beginner" | "Intermediate" | "Advanced" | "Experienced";
  category: "Technical Skills" | "Professional Skills" | "Creative Skills";
}

export const initialSkills: Skill[] = [
  {
    "id": 1,
    "name": "Basic Web Development",
    "level": "Intermediate",
    "category": "Technical Skills"
  },
  {
    "id": 2,
    "name": "C Programming",
    "level": "Intermediate",
    "category": "Technical Skills"
  },
  {
    "id": 3,
    "name": "Basic Web Development",
    "level": "Experienced",
    "category": "Technical Skills"
  },
  {
    "id": 4,
    "name": "AI Tools (ChatGPT, Claude, Midjourney)",
    "level": "Advanced",
    "category": "Technical Skills"
  },
  {
    "id": 5,
    "name": "Workflow Automation (Zapier, Make, APIs)",
    "level": "Advanced",
    "category": "Technical Skills"
  },
  {
    "id": 6,
    "name": "Leadership",
    "level": "Advanced",
    "category": "Professional Skills"
  },
  {
    "id": 7,
    "name": "Communication",
    "level": "Advanced",
    "category": "Professional Skills"
  },
  {
    "id": 8,
    "name": "Event Management",
    "level": "Advanced",
    "category": "Professional Skills"
  },
  {
    "id": 9,
    "name": "Team Coordination",
    "level": "Experienced",
    "category": "Professional Skills"
  },
  {
    "id": 10,
    "name": "Public Speaking",
    "level": "Experienced",
    "category": "Professional Skills"
  },
  {
    "id": 11,
    "name": "Problem Solving",
    "level": "Experienced",
    "category": "Professional Skills"
  },
  {
    "id": 12,
    "name": "Content Creation",
    "level": "Advanced",
    "category": "Creative Skills"
  },
  {
    "id": 13,
    "name": "Digital Marketing",
    "level": "Advanced",
    "category": "Creative Skills"
  },
  {
    "id": 14,
    "name": "Photography",
    "level": "Advanced",
    "category": "Creative Skills"
  },
  {
    "id": 15,
    "name": "Video & Image Editing",
    "level": "Experienced",
    "category": "Creative Skills"
  }
];

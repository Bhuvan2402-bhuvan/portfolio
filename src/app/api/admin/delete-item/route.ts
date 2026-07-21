import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseAdmin as supabase } from "@/lib/supabase";
import fs from "fs";
import path from "path";
import { initialBlogs } from "@/data/blogs";
import { initialSkills } from "@/data/skills";
import { initialEvents } from "@/data/leadership";
import { initialProjects } from "@/data/projects";
import { initialCredentials } from "@/data/credentials";
import { initialPhotos } from "@/data/photos";
import { initialReels } from "@/data/reels";

export async function POST(request: Request) {
  try {
    // Verify auth
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;
    if (token !== "authenticated") {
      return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
    }

    const { type, id } = await request.json();

    if (!type || id === undefined) {
      return NextResponse.json({ success: false, error: "Missing type or id parameters" }, { status: 400 });
    }

    const isDev = process.env.NODE_ENV === "development";

    let dbSuccess = false;
    let dbErrorMsg = "";

    // 1. Try Supabase Delete
    if (supabase) {
      try {
        let tableName = "";
        let queryField = "id";

        if (type === "post") {
          tableName = "posts";
          queryField = "slug";
        } else if (type === "skill") {
          tableName = "skills";
          queryField = "id";
        } else if (type === "event") {
          tableName = "events";
          queryField = "id";
        } else if (type === "project") {
          tableName = "projects";
          queryField = "id";
        } else if (type === "credential") {
          tableName = "credentials";
          queryField = "id";
        } else if (type === "photo") {
          tableName = "photos";
          queryField = "id";
        } else if (type === "reel") {
          tableName = "reels";
          queryField = "id";
        } else {
          return NextResponse.json({ success: false, error: "Invalid type parameter" }, { status: 400 });
        }

        const { error } = await supabase
          .from(tableName)
          .delete()
          .eq(queryField, id);

        if (error) {
          console.error(`Error deleting from ${tableName}:`, error.message);
          dbErrorMsg = error.message;
        } else {
          dbSuccess = true;
        }
      } catch (dbErr) {
        const errorMsg = dbErr instanceof Error ? dbErr.message : String(dbErr);
        console.error("Supabase delete exception:", dbErr);
        dbErrorMsg = errorMsg || "Connection failed";
      }
    }

    // 2. Local File Deletion in Dev mode
    if (isDev) {
      let message = "";
      if (type === "post") {
        const updated = initialBlogs.filter((b) => b.slug !== id);
        const fileContent = `export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  category: "AI & Automation" | "Electronics" | "Cybersecurity" | "Digital Marketing" | "Leadership" | "Photography";
  date: string;
  readTime: string;
  tags: string[];
  coverImage: string;
  content: string;
}

export const initialBlogs: BlogPost[] = ${JSON.stringify(updated, null, 2)};
`;
        const filePath = path.join(process.cwd(), "src", "data", "blogs.ts");
        fs.writeFileSync(filePath, fileContent, "utf8");
        message = "Post deleted locally from src/data/blogs.ts.";
      } else if (type === "skill") {
        const updated = initialSkills.filter((s) => s.id !== Number(id));
        const fileContent = `export interface Skill {
  id?: number;
  name: string;
  level: "Beginner" | "Intermediate" | "Advanced" | "Experienced";
  category: "Technical Skills" | "Professional Skills" | "Creative Skills";
}

export const initialSkills: Skill[] = ${JSON.stringify(updated, null, 2)};
`;
        const filePath = path.join(process.cwd(), "src", "data", "skills.ts");
        fs.writeFileSync(filePath, fileContent, "utf8");
        message = "Skill deleted locally from src/data/skills.ts.";
      } else if (type === "event") {
        const updated = initialEvents.filter((ev) => ev.id !== Number(id));
        const fileContent = `export interface LeadershipEvent {
  id?: number;
  role: string;
  organization: string;
  period: string;
  description: string;
  details: string[];
}

export const initialEvents: LeadershipEvent[] = ${JSON.stringify(updated, null, 2)};
`;
        const filePath = path.join(process.cwd(), "src", "data", "leadership.ts");
        fs.writeFileSync(filePath, fileContent, "utf8");
        message = "Event deleted locally from src/data/leadership.ts.";
      } else if (type === "project") {
        const updated = initialProjects.filter((p) => p.id !== Number(id));
        const fileContent = `export interface Project {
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

export const initialProjects: Project[] = ${JSON.stringify(updated, null, 2)};
`;
        const filePath = path.join(process.cwd(), "src", "data", "projects.ts");
        fs.writeFileSync(filePath, fileContent, "utf8");
        message = "Project deleted locally from src/data/projects.ts.";
      } else if (type === "credential") {
        const updated = initialCredentials.filter((c) => c.id !== Number(id));
        const fileContent = `export interface Credential {
  id: number;
  title: string;
  issuer: string;
  type: "certification" | "internship" | "badge";
  date: string;
  description: string;
  verificationLink?: string;
  coverImage?: string;
}

export const initialCredentials: Credential[] = ${JSON.stringify(updated, null, 2)};
`;
        const filePath = path.join(process.cwd(), "src", "data", "credentials.ts");
        fs.writeFileSync(filePath, fileContent, "utf8");
        message = "Credential deleted locally from src/data/credentials.ts.";
      } else if (type === "photo") {
        const updated = initialPhotos.filter((p) => p.id !== Number(id));
        const fileContent = `export interface PhotoItem {
  id: number;
  url: string;
  category: string;
  likes: string;
  title: string;
}

export const initialPhotos: PhotoItem[] = ${JSON.stringify(updated, null, 2)};
`;
        const filePath = path.join(process.cwd(), "src", "data", "photos.ts");
        fs.writeFileSync(filePath, fileContent, "utf8");
        message = "Photo deleted locally from src/data/photos.ts.";
      } else if (type === "reel") {
        const updated = initialReels.filter((r) => r.id !== Number(id));
        const fileContent = `export interface ReelItem {
  id: number;
  title: string;
  views: string;
  duration: string;
  coverUrl: string;
  instagramUrl?: string;
}

export const initialReels: ReelItem[] = ${JSON.stringify(updated, null, 2)};
`;
        const filePath = path.join(process.cwd(), "src", "data", "reels.ts");
        fs.writeFileSync(filePath, fileContent, "utf8");
        message = "Reel deleted locally from src/data/reels.ts.";
      } else {
        return NextResponse.json({ success: false, error: "Invalid type parameter" }, { status: 400 });
      }

      if (supabase) {
        if (dbSuccess) {
          message += " Also deleted from Supabase database!";
        } else {
          message += ` Local deletion completed, but Supabase sync failed: ${dbErrorMsg}`;
        }
      } else {
        message += " Note: Supabase is not configured.";
      }

      return NextResponse.json({ success: true, message });
    }

    // In Production
    if (!supabase) {
      return NextResponse.json({ 
        success: false, 
        error: "Supabase connection is not configured." 
      }, { status: 400 });
    }

    if (!dbSuccess) {
      return NextResponse.json({ success: false, error: dbErrorMsg || "Failed to delete record from Supabase." }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      message: `${type.toUpperCase()} successfully deleted from Supabase database.` 
    });

  } catch (error) {
    console.error("Delete Item API Exception:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

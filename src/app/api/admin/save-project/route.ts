import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseAdmin as supabase } from "@/lib/supabase";
import fs from "fs";
import path from "path";
import { initialProjects, Project } from "@/data/projects";

export async function POST(request: Request) {
  try {
    // Verify auth
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;
    if (token !== "authenticated") {
      return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
    }

    const { id, title, description, tech, liveUrl, githubUrl, type, bgGradient, coverImage } = await request.json();

    if (!title || !type) {
      return NextResponse.json({ success: false, error: "Title and type are required" }, { status: 400 });
    }

    const isDev = process.env.NODE_ENV === "development";

    let dbSuccess = false;
    let dbErrorMsg = "";
    let savedProject: Project = { 
      id, 
      title, 
      description: description || "", 
      tech: tech || [], 
      liveUrl: liveUrl || "", 
      githubUrl: githubUrl || "", 
      type, 
      bgGradient: bgGradient || "from-cyan-500/20 via-blue-500/10 to-transparent", 
      coverImage: coverImage || "" 
    };

    // 1. Try Supabase
    if (supabase) {
      try {
        const payload: {
          id?: number;
          title: string;
          description: string;
          tech: string[];
          live_url: string;
          github_url: string;
          type: "software" | "hardware" | "ai";
          bg_gradient: string;
          cover_image: string;
        } = { 
          title, 
          description: description || "", 
          tech: tech || [], 
          live_url: liveUrl || "", 
          github_url: githubUrl || "", 
          type, 
          bg_gradient: bgGradient || "from-cyan-500/20 via-blue-500/10 to-transparent", 
          cover_image: coverImage || "" 
        };
        if (id !== undefined && id !== null) {
          payload.id = Number(id);
        }

        const { data, error } = await supabase
          .from("projects")
          .upsert(payload)
          .select();

        if (error) {
          console.error("Supabase Save Project Error:", error.message);
          dbErrorMsg = error.message;
        } else {
          dbSuccess = true;
          if (data && data[0]) {
            savedProject = {
              id: data[0].id,
              title: data[0].title,
              description: data[0].description,
              tech: data[0].tech,
              liveUrl: data[0].live_url,
              githubUrl: data[0].github_url,
              type: data[0].type,
              bgGradient: data[0].bg_gradient,
              coverImage: data[0].cover_image,
            };
          }
        }
      } catch (dbErr) {
        const errorMsg = dbErr instanceof Error ? dbErr.message : String(dbErr);
        console.error("Supabase Project Exception:", dbErr);
        dbErrorMsg = errorMsg || "Connection failed";
      }
    }

    // 2. Local File Update in Dev mode
    if (isDev) {
      const updatedProjects = [...initialProjects];
      
      if (id !== undefined && id !== null) {
        const existingIdx = updatedProjects.findIndex((p) => p.id === Number(id));
        if (existingIdx > -1) {
          updatedProjects[existingIdx] = { 
            id: Number(id), 
            title, 
            description: description || "", 
            tech: tech || [], 
            liveUrl: liveUrl || "", 
            githubUrl: githubUrl || "", 
            type, 
            bgGradient: bgGradient || "from-cyan-500/20 via-blue-500/10 to-transparent", 
            coverImage: coverImage || "" 
          };
        } else {
          updatedProjects.push(savedProject);
        }
      } else {
        // Assign new ID
        const maxId = updatedProjects.reduce((max, p) => Math.max(max, p.id || 0), 0);
        const newId = maxId + 1;
        savedProject.id = newId;
        updatedProjects.push(savedProject);
      }

      const tsContent = `export interface Project {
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

export const initialProjects: Project[] = ${JSON.stringify(updatedProjects, null, 2)};
`;

      const targetPath = path.join(process.cwd(), "src", "data", "projects.ts");
      fs.writeFileSync(targetPath, tsContent, "utf8");

      let devMessage = "Project saved locally to src/data/projects.ts.";
      if (supabase) {
        if (dbSuccess) {
          devMessage += " Also synced to Supabase database!";
        } else {
          devMessage += ` Local file saved, but Supabase sync failed: ${dbErrorMsg}`;
        }
      } else {
        devMessage += " Note: Supabase is not configured yet.";
      }

      return NextResponse.json({
        success: true,
        message: devMessage,
        data: savedProject
      });
    }

    // In Production
    if (!supabase) {
      return NextResponse.json({ 
        success: false, 
        error: "Supabase connection is not configured." 
      }, { status: 400 });
    }

    if (!dbSuccess) {
      return NextResponse.json({ success: false, error: dbErrorMsg || "Failed to save project to database" }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: "Project saved successfully to Supabase!",
      data: savedProject
    });

  } catch (error) {
    console.error("Save Project API Exception:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

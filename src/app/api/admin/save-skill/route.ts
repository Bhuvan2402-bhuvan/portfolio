import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseAdmin as supabase } from "@/lib/supabase";
import fs from "fs";
import path from "path";
import { initialSkills, Skill } from "@/data/skills";

export async function POST(request: Request) {
  try {
    // Verify auth
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;
    if (token !== "authenticated") {
      return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
    }

    const { id, name, level, category } = await request.json();

    if (!name || !level || !category) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const isDev = process.env.NODE_ENV === "development";

    let dbSuccess = false;
    let dbErrorMsg = "";
    let savedSkill: Skill = { id, name, level, category };

    // 1. Try Supabase
    if (supabase) {
      try {
        const payload: {
          id?: number;
          name: string;
          level: "Beginner" | "Intermediate" | "Advanced" | "Experienced";
          category: "Technical Skills" | "Professional Skills" | "Creative Skills";
        } = { name, level, category };
        if (id !== undefined && id !== null) {
          payload.id = Number(id);
        }

        const { data, error } = await supabase
          .from("skills")
          .upsert(payload)
          .select();

        if (error) {
          console.error("Supabase Save Skill Error:", error.message);
          dbErrorMsg = error.message;
        } else {
          dbSuccess = true;
          if (data && data[0]) {
            savedSkill = {
              id: data[0].id,
              name: data[0].name,
              level: data[0].level,
              category: data[0].category,
            };
          }
        }
      } catch (dbErr) {
        const errorMsg = dbErr instanceof Error ? dbErr.message : String(dbErr);
        console.error("Supabase Skill Exception:", dbErr);
        dbErrorMsg = errorMsg || "Connection failed";
      }
    }

    // 2. Local File Update in Dev mode
    if (isDev) {
      const updatedSkills = [...initialSkills];
      
      if (id !== undefined && id !== null) {
        const existingIdx = updatedSkills.findIndex((s) => s.id === id);
        if (existingIdx > -1) {
          updatedSkills[existingIdx] = { id, name, level, category };
        } else {
          updatedSkills.push({ id, name, level, category });
        }
      } else {
        // Assign new ID
        const maxId = updatedSkills.reduce((max, s) => Math.max(max, s.id || 0), 0);
        const newId = maxId + 1;
        savedSkill.id = newId;
        updatedSkills.push(savedSkill);
      }

      const tsContent = `export interface Skill {
  id?: number;
  name: string;
  level: "Beginner" | "Intermediate" | "Advanced" | "Experienced";
  category: "Technical Skills" | "Professional Skills" | "Creative Skills";
}

export const initialSkills: Skill[] = ${JSON.stringify(updatedSkills, null, 2)};
`;

      const targetPath = path.join(process.cwd(), "src", "data", "skills.ts");
      fs.writeFileSync(targetPath, tsContent, "utf8");

      let devMessage = "Skill saved locally to src/data/skills.ts.";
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
        data: savedSkill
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
      return NextResponse.json({ success: false, error: dbErrorMsg || "Failed to save skill to database" }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: "Skill saved successfully to Supabase!",
      data: savedSkill
    });

  } catch (error) {
    console.error("Save Skill API Exception:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

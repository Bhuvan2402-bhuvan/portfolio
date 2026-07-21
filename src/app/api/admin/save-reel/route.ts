import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseAdmin as supabase } from "@/lib/supabase";
import fs from "fs";
import path from "path";
import { initialReels, ReelItem } from "@/data/reels";

export async function POST(request: Request) {
  try {
    // Verify auth
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;
    if (token !== "authenticated") {
      return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
    }

    const { id, title, views, duration, coverUrl, instagramUrl } = await request.json();

    if (!title || !coverUrl) {
      return NextResponse.json({ success: false, error: "Title and cover URL are required" }, { status: 400 });
    }

    const isDev = process.env.NODE_ENV === "development";

    let dbSuccess = false;
    let dbErrorMsg = "";
    let savedReel: ReelItem = { 
      id, 
      title, 
      views: views || "0", 
      duration: duration || "0:15", 
      coverUrl, 
      instagramUrl: instagramUrl || "" 
    };

    // 1. Try Supabase
    if (supabase) {
      try {
        const payload: {
          id?: number;
          title: string;
          views: string;
          duration: string;
          cover_url: string;
          instagram_url: string;
        } = { 
          title, 
          views: views || "0", 
          duration: duration || "0:15", 
          cover_url: coverUrl, 
          instagram_url: instagramUrl || "" 
        };
        if (id !== undefined && id !== null) {
          payload.id = Number(id);
        }

        const { data, error } = await supabase
          .from("reels")
          .upsert(payload)
          .select();

        if (error) {
          console.error("Supabase Save Reel Error:", error.message);
          dbErrorMsg = error.message;
        } else {
          dbSuccess = true;
          if (data && data[0]) {
            savedReel = {
              id: data[0].id,
              title: data[0].title,
              views: data[0].views,
              duration: data[0].duration,
              coverUrl: data[0].cover_url,
              instagramUrl: data[0].instagram_url,
            };
          }
        }
      } catch (dbErr) {
        const errorMsg = dbErr instanceof Error ? dbErr.message : String(dbErr);
        console.error("Supabase Reel Exception:", dbErr);
        dbErrorMsg = errorMsg || "Connection failed";
      }
    }

    // 2. Local File Update in Dev mode
    if (isDev) {
      const updatedReels = [...initialReels];
      
      if (id !== undefined && id !== null) {
        const existingIdx = updatedReels.findIndex((r) => r.id === Number(id));
        if (existingIdx > -1) {
          updatedReels[existingIdx] = { 
            id: Number(id), 
            title, 
            views: views || "0", 
            duration: duration || "0:15", 
            coverUrl, 
            instagramUrl: instagramUrl || "" 
          };
        } else {
          updatedReels.push(savedReel);
        }
      } else {
        // Assign new ID
        const maxId = updatedReels.reduce((max, r) => Math.max(max, r.id || 0), 0);
        const newId = maxId + 1;
        savedReel.id = newId;
        updatedReels.push(savedReel);
      }

      const tsContent = `export interface ReelItem {
  id: number;
  title: string;
  views: string;
  duration: string;
  coverUrl: string;
  instagramUrl?: string;
}

export const initialReels: ReelItem[] = ${JSON.stringify(updatedReels, null, 2)};
`;

      const targetPath = path.join(process.cwd(), "src", "data", "reels.ts");
      fs.writeFileSync(targetPath, tsContent, "utf8");

      let devMessage = "Reel saved locally to src/data/reels.ts.";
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
        data: savedReel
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
      return NextResponse.json({ success: false, error: dbErrorMsg || "Failed to save reel to database" }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: "Reel saved successfully to Supabase!",
      data: savedReel
    });

  } catch (error) {
    console.error("Save Reel API Exception:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

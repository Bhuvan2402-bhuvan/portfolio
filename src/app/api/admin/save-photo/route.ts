import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseAdmin as supabase } from "@/lib/supabase";
import fs from "fs";
import path from "path";
import { initialPhotos, PhotoItem } from "@/data/photos";

export async function POST(request: Request) {
  try {
    // Verify auth
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;
    if (token !== "authenticated") {
      return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
    }

    const { id, url, category, likes, title } = await request.json();

    if (!url || !title) {
      return NextResponse.json({ success: false, error: "URL and title are required" }, { status: 400 });
    }

    const isDev = process.env.NODE_ENV === "development";

    let dbSuccess = false;
    let dbErrorMsg = "";
    let savedPhoto: PhotoItem = { 
      id, 
      url, 
      category: category || "General", 
      likes: likes ? String(likes) : "0", 
      title 
    };

    // 1. Try Supabase
    if (supabase) {
      try {
        const payload: {
          id?: number;
          url: string;
          category: string;
          likes: string;
          title: string;
        } = { 
          url, 
          category: category || "General", 
          likes: likes ? String(likes) : "0", 
          title 
        };
        if (id !== undefined && id !== null) {
          payload.id = Number(id);
        }

        const { data, error } = await supabase
          .from("photos")
          .upsert(payload)
          .select();

        if (error) {
          console.error("Supabase Save Photo Error:", error.message);
          dbErrorMsg = error.message;
        } else {
          dbSuccess = true;
          if (data && data[0]) {
            savedPhoto = {
              id: data[0].id,
              url: data[0].url,
              category: data[0].category,
              likes: data[0].likes,
              title: data[0].title,
            };
          }
        }
      } catch (dbErr) {
        const errorMsg = dbErr instanceof Error ? dbErr.message : String(dbErr);
        console.error("Supabase Photo Exception:", dbErr);
        dbErrorMsg = errorMsg || "Connection failed";
      }
    }

    // 2. Local File Update in Dev mode
    if (isDev) {
      const updatedPhotos = [...initialPhotos];
      
      if (id !== undefined && id !== null) {
        const existingIdx = updatedPhotos.findIndex((p) => p.id === Number(id));
        if (existingIdx > -1) {
          updatedPhotos[existingIdx] = { 
            id: Number(id), 
            url, 
            category: category || "General", 
            likes: likes ? String(likes) : "0", 
            title 
          };
        } else {
          updatedPhotos.push(savedPhoto);
        }
      } else {
        // Assign new ID
        const maxId = updatedPhotos.reduce((max, p) => Math.max(max, p.id || 0), 0);
        const newId = maxId + 1;
        savedPhoto.id = newId;
        updatedPhotos.push(savedPhoto);
      }

      const tsContent = `export interface PhotoItem {
  id: number;
  url: string;
  category: string;
  likes: string;
  title: string;
}

export const initialPhotos: PhotoItem[] = ${JSON.stringify(updatedPhotos, null, 2)};
`;

      const targetPath = path.join(process.cwd(), "src", "data", "photos.ts");
      fs.writeFileSync(targetPath, tsContent, "utf8");

      let devMessage = "Photo saved locally to src/data/photos.ts.";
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
        data: savedPhoto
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
      return NextResponse.json({ success: false, error: dbErrorMsg || "Failed to save photo to database" }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: "Photo saved successfully to Supabase!",
      data: savedPhoto
    });

  } catch (error) {
    console.error("Save Photo API Exception:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

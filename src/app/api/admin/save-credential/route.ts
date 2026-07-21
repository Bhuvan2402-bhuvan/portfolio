import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseAdmin as supabase } from "@/lib/supabase";
import fs from "fs";
import path from "path";
import { initialCredentials, Credential } from "@/data/credentials";

export async function POST(request: Request) {
  try {
    // Verify auth
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;
    if (token !== "authenticated") {
      return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
    }

    const { id, title, issuer, type, date, description, verificationLink, coverImage } = await request.json();

    if (!title || !issuer || !type || !date) {
      return NextResponse.json({ success: false, error: "Title, issuer, type, and date are required" }, { status: 400 });
    }

    const isDev = process.env.NODE_ENV === "development";

    let dbSuccess = false;
    let dbErrorMsg = "";
    let savedCred: Credential = { 
      id, 
      title, 
      issuer, 
      type, 
      date, 
      description: description || "", 
      verificationLink: verificationLink || "", 
      coverImage: coverImage || "" 
    };

    // 1. Try Supabase
    if (supabase) {
      try {
        const payload: {
          id?: number;
          title: string;
          issuer: string;
          type: string;
          date: string;
          description: string;
          verification_link: string;
          cover_image: string;
        } = { 
          title, 
          issuer, 
          type, 
          date, 
          description: description || "", 
          verification_link: verificationLink || "", 
          cover_image: coverImage || "" 
        };
        if (id !== undefined && id !== null) {
          payload.id = Number(id);
        }

        const { data, error } = await supabase
          .from("credentials")
          .upsert(payload)
          .select();

        if (error) {
          console.error("Supabase Save Credential Error:", error.message);
          dbErrorMsg = error.message;
        } else {
          dbSuccess = true;
          if (data && data[0]) {
            savedCred = {
              id: data[0].id,
              title: data[0].title,
              issuer: data[0].issuer,
              type: data[0].type,
              date: data[0].date,
              description: data[0].description,
              verificationLink: data[0].verification_link,
              coverImage: data[0].cover_image,
            };
          }
        }
      } catch (dbErr) {
        const errorMsg = dbErr instanceof Error ? dbErr.message : String(dbErr);
        console.error("Supabase Credential Exception:", dbErr);
        dbErrorMsg = errorMsg || "Connection failed";
      }
    }

    // 2. Local File Update in Dev mode
    if (isDev) {
      const updatedCreds = [...initialCredentials];
      
      if (id !== undefined && id !== null) {
        const existingIdx = updatedCreds.findIndex((c) => c.id === Number(id));
        if (existingIdx > -1) {
          updatedCreds[existingIdx] = { 
            id: Number(id), 
            title, 
            issuer, 
            type, 
            date, 
            description: description || "", 
            verificationLink: verificationLink || "", 
            coverImage: coverImage || "" 
          };
        } else {
          updatedCreds.push(savedCred);
        }
      } else {
        // Assign new ID
        const maxId = updatedCreds.reduce((max, c) => Math.max(max, c.id || 0), 0);
        const newId = maxId + 1;
        savedCred.id = newId;
        updatedCreds.push(savedCred);
      }

      const tsContent = `export interface Credential {
  id: number;
  title: string;
  issuer: string;
  type: "certification" | "internship" | "badge";
  date: string;
  description: string;
  verificationLink?: string;
  coverImage?: string;
}

export const initialCredentials: Credential[] = ${JSON.stringify(updatedCreds, null, 2)};
`;

      const targetPath = path.join(process.cwd(), "src", "data", "credentials.ts");
      fs.writeFileSync(targetPath, tsContent, "utf8");

      let devMessage = "Credential saved locally to src/data/credentials.ts.";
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
        data: savedCred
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
      return NextResponse.json({ success: false, error: dbErrorMsg || "Failed to save credential to database" }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: "Credential saved successfully to Supabase!",
      data: savedCred
    });

  } catch (error) {
    console.error("Save Credential API Exception:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

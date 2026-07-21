import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseAdmin as supabase } from "@/lib/supabase";
import { initialSettings } from "@/data/settings";
import fs from "fs";
import path from "path";

export async function POST(request: Request) {
  try {
    // Verify auth
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;
    if (token !== "authenticated") {
      return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
    }

    const body = await request.json();
    let settingsToSave: { key: string; value: string }[] = [];

    // Parse request body for single setting or bulk settings array
    if (Array.isArray(body)) {
      settingsToSave = body;
    } else {
      if (body.key && body.value !== undefined) {
        settingsToSave = [body];
      }
    }

    if (settingsToSave.length === 0) {
      return NextResponse.json({ success: false, error: "No settings provided to save" }, { status: 400 });
    }

    const isDev = process.env.NODE_ENV === "development";

    // 1. In Development Mode, persist changes to the local settings.ts file
    if (isDev) {
      try {
        const settingsPath = path.join(process.cwd(), "src", "data", "settings.ts");
        const currentSettings = { ...initialSettings };

        for (const item of settingsToSave) {
          if (item.key === "profile_image") currentSettings.profileImage = item.value;
          if (item.key === "bio_journey") currentSettings.bio = item.value;
          if (item.key === "stat_projects") currentSettings.statProjects = Number(item.value);
          if (item.key === "stat_certificates") currentSettings.statCertificates = Number(item.value);
          if (item.key === "stat_events") currentSettings.statEvents = Number(item.value);
          if (item.key === "stat_leadership") currentSettings.statLeadership = Number(item.value);
        }

        const newFileContent = `export interface ProfileSettings {
  profileImage: string;
  bio: string;
  statProjects: number;
  statCertificates: number;
  statEvents: number;
  statLeadership: number;
}

export const initialSettings: ProfileSettings = ${JSON.stringify(currentSettings, null, 2)};
`;
        fs.writeFileSync(settingsPath, newFileContent, "utf8");
      } catch (err) {
        console.error("Failed to write settings locally in dev mode:", err);
      }
    }

    // 2. Save settings to Supabase Database (if configured)
    let dbSuccess = false;
    let dbErrorMsg = "";

    if (supabase) {
      try {
        const { error } = await supabase
          .from("profile_settings")
          .upsert(settingsToSave);

        if (error) {
          console.error("Supabase Save Settings Error:", error.message);
          dbErrorMsg = error.message;
        } else {
          dbSuccess = true;
        }
      } catch (dbErr) {
        const errorMsg = dbErr instanceof Error ? dbErr.message : String(dbErr);
        console.error("Supabase Connection Exception:", dbErr);
        dbErrorMsg = errorMsg || "Connection failed";
      }
    }

    // 3. Process response based on environment & connection status
    if (isDev) {
      let devMessage = "Profile settings successfully saved locally to src/data/settings.ts.";
      if (supabase) {
        if (dbSuccess) {
          devMessage += " Also synced to Supabase database!";
        } else {
          devMessage += ` Local settings saved, but Supabase sync failed: ${dbErrorMsg}`;
        }
      } else {
        devMessage += " Note: Supabase is not configured.";
      }

      return NextResponse.json({
        success: true,
        mode: "development",
        message: devMessage,
      });
    }

    // In Production (Vercel)
    if (!supabase) {
      return NextResponse.json({
        success: false,
        error: "Supabase environment keys are missing or unconfigured.",
      }, { status: 500 });
    }

    if (!dbSuccess) {
      return NextResponse.json({
        success: false,
        error: `Supabase database save failed: ${dbErrorMsg}`,
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      mode: "production",
      message: "Profile settings saved successfully to Supabase database!",
    });

  } catch (error) {
    console.error("Save Settings API Exception:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}


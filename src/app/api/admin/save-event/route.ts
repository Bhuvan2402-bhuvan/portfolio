import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseAdmin as supabase } from "@/lib/supabase";
import fs from "fs";
import path from "path";
import { initialEvents, LeadershipEvent } from "@/data/leadership";

export async function POST(request: Request) {
  try {
    // Verify auth
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;
    if (token !== "authenticated") {
      return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
    }

    const { id, role, organization, period, description, details } = await request.json();

    if (!role || !organization || !period) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const isDev = process.env.NODE_ENV === "development";

    let dbSuccess = false;
    let dbErrorMsg = "";
    let savedEvent: LeadershipEvent = { id, role, organization, period, description: description || "", details: details || [] };

    // 1. Try Supabase
    if (supabase) {
      try {
        const payload: {
          id?: number;
          role: string;
          organization: string;
          period: string;
          description: string;
          details: string[];
        } = {
          role,
          organization,
          period,
          description: description || "",
          details: details || [],
        };
        if (id !== undefined && id !== null) {
          payload.id = Number(id);
        }

        const { data, error } = await supabase
          .from("events")
          .upsert(payload)
          .select();

        if (error) {
          console.error("Supabase Save Event Error:", error.message);
          dbErrorMsg = error.message;
        } else {
          dbSuccess = true;
          if (data && data[0]) {
            savedEvent = {
              id: data[0].id,
              role: data[0].role,
              organization: data[0].organization,
              period: data[0].period,
              description: data[0].description || "",
              details: data[0].details || [],
            };
          }
        }
      } catch (dbErr) {
        const errorMsg = dbErr instanceof Error ? dbErr.message : String(dbErr);
        console.error("Supabase Event Exception:", dbErr);
        dbErrorMsg = errorMsg || "Connection failed";
      }
    }

    // 2. Local File Update in Dev mode
    if (isDev) {
      const updatedEvents = [...initialEvents];

      if (id !== undefined && id !== null) {
        const existingIdx = updatedEvents.findIndex((ev) => ev.id === id);
        if (existingIdx > -1) {
          updatedEvents[existingIdx] = { id, role, organization, period, description, details };
        } else {
          updatedEvents.push({ id, role, organization, period, description, details });
        }
      } else {
        const maxId = updatedEvents.reduce((max, ev) => Math.max(max, ev.id || 0), 0);
        const newId = maxId + 1;
        savedEvent.id = newId;
        updatedEvents.push(savedEvent);
      }

      const tsContent = `export interface LeadershipEvent {
  id?: number;
  role: string;
  organization: string;
  period: string;
  description: string;
  details: string[];
}

export const initialEvents: LeadershipEvent[] = ${JSON.stringify(updatedEvents, null, 2)};
`;

      const targetPath = path.join(process.cwd(), "src", "data", "leadership.ts");
      fs.writeFileSync(targetPath, tsContent, "utf8");

      let devMessage = "Event saved locally to src/data/leadership.ts.";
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
        data: savedEvent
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
      return NextResponse.json({ success: false, error: dbErrorMsg || "Failed to save timeline event to database" }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: "Event timeline saved successfully to Supabase!",
      data: savedEvent
    });

  } catch (error) {
    console.error("Save Event API Exception:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

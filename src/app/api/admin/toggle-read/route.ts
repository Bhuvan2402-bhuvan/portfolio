import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseAdmin as supabase } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;
    if (token !== "authenticated") {
      return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
    }

    const { id, isRead } = await request.json();

    if (id === undefined || isRead === undefined) {
      return NextResponse.json({ success: false, error: "ID and isRead are required" }, { status: 400 });
    }

    if (!supabase) {
      return NextResponse.json({ success: false, error: "Supabase connection is not configured." }, { status: 400 });
    }

    const { error } = await supabase
      .from("contacts")
      .update({ is_read: isRead })
      .eq("id", id);

    if (error) {
      console.error("Supabase toggle-read error:", error.message);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: `Message marked as ${isRead ? 'read' : 'unread'}` });

  } catch (err) {
    console.error("Toggle Read API Exception:", err);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}

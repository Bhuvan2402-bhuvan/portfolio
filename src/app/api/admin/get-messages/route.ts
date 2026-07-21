import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseAdmin as supabase } from "@/lib/supabase";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;
    if (token !== "authenticated") {
      return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
    }

    if (!supabase) {
      return NextResponse.json({ success: false, error: "Supabase connection is not configured." }, { status: 400 });
    }

    // Try fetching messages directly
    const { data, error } = await supabase
      .from("contacts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({
        success: false,
        error: error.message,
        code: error.code,
        tableExists: false,
      }, { status: 500 });
    }

    const messages = (data || []).map((row: { id: number; name: string; email: string; subject?: string; message: string; created_at?: string; is_read?: boolean }) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      subject: row.subject || "",
      message: row.message,
      createdAt: row.created_at || new Date().toISOString(),
      isRead: row.is_read || false,
    }));

    return NextResponse.json({ success: true, messages, tableExists: true });

  } catch (err) {
    console.error("Fetch Messages API Exception:", err);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}

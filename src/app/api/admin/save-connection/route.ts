import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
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

    const { url, anonKey } = await request.json();

    if (!url || !anonKey) {
      return NextResponse.json({ success: false, error: "Supabase URL and Anon Key are required" }, { status: 400 });
    }

    // Validate credentials by attempting a test connection
    try {
      const testClient = createClient(url, anonKey);
      
      // Query posts to see if connection is healthy
      const { error } = await testClient
        .from("posts")
        .select("slug")
        .limit(1);

      if (error) {
        // Code PGRST116 means the table exists but is empty (which is fine).
        // If error message indicates the relation (table) doesn't exist, it means credentials are correct, but schema is missing.
        const isTableMissing = error.message.includes("relation \"posts\" does not exist") || error.code === "PGRST116";
        if (isTableMissing) {
          return await persistCredentials(url, anonKey, {
            warning: "Credentials are valid and connected successfully, but the 'posts' table was not found. Please run the SQL schema script in your Supabase SQL editor to create the tables."
          });
        }
        return NextResponse.json({ 
          success: false, 
          error: `Connection test failed: ${error.message} (Code: ${error.code})` 
        }, { status: 400 });
      }
    } catch (testErr) {
      const errMsg = testErr instanceof Error ? testErr.message : "Invalid URL format";
      return NextResponse.json({ 
        success: false, 
        error: `Connection test failed: ${errMsg}` 
      }, { status: 400 });
    }

    return await persistCredentials(url, anonKey);

  } catch (err) {
    console.error("Save Connection API Exception:", err);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}

async function persistCredentials(url: string, anonKey: string, extra: Record<string, unknown> = {}) {
  const isDev = process.env.NODE_ENV === "development";
  
  if (isDev) {
    try {
      const envPath = path.join(process.cwd(), ".env.local");
      const envContent = `NEXT_PUBLIC_SUPABASE_URL=${url}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${anonKey}
`;
      fs.writeFileSync(envPath, envContent, "utf8");
      
      return NextResponse.json({
        success: true,
        message: "Credentials verified successfully and saved to .env.local! The development server is restarting/reloading environment variables.",
        ...extra
      });
    } catch (fsErr) {
      const fsErrMsg = fsErr instanceof Error ? fsErr.message : String(fsErr);
      return NextResponse.json({
        success: true,
        message: "Credentials verified successfully, but failed to write to .env.local file. Please configure them manually.",
        error: fsErrMsg,
        ...extra
      });
    }
  }

  // Production
  return NextResponse.json({
    success: true,
    message: "Credentials verified successfully! Direct env file write is disabled in production. Please configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your deployment environment variables.",
    ...extra
  });
}

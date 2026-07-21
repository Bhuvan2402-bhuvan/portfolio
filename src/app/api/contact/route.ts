import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, subject, message, confirmEmail } = body;

    // Honeypot spam check - silently return success without saving
    if (confirmEmail) {
      console.warn("⚠️ Spam submission blocked via honeypot field:", { name, email, subject });
      return NextResponse.json({ success: true, message: "Message received successfully!" });
    }

    // Validate required fields
    if (!name || !email || !message) {
      return NextResponse.json(
        { success: false, error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    // Always log the contact submission (visible in serverless/server logs)
    console.log("=== Contact Form Submission ===");
    console.log(`From: ${name} <${email}>`);
    console.log(`Subject: ${subject}`);
    console.log(`Message: ${message}`);
    console.log("================================");

    if (supabase) {
      try {
        const { error } = await supabase
          .from("contacts")
          .insert({
            name,
            email,
            subject: subject || "",
            message,
          });

        if (error) {
          // Log but don't fail - the contacts table may not be set up yet
          console.error("⚠️  Could not save to database:", error.message);
          console.log("Message was received and logged. Set up the contacts table in Supabase to persist messages.");
        } else {
          console.log("✅ Message saved to Supabase contacts table.");
        }
      } catch (dbErr) {
        const errorMsg = dbErr instanceof Error ? dbErr.message : String(dbErr);
        console.error("⚠️  Supabase contact exception:", errorMsg);
      }
    }

    // Always return success — the visitor submitted their message regardless of DB state
    return NextResponse.json({ success: true, message: "Message received successfully!" });
  } catch (error) {
    console.error("Contact API Error:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

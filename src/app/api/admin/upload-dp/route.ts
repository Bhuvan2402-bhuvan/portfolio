import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import fs from "fs";
import path from "path";
import { supabaseAdmin as supabase } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    // 1. Verify Authentication
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;
    if (token !== "authenticated") {
      return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
    }

    // 2. Parse Multipart Form Data
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ success: false, error: "No file uploaded" }, { status: 400 });
    }

    let fileType = file.type || "";
    const fileName = file.name || "";
    const allowedExtensions: Record<string, string> = {
      ".png": "image/png",
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".webp": "image/webp",
      ".gif": "image/gif",
      ".svg": "image/svg+xml",
      ".ico": "image/x-icon",
      ".bmp": "image/bmp",
      ".tiff": "image/tiff",
      ".tif": "image/tiff",
      ".heic": "image/heic",
      ".heif": "image/heif"
    };

    const dotIndex = fileName.lastIndexOf(".");
    const extension = dotIndex !== -1 ? fileName.substring(dotIndex).toLowerCase() : "";

    if (!fileType && extension && allowedExtensions[extension]) {
      fileType = allowedExtensions[extension];
    }

    const isImage = fileType.startsWith("image/") || !!allowedExtensions[extension];
    if (!isImage) {
      return NextResponse.json({ success: false, error: "Only image files are allowed" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    let finalBuffer = buffer;
    let finalFileType = fileType;

    if (extension === ".heic" || extension === ".heif" || fileType === "image/heic" || fileType === "image/heif") {
      try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const convert = require("heic-convert");
        const converted = await convert({
          buffer: buffer,
          format: "JPEG",
          quality: 0.85
        });
        finalBuffer = Buffer.from(converted);
        finalFileType = "image/jpeg";
      } catch (err) {
        console.error("HEIC conversion failed:", err);
        return NextResponse.json({ success: false, error: "Failed to process HEIC image format" }, { status: 400 });
      }
    }

    // Convert file to Base64 data URL to store directly in the database
    const base64Image = `data:${finalFileType || "image/jpeg"};base64,${finalBuffer.toString("base64")}`;

    const isDev = process.env.NODE_ENV === "development";

    // 3. Write locally in Development Mode (so local mock works too)
    if (isDev) {
      const targetPath = path.join(process.cwd(), "public", "profile.webp");
      fs.writeFileSync(targetPath, finalBuffer);
    }

    // 4. Update setting value in database
    // Default to the local file URL with timestamp to bust cache if database is offline
    let imageUrl = `/profile.webp?v=${Date.now()}`;

    if (supabase) {
      imageUrl = base64Image;
      const { error } = await supabase
        .from("profile_settings")
        .upsert({ key: "profile_image", value: imageUrl });
      if (error) {
        console.error("Failed to update profile image in Supabase settings:", error.message);
        imageUrl = `/profile.webp?v=${Date.now()}`;
      }
    }

    return NextResponse.json({
      success: true,
      message: "Profile picture uploaded and updated successfully!",
      url: imageUrl,
    });

  } catch (err) {
    console.error("Upload DP API Exception:", err);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

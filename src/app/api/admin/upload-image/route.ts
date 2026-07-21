import { NextResponse } from "next/server";
import { cookies } from "next/headers";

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

    // Convert file to Base64 data URL
    const base64Image = `data:${finalFileType || "image/jpeg"};base64,${finalBuffer.toString("base64")}`;

    return NextResponse.json({
      success: true,
      message: "Image uploaded and converted successfully!",
      url: base64Image,
    });

  } catch (err) {
    console.error("Upload Image API Exception:", err);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

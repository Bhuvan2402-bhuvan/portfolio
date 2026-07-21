import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import fs from "fs";
import path from "path";
import { initialBlogs, BlogPost } from "@/data/blogs";
import { supabaseAdmin as supabase } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    // Verify auth
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;
    if (token !== "authenticated") {
      return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
    }

    const newPost: BlogPost = await request.json();

    // Validate request data
    if (!newPost.slug || !newPost.title || !newPost.content) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const isDev = process.env.NODE_ENV === "development";

    // 1. Attempt writing to Supabase Database (if configured)
    let dbSuccess = false;
    let dbErrorMsg = "";

    if (supabase) {
      try {
        const { error } = await supabase
          .from("posts")
          .upsert({
            slug: newPost.slug,
            title: newPost.title,
            description: newPost.description,
            category: newPost.category,
            date: newPost.date,
            read_time: newPost.readTime,
            tags: newPost.tags,
            cover_image: newPost.coverImage,
            content: newPost.content,
          });

        if (error) {
          console.error("Supabase Save Error:", error);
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

    // 2. Local file representation preparation (for dev/Git backups)
    const existingIndex = initialBlogs.findIndex((b) => b.slug === newPost.slug);
    const updatedBlogs = [...initialBlogs];

    if (existingIndex > -1) {
      updatedBlogs[existingIndex] = newPost;
    } else {
      updatedBlogs.unshift(newPost);
    }

    const tsFileContent = `export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  category: "AI & Automation" | "Electronics" | "Cybersecurity" | "Digital Marketing" | "Leadership" | "Photography";
  date: string;
  readTime: string;
  tags: string[];
  coverImage: string;
  content: string;
}

export const initialBlogs: BlogPost[] = ${JSON.stringify(updatedBlogs, null, 2)};
`;

    // 3. Process outputs based on Environment
    if (isDev) {
      // Save locally to file
      const targetFilePath = path.join(process.cwd(), "src", "data", "blogs.ts");
      fs.writeFileSync(targetFilePath, tsFileContent, "utf8");

      let devMessage = "Blog post saved locally to src/data/blogs.ts.";
      if (supabase) {
        if (dbSuccess) {
          devMessage += " Also successfully synced to Supabase database!";
        } else {
          devMessage += ` Local file saved, but Supabase sync failed: ${dbErrorMsg}`;
        }
      } else {
        devMessage += " Note: Supabase is not configured yet (no keys in .env.local).";
      }

      return NextResponse.json({
        success: true,
        mode: "development",
        message: devMessage,
      });
    }

    // In Production (Vercel)
    if (supabase) {
      if (dbSuccess) {
        return NextResponse.json({
          success: true,
          mode: "production_db",
          message: "Blog post successfully published and saved to Supabase!",
        });
      } else {
        // Fallback to manual download if Supabase failed
        return NextResponse.json({
          success: true,
          mode: "production",
          message: `Supabase database save failed (${dbErrorMsg}). Please check your tables/policies. Here is your code fallback:`,
          fileContent: tsFileContent,
          singleContent: JSON.stringify(newPost, null, 2),
        });
      }
    }

    // Production environment without Supabase keys
    return NextResponse.json({
      success: true,
      mode: "production",
      message: "Supabase environment keys are missing. Please configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY. Here is your code fallback:",
      fileContent: tsFileContent,
      singleContent: JSON.stringify(newPost, null, 2),
    });

  } catch (error) {
    console.error("Save Post API Error:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

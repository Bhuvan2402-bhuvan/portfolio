import { NextResponse } from "next/server";
import { generateLlmsFullTxt } from "@/lib/llms";

export async function GET() {
  const content = await generateLlmsFullTxt();
  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  });
}

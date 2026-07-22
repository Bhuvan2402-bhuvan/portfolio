import { initialBlogs, BlogPost } from "@/data/blogs";
import { initialProjects } from "@/data/projects";
import { initialSkills } from "@/data/skills";
import { initialSettings } from "@/data/settings";
import { supabase } from "@/lib/supabase";

const baseUrl = "https://bhuvanamohan.dev";

export async function fetchAllBlogs(): Promise<BlogPost[]> {
  const blogsMap = new Map<string, BlogPost>();

  // Load static initial blogs
  for (const b of initialBlogs) {
    if (b.slug !== "sample") {
      blogsMap.set(b.slug, b);
    }
  }

  // Merge dynamic posts from Supabase if configured
  if (supabase) {
    try {
      const { data } = await supabase
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false });

      if (data && data.length > 0) {
        for (const post of data) {
          if (post.slug && post.slug !== "sample") {
            blogsMap.set(post.slug, {
              slug: post.slug,
              title: post.title || post.slug,
              description: post.description || "",
              category: post.category || "AI & Automation",
              date: post.date || (post.created_at ? new Date(post.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Recent"),
              readTime: post.read_time || post.readTime || "5 min read",
              tags: Array.isArray(post.tags) ? post.tags : [],
              coverImage: post.cover_image || post.coverImage || "",
              content: post.content || "",
            });
          }
        }
      }
    } catch (err) {
      console.error("Failed to fetch blogs for LLMs txt:", err);
    }
  }

  return Array.from(blogsMap.values());
}

export async function generateLlmsTxt(): Promise<string> {
  const blogs = await fetchAllBlogs();
  const bio = initialSettings.bio;

  const projectList = initialProjects
    .map((p) => `- [${p.title}](${p.liveUrl || `${baseUrl}/#projects`}): ${p.description} Tech stack: ${p.tech.join(", ")}.`)
    .join("\n");

  const skillTech = initialSkills.filter(s => s.category === "Technical Skills").map(s => s.name).join(", ");
  const skillProf = initialSkills.filter(s => s.category === "Professional Skills").map(s => s.name).join(", ");
  const skillCreative = initialSkills.filter(s => s.category === "Creative Skills").map(s => s.name).join(", ");

  const blogList = blogs
    .map((b) => `- [${b.title}](${baseUrl}/blog/${b.slug}): ${b.description} (${b.category}, ${b.readTime})`)
    .join("\n");

  return `# Bhuvanamohan - Portfolio & Knowledge Base

> ${bio}

This document provides a machine-readable summary of Bhuvanamohan's portfolio, key engineering projects, technical skill sets, leadership experiences, and published articles for Large Language Models (LLMs) and AI agents.

## Core Information & Bio

- **Name**: Yenugula Bhuvanamohan
- **Domain**: ${baseUrl}
- **Role**: ECE Engineering Student, Full-Stack Web Developer, AI & Automation Developer, Digital Creator
- **Bio**: ${bio}

## Key Links & Navigation

- [Portfolio Home](${baseUrl}): Main interactive portfolio featuring project showcases, skill matrices, leadership credentials, and contact form.
- [Technical Blog](${baseUrl}/blog): In-depth technical articles on Web Engineering, AI & Automation, Electronics, Leadership, and Mobile Photography.
- [Full LLM Context File](${baseUrl}/llms-full.txt): Complete un-truncated markdown version containing full article text, detailed bio, project specifications, and raw content for AI retrieval.

## Featured Engineering Projects

${projectList}

## Technical & Professional Skill Matrix

- **Technical Skills**: ${skillTech}
- **Professional & Leadership Skills**: ${skillProf}
- **Creative & Content Skills**: ${skillCreative}

## Published Technical Articles & Blog Posts

${blogList}

## Social & Contact Channels

- **Website**: ${baseUrl}
- **GitHub**: https://github.com/Bhuvan2402-bhuvan
- **Contact Form**: ${baseUrl}/#contact
`;
}

export async function generateLlmsFullTxt(): Promise<string> {
  const baseContent = await generateLlmsTxt();
  const blogs = await fetchAllBlogs();

  const articlesSection = blogs
    .map((b) => `---

### Article: ${b.title}
- **URL**: ${baseUrl}/blog/${b.slug}
- **Category**: ${b.category}
- **Date**: ${b.date}
- **Read Time**: ${b.readTime}
- **Tags**: ${b.tags.join(", ")}

#### Description
${b.description}

#### Content
${b.content}
`)
    .join("\n\n");

  return `${baseContent}

# Complete Blog Articles & Documentation

Below is the full, un-truncated content of all technical articles and blog posts published on Bhuvanamohan's portfolio.

${articlesSection}
`;
}

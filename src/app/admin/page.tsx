import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { initialBlogs } from "@/data/blogs";
import { initialSkills } from "@/data/skills";
import { initialEvents } from "@/data/leadership";
import { initialProjects } from "@/data/projects";
import { initialCredentials } from "@/data/credentials";
import { initialPhotos } from "@/data/photos";
import { initialReels } from "@/data/reels";
import { ContactMessage } from "@/data/contacts";
import { supabaseAdmin as supabase } from "@/lib/supabase";
import { initialSettings } from "@/data/settings";
import AdminPanelClient from "./AdminPanelClient";

export const metadata = {
  title: "Admin Dashboard | Bhuvana Mohan Chowdary",
  description: "Manage portfolio contents",
};

export default async function AdminPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;

  // Protect route
  if (token !== "authenticated") {
    redirect("/admin/login");
  }

  let blogs = [...initialBlogs];
  let skills = [...initialSkills];
  let events = [...initialEvents];
  let projects = [...initialProjects];
  let credentials = [...initialCredentials];
  let photos = [...initialPhotos];
  let reels = [...initialReels];
  let messages: ContactMessage[] = [];
  let profileImage = initialSettings.profileImage;

  // Bio & Counter settings fallbacks
  let bio = initialSettings.bio;
  let statProjects = initialSettings.statProjects;
  let statCertificates = initialSettings.statCertificates;
  let statEvents = initialSettings.statEvents;
  let statLeadership = initialSettings.statLeadership;

  if (supabase) {
    try {
      // 1. Fetch Blogs
      try {
        const { data: dbBlogs } = await supabase
          .from("posts")
          .select("*")
          .order("created_at", { ascending: false });
          
        if (dbBlogs && dbBlogs.length > 0) {
          blogs = dbBlogs.map((row: { slug: string; title: string; description?: string; category: "AI & Automation" | "Electronics" | "Cybersecurity" | "Digital Marketing" | "Leadership" | "Photography"; date?: string; read_time?: string; tags?: string[]; cover_image?: string; content?: string }) => ({
            slug: row.slug,
            title: row.title,
            description: row.description || "",
            category: row.category,
            date: row.date || "",
            readTime: row.read_time || "",
            tags: row.tags || [],
            coverImage: row.cover_image || "",
            content: row.content || "",
          }));
        }
      } catch (err) {
        console.error("Admin: Error loading blogs:", err);
      }

      // 2. Fetch Skills
      try {
        const { data: dbSkills } = await supabase
          .from("skills")
          .select("*")
          .order("id", { ascending: true });
          
        if (dbSkills && dbSkills.length > 0) {
          skills = dbSkills.map((row: { id: number; name: string; level: "Beginner" | "Intermediate" | "Advanced" | "Experienced"; category: "Technical Skills" | "Professional Skills" | "Creative Skills" }) => ({
            id: row.id,
            name: row.name,
            level: row.level,
            category: row.category,
          }));
        }
      } catch (err) {
        console.error("Admin: Error loading skills:", err);
      }

      // 3. Fetch Events
      try {
        const { data: dbEvents } = await supabase
          .from("events")
          .select("*")
          .order("id", { ascending: true });
          
        if (dbEvents && dbEvents.length > 0) {
          events = dbEvents.map((row: { id: number; role: string; organization: string; period: string; description?: string; details?: string[] }) => ({
            id: row.id,
            role: row.role,
            organization: row.organization,
            period: row.period,
            description: row.description || "",
            details: row.details || [],
          }));
        }
      } catch (err) {
        console.error("Admin: Error loading events:", err);
      }

      // 4. Fetch Projects
      try {
        const { data: dbProjects } = await supabase
          .from("projects")
          .select("*")
          .order("id", { ascending: true });
          
        if (dbProjects && dbProjects.length > 0) {
          projects = dbProjects.map((row: { id: number; title: string; description?: string; tech?: string[]; live_url?: string; github_url?: string; type: "software" | "hardware" | "ai"; bg_gradient?: string; cover_image?: string }) => ({
            id: row.id,
            title: row.title,
            description: row.description || "",
            tech: row.tech || [],
            liveUrl: row.live_url || "",
            githubUrl: row.github_url || "",
            type: row.type,
            bgGradient: row.bg_gradient || "from-cyan-500/20 via-blue-500/10 to-transparent",
            coverImage: row.cover_image || "",
          }));
        }
      } catch (err) {
        console.error("Admin: Error loading projects:", err);
      }

      // 5. Fetch Credentials
      try {
        const { data: dbCreds } = await supabase
          .from("credentials")
          .select("*")
          .order("id", { ascending: true });
          
        if (dbCreds && dbCreds.length > 0) {
          credentials = dbCreds.map((row: { id: number; title: string; issuer: string; type: "certification" | "internship" | "badge"; date: string; description?: string; verification_link?: string; cover_image?: string }) => ({
            id: row.id,
            title: row.title,
            issuer: row.issuer,
            type: row.type,
            date: row.date,
            description: row.description || "",
            verificationLink: row.verification_link || "",
            coverImage: row.cover_image || "",
          }));
        }
      } catch (err) {
        console.error("Admin: Error loading credentials:", err);
      }

      // 6. Fetch Photos
      try {
        const { data: dbPhotos } = await supabase
          .from("photos")
          .select("*")
          .order("id", { ascending: true });
          
        if (dbPhotos && dbPhotos.length > 0) {
          photos = dbPhotos.map((row: { id: number; url: string; category?: string; likes?: string; title: string }) => ({
            id: row.id,
            url: row.url,
            category: row.category || "General",
            likes: row.likes || "0",
            title: row.title,
          }));
        }
      } catch (err) {
        console.error("Admin: Error loading photos:", err);
      }

      // 7. Fetch Reels
      try {
        const { data: dbReels } = await supabase
          .from("reels")
          .select("*")
          .order("id", { ascending: true });
          
        if (dbReels && dbReels.length > 0) {
          reels = dbReels.map((row: { id: number; title: string; views?: string; duration?: string; cover_url: string; instagram_url?: string }) => ({
            id: row.id,
            title: row.title,
            views: row.views || "0",
            duration: row.duration || "0:15",
            coverUrl: row.cover_url,
            instagramUrl: row.instagram_url || "",
          }));
        }
      } catch (err) {
        console.error("Admin: Error loading reels:", err);
      }

      // 8. Fetch Profile DP & bio/stats Settings
      try {
        const { data: dbSettingsList } = await supabase
          .from("profile_settings")
          .select("*");
          
        if (dbSettingsList && dbSettingsList.length > 0) {
          const imgSetting = dbSettingsList.find((s) => s.key === "profile_image");
          if (imgSetting) profileImage = imgSetting.value;

          const bioSetting = dbSettingsList.find((s) => s.key === "bio_journey");
          if (bioSetting) bio = bioSetting.value;

          const projSetting = dbSettingsList.find((s) => s.key === "stat_projects");
          if (projSetting) statProjects = Number(projSetting.value);

          const certSetting = dbSettingsList.find((s) => s.key === "stat_certificates");
          if (certSetting) statCertificates = Number(certSetting.value);

          const evSetting = dbSettingsList.find((s) => s.key === "stat_events");
          if (evSetting) statEvents = Number(evSetting.value);

          const leadSetting = dbSettingsList.find((s) => s.key === "stat_leadership");
          if (leadSetting) statLeadership = Number(leadSetting.value);
        }
      } catch (err) {
        console.error("Admin: Error loading profile settings:", err);
      }

      // 9. Fetch Contacts/Messages
      try {
        const { data: dbContacts } = await supabase
          .from("contacts")
          .select("*")
          .order("created_at", { ascending: false });
          
        if (dbContacts && dbContacts.length > 0) {
          messages = dbContacts.map((row: { id: number; name: string; email: string; subject?: string; message: string; created_at?: string; is_read?: boolean }) => ({
            id: row.id,
            name: row.name,
            email: row.email,
            subject: row.subject || "",
            message: row.message,
            createdAt: row.created_at || new Date().toISOString(),
            isRead: row.is_read || false,
          }));
        }
      } catch (err) {
        console.error("Admin: Error loading contacts:", err);
      }
    } catch (err) {
      console.error("Error loading server-side admin data:", err);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 pt-24 pb-16 relative">
      <AdminPanelClient 
        initialBlogs={blogs} 
        initialSkills={skills} 
        initialEvents={events} 
        initialProjects={projects}
        initialCredentials={credentials}
        initialPhotos={photos}
        initialReels={reels}
        initialMessages={messages}
        initialProfileImage={profileImage} 
        initialBio={bio}
        initialStatProjects={statProjects}
        initialStatCertificates={statCertificates}
        initialStatEvents={statEvents}
        initialStatLeadership={statLeadership}
        isDbConnected={!!supabase}
      />
    </div>
  );
}

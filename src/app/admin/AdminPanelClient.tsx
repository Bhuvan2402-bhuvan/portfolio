"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { 
  LogOut, Plus, Edit2, Eye, Layout, FileText, CheckCircle2, 
  AlertCircle, Copy, Check, Terminal, Trash2, Cpu,
  Award, Calendar, Settings, HelpCircle,
  Image as ImageIcon, Play, Upload, Briefcase, Mail, ArrowRight
} from "lucide-react";
import { BlogPost } from "@/data/blogs";
import { Skill } from "@/data/skills";
import { LeadershipEvent } from "@/data/leadership";
import { Project } from "@/data/projects";
import { Credential } from "@/data/credentials";
import { PhotoItem } from "@/data/photos";
import { ReelItem } from "@/data/reels";
import { ContactMessage } from "@/data/contacts";
import MarkdownRenderer from "@/components/MarkdownRenderer";

interface AdminPanelClientProps {
  initialBlogs: BlogPost[];
  initialSkills: Skill[];
  initialEvents: LeadershipEvent[];
  initialProjects: Project[];
  initialCredentials: Credential[];
  initialPhotos: PhotoItem[];
  initialReels: ReelItem[];
  initialMessages: ContactMessage[];
  initialProfileImage: string;
  initialBio: string;
  initialStatProjects: number;
  initialStatCertificates: number;
  initialStatEvents: number;
  initialStatLeadership: number;
  isDbConnected: boolean;
}

type TabType = "blogs" | "skills" | "events" | "projects" | "credentials" | "gallery" | "messages" | "settings";

export default function AdminPanelClient({ 
  initialBlogs, 
  initialSkills, 
  initialEvents, 
  initialProjects,
  initialCredentials,
  initialPhotos,
  initialReels,
  initialMessages,
  initialProfileImage,
  initialBio,
  initialStatProjects,
  initialStatCertificates,
  initialStatEvents,
  initialStatLeadership,
  isDbConnected
}: AdminPanelClientProps) {
  
  const [activeTab, setActiveTab] = useState<TabType>("blogs");
  const router = useRouter();

  // Supabase Connection Settings State
  const [supabaseUrl, setSupabaseUrl] = useState(process.env.NEXT_PUBLIC_SUPABASE_URL || "");
  const [supabaseAnonKey, setSupabaseAnonKey] = useState(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "");
  const [dbStatus, setDbStatus] = useState<"connected" | "disconnected">(isDbConnected ? "connected" : "disconnected");
  const [isTestingConnection, setIsTestingConnection] = useState(false);

  // Unified status messages
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fallback Copy Modal for Production
  const [productionModal, setProductionModal] = useState<{
    show: boolean;
    fileContent: string;
    filename: string;
  } | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  // -----------------------------------------------------------------
  // 1. BLOGS TAB STATE & HANDLERS
  // -----------------------------------------------------------------
  const [blogsList, setBlogsList] = useState<BlogPost[]>(initialBlogs);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  
  const [blogTitle, setBlogTitle] = useState("");
  const [blogSlug, setBlogSlug] = useState("");
  const [blogDescription, setBlogDescription] = useState("");
  const [blogCategory, setBlogCategory] = useState<BlogPost["category"]>("AI & Automation");
  const [blogCoverImage, setBlogCoverImage] = useState("");
  const [blogReadTime, setBlogReadTime] = useState("");
  const [blogTagsInput, setBlogTagsInput] = useState("");
  const [blogContent, setBlogContent] = useState("");

  const handleBlogTitleChange = (val: string) => {
    setBlogTitle(val);
    if (!selectedPost) {
      const derivedSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim();
      setBlogSlug(derivedSlug);
    }
  };

  const handleSelectPost = (post: BlogPost | null) => {
    setSelectedPost(post);
    if (post) {
      setBlogTitle(post.title);
      setBlogSlug(post.slug);
      setBlogDescription(post.description);
      setBlogCategory(post.category);
      setBlogCoverImage(post.coverImage);
      setBlogReadTime(post.readTime);
      setBlogTagsInput(post.tags.join(", "));
      setBlogContent(post.content);
    } else {
      setBlogTitle("");
      setBlogSlug("");
      setBlogDescription("");
      setBlogCategory("AI & Automation");
      setBlogCoverImage("https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80");
      setBlogReadTime("5 min read");
      setBlogTagsInput("AI, Automation");
      setBlogContent("## Write markdown here...");
    }
    setStatusMessage(null);
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogTitle || !blogSlug || !blogContent) {
      setStatusMessage({ text: "Title, slug, and content are required fields.", type: "error" });
      return;
    }

    setIsSaving(true);
    setStatusMessage(null);

    const tags = blogTagsInput
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const payload: BlogPost = {
      slug: blogSlug,
      title: blogTitle,
      description: blogDescription,
      category: blogCategory,
      date: new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
      readTime: blogReadTime || "5 min read",
      tags,
      coverImage: blogCoverImage || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
      content: blogContent,
    };

    try {
      const response = await fetch("/api/admin/save-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        if (data.mode === "production") {
          setProductionModal({
            show: true,
            fileContent: data.fileContent,
            filename: `${blogSlug}.mdx`,
          });
          setStatusMessage({ text: "Draft generated! Database connection required.", type: "success" });
        } else {
          setStatusMessage({ text: data.message || "Post saved successfully!", type: "success" });
          const updatedIndex = blogsList.findIndex((b) => b.slug === blogSlug);
          if (updatedIndex > -1) {
            const updated = [...blogsList];
            updated[updatedIndex] = payload;
            setBlogsList(updated);
          } else {
            setBlogsList([payload, ...blogsList]);
          }
        }
      } else {
        setStatusMessage({ text: data.error || "Failed to save post", type: "error" });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ text: "An error occurred.", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteBlog = async () => {
    if (!selectedPost) return;
    if (!confirm(`Are you sure you want to delete "${selectedPost.title}"?`)) return;

    setIsDeleting(true);
    setStatusMessage(null);

    try {
      const response = await fetch("/api/admin/delete-item", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "post", id: selectedPost.slug }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatusMessage({ text: data.message || "Post deleted successfully!", type: "success" });
        setBlogsList(blogsList.filter((b) => b.slug !== selectedPost.slug));
        handleSelectPost(null);
      } else {
        setStatusMessage({ text: data.error || "Failed to delete post from Supabase.", type: "error" });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ text: "An error occurred.", type: "error" });
    } finally {
      setIsDeleting(false);
    }
  };

  // -----------------------------------------------------------------
  // 2. SKILLS TAB STATE & HANDLERS
  // -----------------------------------------------------------------
  const [skillsList, setSkillsList] = useState<Skill[]>(initialSkills);
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  
  const [skillName, setSkillName] = useState("");
  const [skillLevel, setSkillLevel] = useState<Skill["level"]>("Intermediate");
  const [skillCategory, setSkillCategory] = useState<Skill["category"]>("Technical Skills");

  const handleSelectSkill = (skill: Skill | null) => {
    setSelectedSkill(skill);
    if (skill) {
      setSkillName(skill.name);
      setSkillLevel(skill.level);
      setSkillCategory(skill.category);
    } else {
      setSkillName("");
      setSkillLevel("Intermediate");
      setSkillCategory("Technical Skills");
    }
    setStatusMessage(null);
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillName) {
      setStatusMessage({ text: "Skill name is required.", type: "error" });
      return;
    }

    setIsSaving(true);
    setStatusMessage(null);

    const payload = {
      id: selectedSkill?.id,
      name: skillName,
      level: skillLevel,
      category: skillCategory,
    };

    try {
      const response = await fetch("/api/admin/save-skill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatusMessage({ text: data.message || "Skill saved successfully!", type: "success" });
        const savedSkill = data.data;

        if (selectedSkill && selectedSkill.id !== undefined) {
          setSkillsList(skillsList.map((s) => (s.id === selectedSkill.id ? savedSkill : s)));
        } else {
          setSkillsList([...skillsList, savedSkill]);
        }
        handleSelectSkill(null);
      } else {
        setStatusMessage({ text: data.error || "Failed to save skill", type: "error" });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ text: "An error occurred.", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteSkill = async () => {
    if (!selectedSkill || selectedSkill.id === undefined) return;
    if (!confirm(`Are you sure you want to delete skill "${selectedSkill.name}"?`)) return;

    setIsDeleting(true);
    setStatusMessage(null);

    try {
      const response = await fetch("/api/admin/delete-item", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "skill", id: selectedSkill.id }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatusMessage({ text: data.message || "Skill deleted!", type: "success" });
        setSkillsList(skillsList.filter((s) => s.id !== selectedSkill.id));
        handleSelectSkill(null);
      } else {
        setStatusMessage({ text: data.error || "Failed to delete skill", type: "error" });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ text: "An error occurred.", type: "error" });
    } finally {
      setIsDeleting(false);
    }
  };

  // -----------------------------------------------------------------
  // 3. EVENTS TAB STATE & HANDLERS
  // -----------------------------------------------------------------
  const [eventsList, setEventsList] = useState<LeadershipEvent[]>(initialEvents);
  const [selectedEvent, setSelectedEvent] = useState<LeadershipEvent | null>(null);

  const [eventRole, setEventRole] = useState("");
  const [eventOrganization, setEventOrganization] = useState("");
  const [eventPeriod, setEventPeriod] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [eventBullets, setEventBullets] = useState("");

  const handleSelectEvent = (ev: LeadershipEvent | null) => {
    setSelectedEvent(ev);
    if (ev) {
      setEventRole(ev.role);
      setEventOrganization(ev.organization);
      setEventPeriod(ev.period);
      setEventDescription(ev.description || "");
      setEventBullets(ev.details.join("\n"));
    } else {
      setEventRole("");
      setEventOrganization("");
      setEventPeriod("");
      setEventDescription("");
      setEventBullets("");
    }
    setStatusMessage(null);
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventRole || !eventOrganization || !eventPeriod) {
      setStatusMessage({ text: "Role, Organization, and Period are required.", type: "error" });
      return;
    }

    setIsSaving(true);
    setStatusMessage(null);

    const details = eventBullets
      .split("\n")
      .map((b) => b.trim())
      .filter((b) => b.length > 0);

    const payload = {
      id: selectedEvent?.id,
      role: eventRole,
      organization: eventOrganization,
      period: eventPeriod,
      description: eventDescription,
      details,
    };

    try {
      const response = await fetch("/api/admin/save-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatusMessage({ text: data.message || "Timeline event saved!", type: "success" });
        const savedEvent = data.data;

        if (selectedEvent && selectedEvent.id !== undefined) {
          setEventsList(eventsList.map((ev) => (ev.id === selectedEvent.id ? savedEvent : ev)));
        } else {
          setEventsList([...eventsList, savedEvent]);
        }
        handleSelectEvent(null);
      } else {
        setStatusMessage({ text: data.error || "Failed to save timeline event", type: "error" });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ text: "An error occurred.", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteEvent = async () => {
    if (!selectedEvent || selectedEvent.id === undefined) return;
    if (!confirm(`Are you sure you want to delete this event?`)) return;

    setIsDeleting(true);
    setStatusMessage(null);

    try {
      const response = await fetch("/api/admin/delete-item", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "event", id: selectedEvent.id }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatusMessage({ text: data.message || "Event deleted!", type: "success" });
        setEventsList(eventsList.filter((ev) => ev.id !== selectedEvent.id));
        handleSelectEvent(null);
      } else {
        setStatusMessage({ text: data.error || "Failed to delete event", type: "error" });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ text: "An error occurred.", type: "error" });
    } finally {
      setIsDeleting(false);
    }
  };

  // -----------------------------------------------------------------
  // 4. PROJECTS TAB STATE & HANDLERS
  // -----------------------------------------------------------------
  const [projectsList, setProjectsList] = useState<Project[]>(initialProjects);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const [projectTitle, setProjectTitle] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [projectTechInput, setProjectTechInput] = useState("");
  const [projectLiveUrl, setProjectLiveUrl] = useState("");
  const [projectGithubUrl, setProjectGithubUrl] = useState("");
  const [projectType, setProjectType] = useState<Project["type"]>("software");
  const [projectBgGradient, setProjectBgGradient] = useState("from-cyan-500/20 via-blue-500/10 to-transparent");
  const [projectCoverImage, setProjectCoverImage] = useState("");

  const handleSelectProject = (proj: Project | null) => {
    setSelectedProject(proj);
    if (proj) {
      setProjectTitle(proj.title);
      setProjectDescription(proj.description);
      setProjectTechInput(proj.tech.join(", "));
      setProjectLiveUrl(proj.liveUrl || "");
      setProjectGithubUrl(proj.githubUrl || "");
      setProjectType(proj.type);
      setProjectBgGradient(proj.bgGradient);
      setProjectCoverImage(proj.coverImage || "");
    } else {
      setProjectTitle("");
      setProjectDescription("");
      setProjectTechInput("");
      setProjectLiveUrl("");
      setProjectGithubUrl("");
      setProjectType("software");
      setProjectBgGradient("from-cyan-500/20 via-blue-500/10 to-transparent");
      setProjectCoverImage("");
    }
    setStatusMessage(null);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectTitle) {
      setStatusMessage({ text: "Project title is required.", type: "error" });
      return;
    }

    setIsSaving(true);
    setStatusMessage(null);

    const tech = projectTechInput
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const payload = {
      id: selectedProject?.id,
      title: projectTitle,
      description: projectDescription,
      tech,
      liveUrl: projectLiveUrl,
      githubUrl: projectGithubUrl,
      type: projectType,
      bgGradient: projectBgGradient,
      coverImage: projectCoverImage,
    };

    try {
      const response = await fetch("/api/admin/save-project", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatusMessage({ text: data.message || "Project saved successfully!", type: "success" });
        const savedProj = data.data;

        if (selectedProject && selectedProject.id !== undefined) {
          setProjectsList(projectsList.map((p) => (p.id === selectedProject.id ? savedProj : p)));
        } else {
          setProjectsList([...projectsList, savedProj]);
        }
        handleSelectProject(null);
      } else {
        setStatusMessage({ text: data.error || "Failed to save project", type: "error" });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ text: "An error occurred.", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!selectedProject || selectedProject.id === undefined) return;
    if (!confirm(`Are you sure you want to delete project "${selectedProject.title}"?`)) return;

    setIsDeleting(true);
    setStatusMessage(null);

    try {
      const response = await fetch("/api/admin/delete-item", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "project", id: selectedProject.id }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatusMessage({ text: data.message || "Project deleted successfully!", type: "success" });
        setProjectsList(projectsList.filter((p) => p.id !== selectedProject.id));
        handleSelectProject(null);
      } else {
        setStatusMessage({ text: data.error || "Failed to delete project", type: "error" });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ text: "An error occurred.", type: "error" });
    } finally {
      setIsDeleting(false);
    }
  };

  // -----------------------------------------------------------------
  // 5. CREDENTIALS TAB STATE & HANDLERS
  // -----------------------------------------------------------------
  const [credentialsList, setCredentialsList] = useState<Credential[]>(initialCredentials);
  const [selectedCredential, setSelectedCredential] = useState<Credential | null>(null);

  const [credTitle, setCredTitle] = useState("");
  const [credIssuer, setCredIssuer] = useState("");
  const [credType, setCredType] = useState<Credential["type"]>("certification");
  const [credDate, setCredDate] = useState("");
  const [credDescription, setCredDescription] = useState("");
  const [credVerificationLink, setCredVerificationLink] = useState("");
  const [credCoverImage, setCredCoverImage] = useState("");

  const handleSelectCredential = (c: Credential | null) => {
    setSelectedCredential(c);
    if (c) {
      setCredTitle(c.title);
      setCredIssuer(c.issuer);
      setCredType(c.type);
      setCredDate(c.date);
      setCredDescription(c.description || "");
      setCredVerificationLink(c.verificationLink || "");
      setCredCoverImage(c.coverImage || "");
    } else {
      setCredTitle("");
      setCredIssuer("");
      setCredType("certification");
      setCredDate("");
      setCredDescription("");
      setCredVerificationLink("");
      setCredCoverImage("");
    }
    setStatusMessage(null);
  };

  const handleSaveCredential = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!credTitle || !credIssuer || !credDate) {
      setStatusMessage({ text: "Title, issuer, and date are required.", type: "error" });
      return;
    }

    setIsSaving(true);
    setStatusMessage(null);

    const payload = {
      id: selectedCredential?.id,
      title: credTitle,
      issuer: credIssuer,
      type: credType,
      date: credDate,
      description: credDescription,
      verificationLink: credVerificationLink,
      coverImage: credCoverImage,
    };

    try {
      const response = await fetch("/api/admin/save-credential", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatusMessage({ text: data.message || "Credential saved successfully!", type: "success" });
        const savedCred = data.data;

        if (selectedCredential && selectedCredential.id !== undefined) {
          setCredentialsList(credentialsList.map((c) => (c.id === selectedCredential.id ? savedCred : c)));
        } else {
          setCredentialsList([...credentialsList, savedCred]);
        }
        handleSelectCredential(null);
      } else {
        setStatusMessage({ text: data.error || "Failed to save credential", type: "error" });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ text: "An error occurred.", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCredential = async () => {
    if (!selectedCredential || selectedCredential.id === undefined) return;
    if (!confirm(`Are you sure you want to delete credential "${selectedCredential.title}"?`)) return;

    setIsDeleting(true);
    setStatusMessage(null);

    try {
      const response = await fetch("/api/admin/delete-item", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "credential", id: selectedCredential.id }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatusMessage({ text: data.message || "Credential deleted successfully!", type: "success" });
        setCredentialsList(credentialsList.filter((c) => c.id !== selectedCredential.id));
        handleSelectCredential(null);
      } else {
        setStatusMessage({ text: data.error || "Failed to delete credential", type: "error" });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ text: "An error occurred.", type: "error" });
    } finally {
      setIsDeleting(false);
    }
  };

  // -----------------------------------------------------------------
  // 6. PHOTOGRAPHY GALLERY & REELS TAB STATE & HANDLERS
  // -----------------------------------------------------------------
  const [photosList, setPhotosList] = useState<PhotoItem[]>(initialPhotos);
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoItem | null>(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoCategory, setPhotoCategory] = useState("");
  const [photoLikes, setPhotoLikes] = useState("0");
  const [photoTitle, setPhotoTitle] = useState("");

  const [reelsList, setReelsList] = useState<ReelItem[]>(initialReels);
  const [selectedReel, setSelectedReel] = useState<ReelItem | null>(null);
  const [reelTitle, setReelTitle] = useState("");
  const [reelViews, setReelViews] = useState("");
  const [reelDuration, setReelDuration] = useState("");
  const [reelCoverUrl, setReelCoverUrl] = useState("");
  const [reelInstagramUrl, setReelInstagramUrl] = useState("");

  const handleSelectPhoto = (photo: PhotoItem | null) => {
    setSelectedPhoto(photo);
    if (photo) {
      setPhotoUrl(photo.url);
      setPhotoCategory(photo.category);
      setPhotoLikes(photo.likes);
      setPhotoTitle(photo.title);
    } else {
      setPhotoUrl("");
      setPhotoCategory("");
      setPhotoLikes("0");
      setPhotoTitle("");
    }
    setStatusMessage(null);
  };

  const handleSelectReel = (reel: ReelItem | null) => {
    setSelectedReel(reel);
    if (reel) {
      setReelTitle(reel.title);
      setReelViews(reel.views);
      setReelDuration(reel.duration);
      setReelCoverUrl(reel.coverUrl);
      setReelInstagramUrl(reel.instagramUrl || "");
    } else {
      setReelTitle("");
      setReelViews("");
      setReelDuration("");
      setReelCoverUrl("");
      setReelInstagramUrl("");
    }
    setStatusMessage(null);
  };

  const handleSavePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoUrl || !photoTitle) {
      setStatusMessage({ text: "Photo URL and title are required.", type: "error" });
      return;
    }

    setIsSaving(true);
    setStatusMessage(null);

    const payload = {
      id: selectedPhoto?.id,
      url: photoUrl,
      category: photoCategory,
      likes: photoLikes,
      title: photoTitle,
    };

    try {
      const response = await fetch("/api/admin/save-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatusMessage({ text: data.message || "Photo saved successfully!", type: "success" });
        const savedPhoto = data.data;

        if (selectedPhoto && selectedPhoto.id !== undefined) {
          setPhotosList(photosList.map((p) => (p.id === selectedPhoto.id ? savedPhoto : p)));
        } else {
          setPhotosList([...photosList, savedPhoto]);
        }
        handleSelectPhoto(null);
      } else {
        setStatusMessage({ text: data.error || "Failed to save photo", type: "error" });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ text: "An error occurred.", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeletePhoto = async () => {
    if (!selectedPhoto || selectedPhoto.id === undefined) return;
    if (!confirm(`Are you sure you want to delete photo "${selectedPhoto.title}"?`)) return;

    setIsDeleting(true);
    setStatusMessage(null);

    try {
      const response = await fetch("/api/admin/delete-item", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "photo", id: selectedPhoto.id }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatusMessage({ text: data.message || "Photo deleted successfully!", type: "success" });
        setPhotosList(photosList.filter((p) => p.id !== selectedPhoto.id));
        handleSelectPhoto(null);
      } else {
        setStatusMessage({ text: data.error || "Failed to delete photo", type: "error" });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ text: "An error occurred.", type: "error" });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSaveReel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reelTitle || !reelCoverUrl) {
      setStatusMessage({ text: "Reel title and cover URL are required.", type: "error" });
      return;
    }

    setIsSaving(true);
    setStatusMessage(null);

    const payload = {
      id: selectedReel?.id,
      title: reelTitle,
      views: reelViews,
      duration: reelDuration,
      coverUrl: reelCoverUrl,
      instagramUrl: reelInstagramUrl,
    };

    try {
      const response = await fetch("/api/admin/save-reel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatusMessage({ text: data.message || "Reel saved successfully!", type: "success" });
        const savedReel = data.data;

        if (selectedReel && selectedReel.id !== undefined) {
          setReelsList(reelsList.map((r) => (r.id === selectedReel.id ? savedReel : r)));
        } else {
          setReelsList([...reelsList, savedReel]);
        }
        handleSelectReel(null);
      } else {
        setStatusMessage({ text: data.error || "Failed to save reel", type: "error" });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ text: "An error occurred.", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteReel = async () => {
    if (!selectedReel || selectedReel.id === undefined) return;
    if (!confirm(`Are you sure you want to delete reel "${selectedReel.title}"?`)) return;

    setIsDeleting(true);
    setStatusMessage(null);

    try {
      const response = await fetch("/api/admin/delete-item", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "reel", id: selectedReel.id }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatusMessage({ text: data.message || "Reel deleted successfully!", type: "success" });
        setReelsList(reelsList.filter((r) => r.id !== selectedReel.id));
        handleSelectReel(null);
      } else {
        setStatusMessage({ text: data.error || "Failed to delete reel", type: "error" });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ text: "An error occurred.", type: "error" });
    } finally {
      setIsDeleting(false);
    }
  };

  // -----------------------------------------------------------------
  // 9. MESSAGES TAB STATE & HANDLERS
  // -----------------------------------------------------------------
  const [messagesList, setMessagesList] = useState<ContactMessage[]>(initialMessages || []);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const [messagesTableExists, setMessagesTableExists] = useState<boolean | null>(null);
  const [isCreatingTable, setIsCreatingTable] = useState(false);
  const [createTableStatus, setCreateTableStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const unreadCount = messagesList.filter(m => !m.isRead).length;

  const fetchMessages = useCallback(async () => {
    setIsLoadingMessages(true);
    setMessagesError(null);
    try {
      const response = await fetch("/api/admin/get-messages", { method: "POST" });
      const data = await response.json();
      if (response.ok && data.success) {
        setMessagesList(data.messages || []);
        setMessagesTableExists(true);
      } else {
        setMessagesError(data.error || "Failed to fetch messages.");
        setMessagesTableExists(data.tableExists === false ? false : null);
      }
    } catch (err) {
      console.error("fetchMessages error:", err);
      setMessagesError("Network error fetching messages.");
    } finally {
      setIsLoadingMessages(false);
    }
  }, []);

  const handleCreateContactsTable = async () => {
    setIsCreatingTable(true);
    setCreateTableStatus(null);
    try {
      const response = await fetch("/api/admin/create-contacts-table", { method: "POST" });
      const data = await response.json();
      if (data.success && data.autoCreated) {
        setCreateTableStatus({ type: "success", text: "Table created successfully! Refreshing..." });
        setTimeout(() => fetchMessages(), 1200);
      } else if (data.requiresManualSetup) {
        setCreateTableStatus({
          type: "error",
          text: data.message || "Manual setup required. Copy the SQL below and run it in Supabase SQL Editor.",
        });
      } else {
        setCreateTableStatus({ type: "error", text: data.error || "Failed to create table." });
      }
    } catch (err) {
      console.error("createTable error:", err);
      setCreateTableStatus({ type: "error", text: "Network error. Please try again." });
    } finally {
      setIsCreatingTable(false);
    }
  };

  // Auto-fetch when the messages tab becomes active
  useEffect(() => {
    if (activeTab === "messages") {
      Promise.resolve().then(() => {
        fetchMessages();
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const handleSelectMessage = async (msg: ContactMessage | null) => {
    setSelectedMessage(msg);
    if (msg && !msg.isRead) {
      // Automatically mark as read when selected
      try {
        const response = await fetch("/api/admin/toggle-read", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: msg.id, isRead: true }),
        });
        const data = await response.json();
        if (response.ok && data.success) {
          // Update in local state
          const updated = messagesList.map((m) =>
            m.id === msg.id ? { ...m, isRead: true } : m
          );
          setMessagesList(updated);
          setSelectedMessage({ ...msg, isRead: true });
        }
      } catch (err) {
        console.error("Failed to mark message as read:", err);
      }
    }
  };

  const handleToggleRead = async (msg: ContactMessage, forceVal?: boolean) => {
    const targetVal = forceVal !== undefined ? forceVal : !msg.isRead;
    try {
      const response = await fetch("/api/admin/toggle-read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: msg.id, isRead: targetVal }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        const updated = messagesList.map((m) =>
          m.id === msg.id ? { ...m, isRead: targetVal } : m
        );
        setMessagesList(updated);
        if (selectedMessage && selectedMessage.id === msg.id) {
          setSelectedMessage({ ...selectedMessage, isRead: targetVal });
        }
      }
    } catch (err) {
      console.error("Failed to toggle read status:", err);
    }
  };

  const handleDeleteMessage = async (msg: ContactMessage) => {
    if (!confirm("Are you sure you want to delete this message?")) return;
    try {
      const response = await fetch("/api/admin/delete-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: msg.id }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setMessagesList(messagesList.filter((m) => m.id !== msg.id));
        if (selectedMessage && selectedMessage.id === msg.id) {
          setSelectedMessage(null);
        }
      }
    } catch (err) {
      console.error("Failed to delete message:", err);
    }
  };

  // -----------------------------------------------------------------
  // 8. SETTINGS TAB STATE & HANDLERS
  // -----------------------------------------------------------------
  const [profileImage, setProfileImage] = useState(initialProfileImage);
  const [bio, setBio] = useState(initialBio);
  const [statProjects, setStatProjects] = useState(initialStatProjects);
  const [statCertificates, setStatCertificates] = useState(initialStatCertificates);
  const [statEvents, setStatEvents] = useState(initialStatEvents);
  const [statLeadership, setStatLeadership] = useState(initialStatLeadership);

  // File upload state for settings (DP)
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  // File uploader refs for other tabs
  const blogFileRef = useRef<HTMLInputElement>(null);
  const projectFileRef = useRef<HTMLInputElement>(null);
  const credFileRef = useRef<HTMLInputElement>(null);
  const photoFileRef = useRef<HTMLInputElement>(null);
  const reelFileRef = useRef<HTMLInputElement>(null);

  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const handleGenericImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Client-side image size validation (Vercel/Next.js body limit is 4.5MB)
    if (file.size > 4.5 * 1024 * 1024) {
      setStatusMessage({ text: "Image is too large. Please select an image under 4.5MB.", type: "error" });
      e.target.value = "";
      return;
    }

    setIsUploadingImage(true);
    setStatusMessage(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/admin/upload-image", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setter(data.url);
        setStatusMessage({ text: "Picture uploaded and mapped successfully!", type: "success" });
      } else {
        setStatusMessage({ text: data.error || "Failed to upload image.", type: "error" });
      }
    } catch (err) {
      console.error("Upload error:", err);
      setStatusMessage({ text: "An error occurred during upload.", type: "error" });
    } finally {
      setIsUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileImage) {
      setStatusMessage({ text: "Profile image path/URL is required.", type: "error" });
      return;
    }

    // Validation checks for stats counters
    if (
      isNaN(statProjects) || statProjects < 0 ||
      isNaN(statCertificates) || statCertificates < 0 ||
      isNaN(statEvents) || statEvents < 0 ||
      isNaN(statLeadership) || statLeadership < 0
    ) {
      setStatusMessage({ text: "All counter fields must be non-negative numbers.", type: "error" });
      return;
    }

    setIsSaving(true);
    setStatusMessage(null);

    try {
      const settingsToSave = [
        { key: "profile_image", value: profileImage },
        { key: "bio_journey", value: bio },
        { key: "stat_projects", value: String(Math.floor(statProjects)) },
        { key: "stat_certificates", value: String(Math.floor(statCertificates)) },
        { key: "stat_events", value: String(Math.floor(statEvents)) },
        { key: "stat_leadership", value: String(Math.floor(statLeadership)) },
      ];

      const response = await fetch("/api/admin/save-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settingsToSave),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setStatusMessage({ text: "All profile settings and statistics saved successfully!", type: "success" });
      } else {
        setStatusMessage({ text: data.error || "Failed to save profile settings.", type: "error" });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ text: "An error occurred while saving settings.", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleUploadDP = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Client-side image size validation (Vercel/Next.js body limit is 4.5MB)
    if (file.size > 4.5 * 1024 * 1024) {
      setStatusMessage({ text: "Profile image is too large. Please select an image under 4.5MB.", type: "error" });
      e.target.value = "";
      return;
    }

    setIsUploading(true);
    setStatusMessage(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/admin/upload-dp", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setProfileImage(data.url);
        setStatusMessage({ text: "Profile picture uploaded and updated successfully!", type: "success" });
      } else {
        setStatusMessage({ text: data.error || "Failed to upload profile picture.", type: "error" });
      }
    } catch (err) {
      console.error("Upload error:", err);
      setStatusMessage({ text: "An error occurred during upload.", type: "error" });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSaveConnection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabaseUrl || !supabaseAnonKey) {
      setStatusMessage({ text: "Both Supabase URL and Anon Key are required.", type: "error" });
      return;
    }

    setIsTestingConnection(true);
    setStatusMessage(null);

    try {
      const response = await fetch("/api/admin/save-connection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: supabaseUrl, anonKey: supabaseAnonKey }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setDbStatus("connected");
        if (data.warning) {
          setStatusMessage({ text: `${data.message} Note: ${data.warning}`, type: "success" });
        } else {
          setStatusMessage({ text: data.message || "Connection configured successfully!", type: "success" });
        }
      } else {
        setDbStatus("disconnected");
        setStatusMessage({ text: data.error || "Connection test failed.", type: "error" });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ text: "An error occurred testing the database connection.", type: "error" });
    } finally {
      setIsTestingConnection(false);
    }
  };

  // -----------------------------------------------------------------
  // LOGOUT & UTILS
  // -----------------------------------------------------------------
  const handleLogout = async () => {
    try {
      const response = await fetch("/api/admin/logout", { method: "POST" });
      if (response.ok) {
        router.push("/admin/login");
        router.refresh();
      }
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      
      {/* Admin Title bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-900">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white flex items-center gap-2">
            <Layout className="w-6 h-6 text-cyan-400" />
            Bhuvana&apos;s Control Deck
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Dynamic control hub for managing Blog posts, Skills levels, NSS timelines, and Profile configurations.
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 px-4 py-2 border border-slate-800 hover:border-red-500/30 text-slate-400 hover:text-red-400 rounded-lg text-xs font-semibold bg-slate-900/40 transition-colors duration-300"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>

      {/* Admin Tab Switcher */}
      <div className="flex justify-start mb-8 overflow-x-auto pb-2 no-scrollbar border-b border-slate-900/60 gap-2">
        <button
          onClick={() => { setActiveTab("blogs"); setStatusMessage(null); }}
          className={`px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-300 flex items-center gap-2 border cursor-pointer flex-shrink-0 ${
            activeTab === "blogs"
              ? "bg-cyan-500 text-slate-950 border-cyan-400 font-bold shadow-md"
              : "bg-slate-900/45 text-slate-400 border-slate-900 hover:text-cyan-400"
          }`}
        >
          <FileText className="w-4 h-4" />
          Manage Blogs
        </button>
        <button
          onClick={() => { setActiveTab("skills"); setStatusMessage(null); }}
          className={`px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-300 flex items-center gap-2 border cursor-pointer flex-shrink-0 ${
            activeTab === "skills"
              ? "bg-cyan-500 text-slate-950 border-cyan-400 font-bold shadow-md"
              : "bg-slate-900/45 text-slate-400 border-slate-900 hover:text-cyan-400"
          }`}
        >
          <Cpu className="w-4 h-4" />
          Manage Skills
        </button>
        <button
          onClick={() => { setActiveTab("events"); setStatusMessage(null); }}
          className={`px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-300 flex items-center gap-2 border cursor-pointer flex-shrink-0 ${
            activeTab === "events"
              ? "bg-cyan-500 text-slate-950 border-cyan-400 font-bold shadow-md"
              : "bg-slate-900/45 text-slate-400 border-slate-900 hover:text-cyan-400"
          }`}
        >
          <Calendar className="w-4 h-4" />
          Manage Events
        </button>
        <button
          onClick={() => { setActiveTab("projects"); setStatusMessage(null); }}
          className={`px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-300 flex items-center gap-2 border cursor-pointer flex-shrink-0 ${
            activeTab === "projects"
              ? "bg-cyan-500 text-slate-950 border-cyan-400 font-bold shadow-md"
              : "bg-slate-900/45 text-slate-400 border-slate-900 hover:text-cyan-400"
          }`}
        >
          <Briefcase className="w-4 h-4" />
          Manage Projects
        </button>
        <button
          onClick={() => { setActiveTab("credentials"); setStatusMessage(null); }}
          className={`px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-300 flex items-center gap-2 border cursor-pointer flex-shrink-0 ${
            activeTab === "credentials"
              ? "bg-cyan-500 text-slate-950 border-cyan-400 font-bold shadow-md"
              : "bg-slate-900/45 text-slate-400 border-slate-900 hover:text-cyan-400"
          }`}
        >
          <Award className="w-4 h-4" />
          Manage Credentials
        </button>
        <button
          onClick={() => { setActiveTab("gallery"); setStatusMessage(null); }}
          className={`px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-300 flex items-center gap-2 border cursor-pointer flex-shrink-0 ${
            activeTab === "gallery"
              ? "bg-cyan-500 text-slate-950 border-cyan-400 font-bold shadow-md"
              : "bg-slate-900/45 text-slate-400 border-slate-900 hover:text-cyan-400"
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          Manage Gallery & Reels
        </button>
        <button
          onClick={() => { setActiveTab("messages"); setStatusMessage(null); }}
          className={`px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-300 flex items-center gap-2 border cursor-pointer flex-shrink-0 relative ${
            activeTab === "messages"
              ? "bg-cyan-500 text-slate-955 border-cyan-400 font-bold shadow-md"
              : "bg-slate-900/45 text-slate-400 border-slate-900 hover:text-cyan-400"
          }`}
        >
          <Mail className="w-4 h-4" />
          Manage Messages
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500 text-[8px] font-bold text-white items-center justify-center">
                {unreadCount}
              </span>
            </span>
          )}
        </button>
        <button
          onClick={() => { setActiveTab("settings"); setStatusMessage(null); }}
          className={`px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-300 flex items-center gap-2 border cursor-pointer flex-shrink-0 ${
            activeTab === "settings"
              ? "bg-cyan-500 text-slate-950 border-cyan-400 font-bold shadow-md"
              : "bg-slate-900/45 text-slate-400 border-slate-900 hover:text-cyan-400"
          }`}
        >
          <Settings className="w-4 h-4" />
          Settings (DP)
        </button>
      </div>

      {/* Tab Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* -----------------------------------------------------------
            TAB: BLOGS
        ------------------------------------------------------------ */}
        {activeTab === "blogs" && (
          <>
            {/* List side */}
            <div className="lg:col-span-3 space-y-4">
              <button
                onClick={() => handleSelectPost(null)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                New Blog
              </button>

              <div className="rounded-xl border border-slate-900 bg-slate-900/20 backdrop-blur-sm overflow-hidden">
                <div className="px-4 py-3 bg-slate-900 border-b border-slate-950">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    Existing Blogs ({blogsList.length})
                  </span>
                </div>
                <div className="divide-y divide-slate-950/60 max-h-[450px] overflow-y-auto no-scrollbar">
                  {blogsList.map((post) => (
                    <button
                      key={post.slug}
                      onClick={() => handleSelectPost(post)}
                      className={`w-full text-left p-3.5 text-xs transition-colors block border-l-2 focus:outline-none ${
                        selectedPost?.slug === post.slug
                          ? "bg-cyan-950/20 text-cyan-400 border-cyan-400 font-bold"
                          : "text-slate-350 hover:bg-slate-900/35 border-transparent"
                      }`}
                    >
                      <span className="text-[9px] uppercase tracking-widest text-slate-500 block mb-1">
                        {post.category}
                      </span>
                      <span className="line-clamp-2 leading-tight">{post.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Editor side */}
            <div className="lg:col-span-9">
              <div className="p-6 rounded-xl border border-slate-900 bg-slate-900/40 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-900">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-cyan-400" />
                    <span className="font-heading font-bold text-white text-sm">
                      {selectedPost ? `Edit Blog: ${selectedPost.slug}` : "Draft New Blog"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsPreviewMode(!isPreviewMode)}
                    className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-800 text-slate-400 hover:text-cyan-400 rounded-lg text-xs font-semibold bg-slate-950"
                  >
                    {isPreviewMode ? <><Edit2 className="w-3.5 h-3.5" /> Edit</> : <><Eye className="w-3.5 h-3.5" /> Preview</>}
                  </button>
                </div>

                {isPreviewMode ? (
                  <div className="min-h-[350px] p-6 rounded-lg bg-slate-950 border border-slate-900 max-h-[500px] overflow-y-auto no-scrollbar">
                    <h1 className="font-heading text-2xl font-bold text-white mb-2">{blogTitle || "Untitled"}</h1>
                    <p className="text-slate-400 text-xs mb-4 pb-4 border-b border-slate-900">{blogDescription || "No summary"}</p>
                    <MarkdownRenderer content={blogContent} />
                  </div>
                ) : (
                  <form onSubmit={handleSaveBlog} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Title</label>
                        <input
                          type="text"
                          placeholder="Article title"
                          value={blogTitle}
                          onChange={(e) => handleBlogTitleChange(e.target.value)}
                          className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none focus:border-cyan-500/30"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Slug</label>
                        <input
                          type="text"
                          placeholder="path-url-name"
                          value={blogSlug}
                          onChange={(e) => setBlogSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"))}
                          disabled={!!selectedPost}
                          className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs disabled:opacity-40 focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Category</label>
                        <select
                          value={blogCategory}
                          onChange={(e) => setBlogCategory(e.target.value as BlogPost["category"])}
                          className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none cursor-pointer"
                        >
                          <option value="AI & Automation">AI & Automation</option>
                          <option value="Electronics">Electronics</option>
                          <option value="Cybersecurity">Cybersecurity</option>
                          <option value="Digital Marketing">Digital Marketing</option>
                          <option value="Leadership">Leadership</option>
                          <option value="Photography">Photography</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-455 flex items-center justify-between">
                          <span>Cover Image URL</span>
                          <span className="text-[9px] text-cyan-400 font-normal">or upload file</span>
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={blogCoverImage}
                            onChange={(e) => setBlogCoverImage(e.target.value)}
                            placeholder="https://..."
                            className="flex-grow px-3.5 py-2 rounded bg-slate-955 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                          />
                          <input
                            type="file"
                            ref={blogFileRef}
                            onChange={(e) => handleGenericImageUpload(e, setBlogCoverImage)}
                            accept="image/*"
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => blogFileRef.current?.click()}
                            disabled={isUploadingImage}
                            className="flex items-center gap-1 px-3 py-2 border border-slate-800 hover:border-cyan-500/20 text-slate-400 hover:text-cyan-400 rounded text-xs bg-slate-950 transition-colors"
                          >
                            <Upload className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Reading Time</label>
                        <input
                          type="text"
                          value={blogReadTime}
                          onChange={(e) => setBlogReadTime(e.target.value)}
                          className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Tags (comma separated)</label>
                        <input
                          type="text"
                          value={blogTagsInput}
                          onChange={(e) => setBlogTagsInput(e.target.value)}
                          className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Summary Description</label>
                      <input
                        type="text"
                        value={blogDescription}
                        onChange={(e) => setBlogDescription(e.target.value)}
                        className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Body Markdown</label>
                      <textarea
                        rows={10}
                        value={blogContent}
                        onChange={(e) => setBlogContent(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs font-mono focus:outline-none resize-none leading-relaxed"
                      />
                    </div>

                    {statusMessage && <StatusBanner text={statusMessage.text} type={statusMessage.type} />}

                    <div className="flex items-center justify-between pt-2">
                      <div>
                        {selectedPost && (
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={handleDeleteBlog}
                            className="flex items-center gap-1.5 px-4 py-2 border border-slate-800 hover:border-red-500/20 text-slate-400 hover:text-red-400 rounded-lg text-xs font-semibold bg-slate-950 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete Post
                          </button>
                        )}
                      </div>
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="px-6 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold rounded-lg uppercase transition-colors"
                      >
                        {isSaving ? "Saving..." : "Save Blog"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </>
        )}

        {/* -----------------------------------------------------------
            TAB: SKILLS
        ------------------------------------------------------------ */}
        {activeTab === "skills" && (
          <>
            {/* List side */}
            <div className="lg:col-span-4 space-y-4">
              <button
                onClick={() => handleSelectSkill(null)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Skill
              </button>

              <div className="rounded-xl border border-slate-900 bg-slate-900/20 backdrop-blur-sm overflow-hidden">
                <div className="px-4 py-3 bg-slate-900 border-b border-slate-950">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    Existing Skills ({skillsList.length})
                  </span>
                </div>
                <div className="divide-y divide-slate-950/60 max-h-[400px] overflow-y-auto no-scrollbar">
                  {skillsList.map((skill, idx) => (
                    <button
                      key={skill.id !== undefined ? skill.id : (skill.name + idx)}
                      onClick={() => handleSelectSkill(skill)}
                      className={`w-full text-left p-3 text-xs transition-colors block border-l-2 focus:outline-none ${
                        (selectedSkill?.id !== undefined && skill.id !== undefined && selectedSkill.id === skill.id) ||
                        (selectedSkill?.id === undefined && selectedSkill?.name === skill.name && selectedSkill?.category === skill.category)
                          ? "bg-cyan-950/20 text-cyan-400 border-cyan-400 font-bold"
                          : "text-slate-350 hover:bg-slate-900/35 border-transparent"
                      }`}
                    >
                      <div className="flex justify-between items-center gap-2">
                        <span>{skill.name}</span>
                        <span className="text-[9px] uppercase opacity-60 bg-slate-950 px-1.5 py-0.5 rounded">
                          {skill.level}
                        </span>
                      </div>
                      <span className="text-[8px] uppercase tracking-wider text-slate-550 block mt-1">
                        {skill.category}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Form side */}
            <div className="lg:col-span-8">
              <div className="p-6 rounded-xl border border-slate-900 bg-slate-900/40 backdrop-blur-sm">
                <h3 className="font-heading font-bold text-white text-sm pb-4 border-b border-slate-900 mb-6 flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-cyan-400" />
                  {selectedSkill ? `Edit Skill: ${selectedSkill.name}` : "Add New Skill"}
                </h3>

                <form onSubmit={handleSaveSkill} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Skill Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Next.js, TensorFlow, Public Speaking"
                      value={skillName}
                      onChange={(e) => setSkillName(e.target.value)}
                      className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Proficiency Level</label>
                      <select
                        value={skillLevel}
                        onChange={(e) => setSkillLevel(e.target.value as Skill["level"])}
                        className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none cursor-pointer"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                        <option value="Experienced">Experienced</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Category</label>
                      <select
                        value={skillCategory}
                        onChange={(e) => setSkillCategory(e.target.value as Skill["category"])}
                        className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none cursor-pointer"
                      >
                        <option value="Technical Skills">Technical Skills</option>
                        <option value="Professional Skills">Professional Skills</option>
                        <option value="Creative Skills">Creative Skills</option>
                      </select>
                    </div>
                  </div>

                  {statusMessage && <StatusBanner text={statusMessage.text} type={statusMessage.type} />}

                  <div className="flex items-center justify-between pt-2">
                    <div>
                      {selectedSkill && selectedSkill.id !== undefined && (
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={handleDeleteSkill}
                          className="flex items-center gap-1.5 px-4 py-2 border border-slate-800 hover:border-red-500/20 text-slate-400 hover:text-red-400 rounded-lg text-xs font-semibold bg-slate-950 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete Skill
                        </button>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-6 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold rounded-lg uppercase transition-colors"
                    >
                      {isSaving ? "Saving..." : "Save Skill"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </>
        )}

        {/* -----------------------------------------------------------
            TAB: EVENTS
        ------------------------------------------------------------ */}
        {activeTab === "events" && (
          <>
            {/* List side */}
            <div className="lg:col-span-4 space-y-4">
              <button
                onClick={() => handleSelectEvent(null)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Event
              </button>

              <div className="rounded-xl border border-slate-900 bg-slate-900/20 backdrop-blur-sm overflow-hidden">
                <div className="px-4 py-3 bg-slate-900 border-b border-slate-950">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    NSS & Club Events ({eventsList.length})
                  </span>
                </div>
                <div className="divide-y divide-slate-950/60 max-h-[400px] overflow-y-auto no-scrollbar">
                  {eventsList.map((ev, idx) => (
                    <button
                      key={ev.role + idx}
                      onClick={() => handleSelectEvent(ev)}
                      className={`w-full text-left p-3.5 text-xs transition-colors block border-l-2 focus:outline-none ${
                        selectedEvent?.role === ev.role && selectedEvent?.organization === ev.organization
                          ? "bg-cyan-950/20 text-cyan-400 border-cyan-400 font-bold"
                          : "text-slate-350 hover:bg-slate-900/35 border-transparent"
                      }`}
                    >
                      <span className="text-[8px] uppercase tracking-wider text-slate-550 block mb-1">
                        {ev.period}
                      </span>
                      <span className="font-semibold">{ev.role}</span>
                      <span className="text-[10px] block opacity-70 mt-0.5">{ev.organization}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Form side */}
            <div className="lg:col-span-8">
              <div className="p-6 rounded-xl border border-slate-900 bg-slate-900/40 backdrop-blur-sm">
                <h3 className="font-heading font-bold text-white text-sm pb-4 border-b border-slate-900 mb-6 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-cyan-400" />
                  {selectedEvent ? `Edit Event: ${selectedEvent.role}` : "Add New Event"}
                </h3>

                <form onSubmit={handleSaveEvent} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Role Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Events Head"
                        value={eventRole}
                        onChange={(e) => setEventRole(e.target.value)}
                        className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Organization</label>
                      <input
                        type="text"
                        placeholder="e.g. NSS (National Service Scheme)"
                        value={eventOrganization}
                        onChange={(e) => setEventOrganization(e.target.value)}
                        className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Date Period</label>
                    <input
                      type="text"
                      placeholder="e.g. 2024 - Present"
                      value={eventPeriod}
                      onChange={(e) => setEventPeriod(e.target.value)}
                      className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Short Summary</label>
                    <input
                      type="text"
                      placeholder="Brief overview of duties..."
                      value={eventDescription}
                      onChange={(e) => setEventDescription(e.target.value)}
                      className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 flex items-center gap-1">
                      Detailed Bullet Points (one per line)
                      <span className="text-[8px] text-slate-500 normal-case">(Hit enter for new point)</span>
                    </label>
                    <textarea
                      rows={5}
                      placeholder="Managed budget records...&#10;Organized blood donation drives..."
                      value={eventBullets}
                      onChange={(e) => setEventBullets(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none resize-none leading-relaxed"
                    />
                  </div>

                  {statusMessage && <StatusBanner text={statusMessage.text} type={statusMessage.type} />}

                  <div className="flex items-center justify-between pt-2">
                    <div>
                      {selectedEvent && selectedEvent.id !== undefined && (
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={handleDeleteEvent}
                          className="flex items-center gap-1.5 px-4 py-2 border border-slate-800 hover:border-red-500/20 text-slate-400 hover:text-red-400 rounded-lg text-xs font-semibold bg-slate-950 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete Event
                        </button>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-6 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold rounded-lg uppercase transition-colors"
                    >
                      {isSaving ? "Saving..." : "Save Event"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </>
        )}

        {/* -----------------------------------------------------------
            TAB: PROJECTS
        ------------------------------------------------------------ */}
        {activeTab === "projects" && (
          <>
            {/* List side */}
            <div className="lg:col-span-3 space-y-4">
              <button
                onClick={() => handleSelectProject(null)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                New Project
              </button>

              <div className="rounded-xl border border-slate-900 bg-slate-900/20 backdrop-blur-sm overflow-hidden">
                <div className="px-4 py-3 bg-slate-900 border-b border-slate-955">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    Existing Projects ({projectsList.length})
                  </span>
                </div>
                <div className="divide-y divide-slate-950/60 max-h-[450px] overflow-y-auto no-scrollbar">
                  {projectsList.map((proj) => (
                    <button
                      key={proj.id}
                      onClick={() => handleSelectProject(proj)}
                      className={`w-full text-left p-3.5 text-xs transition-colors block border-l-2 focus:outline-none ${
                        selectedProject?.id === proj.id
                          ? "bg-cyan-950/20 text-cyan-400 border-cyan-400 font-bold"
                          : "text-slate-350 hover:bg-slate-900/35 border-transparent"
                      }`}
                    >
                      <span className="text-[9px] uppercase tracking-widest text-slate-500 block mb-1">
                        {proj.type}
                      </span>
                      <span className="line-clamp-2 leading-tight">{proj.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Editor side */}
            <div className="lg:col-span-9">
              <div className="p-6 rounded-xl border border-slate-900 bg-slate-900/40 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-900">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-cyan-400" />
                    <span className="font-heading font-bold text-white text-sm">
                      {selectedProject ? `Edit Project: ${selectedProject.title}` : "Draft New Project"}
                    </span>
                  </div>
                </div>

                <form onSubmit={handleSaveProject} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Title</label>
                      <input
                        type="text"
                        placeholder="Project title"
                        value={projectTitle}
                        onChange={(e) => setProjectTitle(e.target.value)}
                        className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none focus:border-cyan-500/30"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Type</label>
                      <select
                        value={projectType}
                        onChange={(e) => setProjectType(e.target.value as Project["type"])}
                        className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none cursor-pointer"
                      >
                        <option value="software">Software</option>
                        <option value="hardware">Hardware</option>
                        <option value="ai">AI</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Live URL</label>
                      <input
                        type="text"
                        placeholder="https://..."
                        value={projectLiveUrl}
                        onChange={(e) => setProjectLiveUrl(e.target.value)}
                        className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">GitHub URL</label>
                      <input
                        type="text"
                        placeholder="https://github.com/..."
                        value={projectGithubUrl}
                        onChange={(e) => setProjectGithubUrl(e.target.value)}
                        className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Tech Stack (comma separated)</label>
                      <input
                        type="text"
                        placeholder="Next.js, Python, OpenCV"
                        value={projectTechInput}
                        onChange={(e) => setProjectTechInput(e.target.value)}
                        className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 flex items-center justify-between">
                        <span>Cover Image URL</span>
                        <span className="text-[9px] text-cyan-400 font-normal">or upload file</span>
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="https://..."
                          value={projectCoverImage}
                          onChange={(e) => setProjectCoverImage(e.target.value)}
                          className="flex-grow px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                        />
                        <input
                          type="file"
                          ref={projectFileRef}
                          onChange={(e) => handleGenericImageUpload(e, setProjectCoverImage)}
                          accept="image/*"
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => projectFileRef.current?.click()}
                          disabled={isUploadingImage}
                          className="flex items-center gap-1 px-3 py-2 border border-slate-800 hover:border-cyan-500/20 text-slate-400 hover:text-cyan-400 rounded text-xs bg-slate-950 transition-colors"
                        >
                          <Upload className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Background Gradient Class</label>
                    <input
                      type="text"
                      placeholder="from-cyan-500/20 via-blue-500/10 to-transparent"
                      value={projectBgGradient}
                      onChange={(e) => setProjectBgGradient(e.target.value)}
                      className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Description Summary</label>
                    <textarea
                      rows={4}
                      placeholder="Project description..."
                      value={projectDescription}
                      onChange={(e) => setProjectDescription(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none resize-none leading-relaxed"
                    />
                  </div>

                  {statusMessage && <StatusBanner text={statusMessage.text} type={statusMessage.type} />}

                  <div className="flex items-center justify-between pt-2">
                    <div>
                      {selectedProject && (
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={handleDeleteProject}
                          className="flex items-center gap-1.5 px-4 py-2 border border-slate-800 hover:border-red-500/20 text-slate-400 hover:text-red-400 rounded-lg text-xs font-semibold bg-slate-950 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete Project
                        </button>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-6 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold rounded-lg uppercase transition-colors"
                    >
                      {isSaving ? "Saving..." : "Save Project"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </>
        )}

        {/* -----------------------------------------------------------
            TAB: CREDENTIALS
        ------------------------------------------------------------ */}
        {activeTab === "credentials" && (
          <>
            {/* List side */}
            <div className="lg:col-span-3 space-y-4">
              <button
                onClick={() => handleSelectCredential(null)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                New Credential
              </button>

              <div className="rounded-xl border border-slate-900 bg-slate-900/20 backdrop-blur-sm overflow-hidden">
                <div className="px-4 py-3 bg-slate-900 border-b border-slate-955">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    Existing Credentials ({credentialsList.length})
                  </span>
                </div>
                <div className="divide-y divide-slate-950/60 max-h-[450px] overflow-y-auto no-scrollbar">
                  {credentialsList.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => handleSelectCredential(c)}
                      className={`w-full text-left p-3.5 text-xs transition-colors block border-l-2 focus:outline-none ${
                        selectedCredential?.id === c.id
                          ? "bg-cyan-950/20 text-cyan-400 border-cyan-400 font-bold"
                          : "text-slate-350 hover:bg-slate-900/35 border-transparent"
                      }`}
                    >
                      <span className="text-[9px] uppercase tracking-widest text-slate-500 block mb-1">
                        {c.type} - {c.date}
                      </span>
                      <span className="line-clamp-2 leading-tight font-semibold text-white">{c.title}</span>
                      <span className="text-[10px] block opacity-70 mt-0.5">{c.issuer}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Editor side */}
            <div className="lg:col-span-9">
              <div className="p-6 rounded-xl border border-slate-900 bg-slate-900/40 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-900">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-cyan-400" />
                    <span className="font-heading font-bold text-white text-sm">
                      {selectedCredential ? `Edit Credential: ${selectedCredential.title}` : "Draft New Credential"}
                    </span>
                  </div>
                </div>

                <form onSubmit={handleSaveCredential} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Certified AI Developer"
                        value={credTitle}
                        onChange={(e) => setCredTitle(e.target.value)}
                        className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Issuer</label>
                      <input
                        type="text"
                        placeholder="e.g. Google, Coursera, NPTEL"
                        value={credIssuer}
                        onChange={(e) => setCredIssuer(e.target.value)}
                        className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Type</label>
                      <select
                        value={credType}
                        onChange={(e) => setCredType(e.target.value as Credential["type"])}
                        className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none cursor-pointer"
                      >
                        <option value="certification">Certification</option>
                        <option value="internship">Internship</option>
                        <option value="badge">Badge / Other</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Date</label>
                      <input
                        type="text"
                        placeholder="e.g. June 2026, Summer 2025"
                        value={credDate}
                        onChange={(e) => setCredDate(e.target.value)}
                        className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-950 text-slate-200 text-xs focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Verification Link</label>
                      <input
                        type="text"
                        placeholder="https://..."
                        value={credVerificationLink}
                        onChange={(e) => setCredVerificationLink(e.target.value)}
                        className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 flex items-center justify-between">
                        <span>Cover Image URL</span>
                        <span className="text-[9px] text-cyan-400 font-normal">or upload file</span>
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="https://..."
                          value={credCoverImage}
                          onChange={(e) => setCredCoverImage(e.target.value)}
                          className="flex-grow px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                        />
                        <input
                          type="file"
                          ref={credFileRef}
                          onChange={(e) => handleGenericImageUpload(e, setCredCoverImage)}
                          accept="image/*"
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => credFileRef.current?.click()}
                          disabled={isUploadingImage}
                          className="flex items-center gap-1 px-3 py-2 border border-slate-800 hover:border-cyan-500/20 text-slate-400 hover:text-cyan-400 rounded text-xs bg-slate-950 transition-colors"
                        >
                          <Upload className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Description</label>
                    <textarea
                      rows={4}
                      placeholder="Brief details about the credential, syllabus, or achievements..."
                      value={credDescription}
                      onChange={(e) => setCredDescription(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none resize-none leading-relaxed"
                    />
                  </div>

                  {statusMessage && <StatusBanner text={statusMessage.text} type={statusMessage.type} />}

                  <div className="flex items-center justify-between pt-2">
                    <div>
                      {selectedCredential && (
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={handleDeleteCredential}
                          className="flex items-center gap-1.5 px-4 py-2 border border-slate-800 hover:border-red-500/20 text-slate-400 hover:text-red-400 rounded-lg text-xs font-semibold bg-slate-950 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete Credential
                        </button>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-6 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-955 text-xs font-bold rounded-lg uppercase transition-colors"
                    >
                      {isSaving ? "Saving..." : "Save Credential"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </>
        )}

        {/* -----------------------------------------------------------
            TAB: GALLERY & REELS
        ------------------------------------------------------------ */}
        {activeTab === "gallery" && (
          <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* COLUMN 1: PHOTOGRAPHY */}
            <div className="p-6 rounded-xl border border-slate-900 bg-slate-900/40 backdrop-blur-sm space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-900">
                <span className="font-heading font-bold text-white text-sm flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-cyan-400" />
                  Manage Photography Gallery
                </span>
                <button
                  onClick={() => handleSelectPhoto(null)}
                  className="flex items-center gap-1 px-2.5 py-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  New Photo
                </button>
              </div>

              {/* Photo list */}
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto no-scrollbar border border-slate-900/60 p-2 rounded-lg bg-slate-950/40">
                {photosList.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => handleSelectPhoto(p)}
                    className={`flex items-center gap-2 p-1.5 rounded transition-all text-left border ${
                      selectedPhoto?.id === p.id
                        ? "bg-cyan-950/20 border-cyan-400/50 text-cyan-400"
                        : "bg-slate-900/20 border-transparent text-slate-350 hover:bg-slate-900/40"
                    }`}
                  >
                    <div className="w-10 h-10 rounded overflow-hidden bg-slate-950 flex-shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.url} alt={p.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold truncate leading-tight">{p.title}</p>
                      <p className="text-[8px] opacity-60 mt-0.5">{p.category} | {p.likes} likes</p>
                    </div>
                  </button>
                ))}
              </div>

              {/* Photo Form */}
              <form onSubmit={handleSavePhoto} className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {selectedPhoto ? `Edit Photo: ${selectedPhoto.title}` : "Add New Photography Image"}
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-slate-450">Title</label>
                    <input
                      type="text"
                      placeholder="Photo title"
                      value={photoTitle}
                      onChange={(e) => setPhotoTitle(e.target.value)}
                      className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-slate-450">Category</label>
                    <input
                      type="text"
                      placeholder="e.g. Nature, Macro, Portrait"
                      value={photoCategory}
                      onChange={(e) => setPhotoCategory(e.target.value)}
                      className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2 space-y-1">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-slate-450 flex items-center justify-between">
                      <span>Image URL</span>
                      <span className="text-[8px] text-cyan-400 font-normal">or upload file</span>
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        placeholder="https://..."
                        value={photoUrl}
                        onChange={(e) => setPhotoUrl(e.target.value)}
                        className="flex-grow px-3 py-1.5 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                      />
                      <input
                        type="file"
                        ref={photoFileRef}
                        onChange={(e) => handleGenericImageUpload(e, setPhotoUrl)}
                        accept="image/*"
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => photoFileRef.current?.click()}
                        disabled={isUploadingImage}
                        className="flex items-center justify-center px-2 py-1.5 border border-slate-800 hover:border-cyan-500/20 text-slate-400 hover:text-cyan-400 rounded text-xs bg-slate-955 transition-colors"
                      >
                        <Upload className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-slate-450">Likes Counter</label>
                    <input
                      type="text"
                      placeholder="e.g. 150"
                      value={photoLikes}
                      onChange={(e) => setPhotoLikes(e.target.value)}
                      className="w-full px-3 py-1.5 rounded bg-slate-955 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div>
                    {selectedPhoto && (
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={handleDeletePhoto}
                        className="flex items-center gap-1 px-3 py-1.5 border border-slate-800 hover:border-red-500/20 text-slate-400 hover:text-red-400 rounded text-[10px] font-semibold bg-slate-950 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete Photo
                      </button>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-[10px] font-bold rounded uppercase transition-colors"
                  >
                    {isSaving ? "Saving..." : "Save Photo"}
                  </button>
                </div>
              </form>
            </div>

            {/* COLUMN 2: REELS */}
            <div className="p-6 rounded-xl border border-slate-900 bg-slate-900/40 backdrop-blur-sm space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-900">
                <span className="font-heading font-bold text-white text-sm flex items-center gap-2">
                  <Play className="w-4 h-4 text-cyan-400" />
                  Manage Instagram Reels
                </span>
                <button
                  onClick={() => handleSelectReel(null)}
                  className="flex items-center gap-1 px-2.5 py-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  New Reel
                </button>
              </div>

              {/* Reels list */}
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto no-scrollbar border border-slate-900/60 p-2 rounded-lg bg-slate-950/40">
                {reelsList.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => handleSelectReel(r)}
                    className={`flex items-center gap-2 p-1.5 rounded transition-all text-left border ${
                      selectedReel?.id === r.id
                        ? "bg-cyan-950/20 border-cyan-400/50 text-cyan-400"
                        : "bg-slate-900/20 border-transparent text-slate-350 hover:bg-slate-900/40"
                    }`}
                  >
                    <div className="w-10 h-10 rounded overflow-hidden bg-slate-950 flex-shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={r.coverUrl} alt={r.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold truncate leading-tight">{r.title}</p>
                      <p className="text-[8px] opacity-60 mt-0.5">{r.views} views | {r.duration}</p>
                    </div>
                  </button>
                ))}
              </div>

              {/* Reels Form */}
              <form onSubmit={handleSaveReel} className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {selectedReel ? `Edit Reel: ${selectedReel.title}` : "Add New Instagram Reel"}
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-slate-455">Title</label>
                    <input
                      type="text"
                      placeholder="Reel title"
                      value={reelTitle}
                      onChange={(e) => setReelTitle(e.target.value)}
                      className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-slate-455">Views Counter</label>
                    <input
                      type="text"
                      placeholder="e.g. 25.4k views"
                      value={reelViews}
                      onChange={(e) => setReelViews(e.target.value)}
                      className="w-full px-3 py-1.5 rounded bg-slate-955 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-slate-455">Duration</label>
                    <input
                      type="text"
                      placeholder="e.g. 0:30"
                      value={reelDuration}
                      onChange={(e) => setReelDuration(e.target.value)}
                      className="w-full px-3 py-1.5 rounded bg-slate-955 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-slate-455">Instagram Reel URL</label>
                    <input
                      type="text"
                      placeholder="https://www.instagram.com/reel/..."
                      value={reelInstagramUrl}
                      onChange={(e) => setReelInstagramUrl(e.target.value)}
                      className="w-full px-3 py-1.5 rounded bg-slate-955 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-455 flex items-center justify-between">
                    <span>Cover Image URL</span>
                    <span className="text-[8px] text-cyan-400 font-normal">or upload file</span>
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder="https://..."
                      value={reelCoverUrl}
                      onChange={(e) => setReelCoverUrl(e.target.value)}
                      className="flex-grow px-3 py-1.5 rounded bg-slate-955 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                    />
                    <input
                      type="file"
                      ref={reelFileRef}
                      onChange={(e) => handleGenericImageUpload(e, setReelCoverUrl)}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => reelFileRef.current?.click()}
                      disabled={isUploadingImage}
                      className="flex items-center justify-center px-2 py-1.5 border border-slate-800 hover:border-cyan-500/20 text-slate-400 hover:text-cyan-400 rounded text-xs bg-slate-950 transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div>
                    {selectedReel && (
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={handleDeleteReel}
                        className="flex items-center gap-1 px-3 py-1.5 border border-slate-800 hover:border-red-500/20 text-slate-400 hover:text-red-400 rounded text-[10px] font-semibold bg-slate-950 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete Reel
                      </button>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-955 text-[10px] font-bold rounded uppercase transition-colors"
                  >
                    {isSaving ? "Saving..." : "Save Reel"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* -----------------------------------------------------------
            TAB: MESSAGES / CONTACTS INBOX
        ------------------------------------------------------------ */}
        {activeTab === "messages" && (
          <>
            {/* List side */}
            <div className="lg:col-span-4 space-y-4">
              <div className="rounded-xl border border-slate-900 bg-slate-900/20 backdrop-blur-sm overflow-hidden">
                <div className="px-4 py-3 bg-slate-900 border-b border-slate-950 flex justify-between items-center">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    Inbox Messages ({messagesList.length})
                  </span>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <span className="text-[9px] font-semibold text-rose-400 bg-rose-950/35 border border-rose-900/25 px-2 py-0.5 rounded-full">
                        {unreadCount} Unread
                      </span>
                    )}
                    <button
                      onClick={fetchMessages}
                      disabled={isLoadingMessages}
                      title="Refresh messages"
                      className="flex items-center gap-1 px-2 py-1 text-[9px] font-semibold text-slate-400 hover:text-cyan-400 border border-slate-800 hover:border-cyan-500/30 rounded transition-colors bg-slate-950 disabled:opacity-50"
                    >
                      {isLoadingMessages ? (
                        <span className="inline-block w-3 h-3 border border-cyan-400 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
                      )}
                      Refresh
                    </button>
                  </div>
                </div>

                {/* DB error / table missing state */}
                {messagesError && (
                  <div className="p-4 text-center">
                    <p className="text-[10px] text-rose-400 mb-1 font-semibold">{messagesError}</p>
                    {messagesTableExists === false && (
                      <p className="text-[9px] text-slate-500 leading-relaxed">
                        The <code className="text-cyan-400">contacts</code> table doesn&apos;t exist yet.
                        Go to <strong>Settings → Supabase Tables SQL Script</strong> and run the full SQL.
                      </p>
                    )}
                    <button
                      onClick={fetchMessages}
                      className="mt-2 px-3 py-1 text-[9px] font-bold text-cyan-400 border border-cyan-500/30 rounded hover:bg-cyan-950/20 transition-colors"
                    >
                      Retry
                    </button>
                  </div>
                )}

                <div className="divide-y divide-slate-950/60 max-h-[500px] overflow-y-auto no-scrollbar">
                  {isLoadingMessages ? (
                    <div className="p-8 text-center">
                      <span className="inline-block w-5 h-5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mb-2" />
                      <p className="text-xs text-slate-500">Loading messages...</p>
                    </div>
                  ) : !messagesError && messagesList.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      No messages received yet.
                    </div>
                  ) : !messagesError && (
                    messagesList.map((msg) => (
                      <button
                        key={msg.id}
                        onClick={() => handleSelectMessage(msg)}
                        className={`w-full text-left p-3.5 text-xs transition-all duration-200 block border-l-2 focus:outline-none relative group ${
                          selectedMessage?.id === msg.id
                            ? "bg-cyan-950/20 text-cyan-400 border-cyan-400 font-bold"
                            : "text-slate-350 hover:bg-slate-900/35 border-transparent"
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2 mb-1">
                          <span className="font-semibold truncate max-w-[120px]">
                            {msg.name}
                          </span>
                          <span className="text-[8px] text-slate-500 whitespace-nowrap">
                            {new Date(msg.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 truncate max-w-[220px] mb-1 font-medium">
                          {msg.subject || "(No Subject)"}
                        </div>
                        <p className="text-[10px] text-slate-500 line-clamp-1">
                          {msg.message}
                        </p>
                        
                        {!msg.isRead && (
                          <span className="absolute top-1/2 -translate-y-1/2 right-3 w-2 h-2 rounded-full bg-cyan-400" />
                        )}
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Details side */}
            <div className="lg:col-span-8">
              <div className="p-6 rounded-xl border border-slate-900 bg-slate-900/40 backdrop-blur-sm min-h-[450px] flex flex-col">
                {messagesTableExists === false ? (
                  /* Database Setup Required State */
                  <div className="flex flex-col h-full flex-grow">
                    <div className="border-b border-slate-900 pb-4 mb-5 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-400" />
                      <span className="font-heading font-bold text-white text-sm">Database Setup Required</span>
                    </div>
                    <div className="flex-grow">
                      <p className="text-xs text-slate-400 mb-5 leading-relaxed">
                        The <code className="text-cyan-400 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">contacts</code> table doesn&apos;t exist yet in your Supabase project.
                        Click <strong className="text-slate-200">Create Table Now</strong> to auto-create it, or run the SQL manually in Supabase.
                      </p>

                      {/* Status Banner */}
                      {createTableStatus && (
                        <div className={`flex items-start gap-2 p-3 rounded-lg border text-xs mb-4 ${
                          createTableStatus.type === "success"
                            ? "bg-cyan-950/20 border-cyan-500/20 text-cyan-400"
                            : "bg-amber-950/20 border-amber-500/20 text-amber-400"
                        }`}>
                          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                          <span>{createTableStatus.text}</span>
                        </div>
                      )}

                      {/* Primary action: auto-create */}
                      <div className="flex flex-wrap items-center gap-3 mb-6">
                        <button
                          onClick={handleCreateContactsTable}
                          disabled={isCreatingTable}
                          className="flex items-center gap-1.5 px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-700 text-slate-950 disabled:text-slate-400 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                        >
                          {isCreatingTable ? (
                            <span className="inline-block w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          {isCreatingTable ? "Creating..." : "Create Table Now"}
                        </button>
                        <button
                          onClick={fetchMessages}
                          disabled={isLoadingMessages}
                          className="flex items-center gap-1.5 px-4 py-2 border border-slate-800 hover:border-cyan-500/30 text-slate-400 hover:text-cyan-400 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
                        >
                          {isLoadingMessages ? (
                            <span className="inline-block w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
                          )}
                          Refresh
                        </button>
                      </div>

                      {/* Divider */}
                      <div className="flex items-center gap-3 mb-5">
                        <div className="flex-1 h-px bg-slate-900" />
                        <span className="text-[10px] text-slate-600 uppercase tracking-wider font-semibold">or run manually</span>
                        <div className="flex-1 h-px bg-slate-900" />
                      </div>

                      {/* Manual SQL */}
                      <div className="relative mb-4">
                        <pre className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-[10px] text-cyan-400/90 font-mono overflow-x-auto leading-relaxed select-all">{`create table if not exists public.contacts (
  id serial primary key,
  name text not null,
  email text not null,
  subject text,
  message text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  is_read boolean default false
);

alter table public.contacts enable row level security;
create policy "Allow public inserts" on public.contacts for insert with check (true);
create policy "Allow admin select" on public.contacts for select using (true);
create policy "Allow admin delete" on public.contacts for delete using (true);
create policy "Allow admin update" on public.contacts for update using (true);`}</pre>
                        <button
                          onClick={() => copyToClipboard(`create table if not exists public.contacts (\n  id serial primary key,\n  name text not null,\n  email text not null,\n  subject text,\n  message text not null,\n  created_at timestamp with time zone default timezone('utc'::text, now()) not null,\n  is_read boolean default false\n);\n\nalter table public.contacts enable row level security;\ncreate policy "Allow public inserts" on public.contacts for insert with check (true);\ncreate policy "Allow admin select" on public.contacts for select using (true);\ncreate policy "Allow admin delete" on public.contacts for delete using (true);\ncreate policy "Allow admin update" on public.contacts for update using (true);`)}
                          className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[9px] font-semibold transition-colors"
                        >
                          {isCopied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                          {isCopied ? "Copied!" : "Copy"}
                        </button>
                      </div>

                      <a
                        href={`https://supabase.com/dashboard/project/${(process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace("https://", "").replace(".supabase.co", "")}/sql/new`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-lg text-xs font-semibold transition-colors"
                      >
                        <Terminal className="w-3.5 h-3.5" />
                        Open Supabase SQL Editor
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ) : selectedMessage ? (
                  <div className="flex flex-col h-full flex-grow">
                    {/* Header */}
                    <div className="border-b border-slate-900 pb-5 mb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-heading font-bold text-white text-base">
                            {selectedMessage.name}
                          </span>
                          <span className="text-slate-500 text-xs font-normal">
                            &lt;{selectedMessage.email}&gt;
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 font-medium">
                          Subject: <span className="text-slate-200">{selectedMessage.subject || "(No Subject)"}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 mt-1">
                          Received on: {new Date(selectedMessage.createdAt).toLocaleString()}
                        </div>
                      </div>

                      {/* Top actions */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleRead(selectedMessage)}
                          className="px-3 py-1.5 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded-lg text-xs font-semibold bg-slate-955 transition-colors"
                        >
                          {selectedMessage.isRead ? "Mark Unread" : "Mark Read"}
                        </button>
                        <a
                          href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(selectedMessage.subject || "Your contact submission")}`}
                          className="flex items-center gap-1 px-3.5 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-lg text-xs font-bold transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          Reply
                        </a>
                      </div>
                    </div>

                    {/* Body */}
                    <div className="flex-grow p-4 rounded-lg bg-slate-950 border border-slate-900/50 text-slate-300 text-xs whitespace-pre-wrap leading-relaxed min-h-[220px]">
                      {selectedMessage.message}
                    </div>

                    {/* Bottom Actions */}
                    <div className="flex items-center justify-between border-t border-slate-900 pt-5 mt-5">
                      <button
                        onClick={() => handleDeleteMessage(selectedMessage)}
                        className="flex items-center gap-1.5 px-4 py-2 border border-slate-800 hover:border-red-500/20 text-slate-400 hover:text-red-400 rounded-lg text-xs font-semibold bg-slate-950 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete Message
                      </button>
                      <a
                        href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(selectedMessage.subject || "Your contact submission")}`}
                        className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 text-xs font-bold transition-colors"
                      >
                        Reply via Email
                        <ArrowRight className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="flex-grow flex flex-col items-center justify-center text-slate-500 text-center py-12">
                    <Mail className="w-12 h-12 text-slate-800 mb-3 animate-pulse" />
                    <p className="text-xs font-medium">Select a message from the inbox to read its content.</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}


        {/* -----------------------------------------------------------
            TAB: SETTINGS (DP & DATABASE CONNECTION)
        ------------------------------------------------------------ */}
        {activeTab === "settings" && (
          <div className="lg:col-span-12 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              
              {/* Profile card */}
              <div className="p-6 rounded-xl border border-slate-900 bg-slate-900/40 backdrop-blur-sm">
                <h3 className="font-heading font-bold text-white text-sm pb-4 border-b border-slate-900 mb-6 flex items-center gap-2">
                  <Settings className="w-4 h-4 text-cyan-400" />
                  General Profile Settings
                </h3>

                <form onSubmit={handleSaveSettings} className="space-y-6">
                  
                  {/* Profile image URL */}
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row items-center gap-5">
                      
                      {/* DP Preview */}
                      <div className="relative w-24 h-24 rounded-full overflow-hidden border border-slate-800 bg-slate-950 flex-shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={profileImage || "/profile.webp"}
                          alt="Profile picture preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      
                      <div className="flex-grow space-y-1.5 w-full">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Profile Image Path or URL
                        </label>
                        <input
                          type="text"
                          value={profileImage}
                          onChange={(e) => setProfileImage(e.target.value)}
                          placeholder="/profile.webp or remote image URL"
                          className="w-full px-3.5 py-2.5 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                        />
                        <div className="flex items-center gap-2 mt-2">
                          <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleUploadDP}
                            accept="image/*"
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploading}
                            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-800 hover:border-cyan-500/20 text-slate-450 hover:text-cyan-400 rounded-lg text-xs font-semibold bg-slate-950 transition-colors"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            {isUploading ? "Uploading..." : "Upload DP"}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Bio input */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Academic & Creative Journey Bio
                      </label>
                      <textarea
                        rows={4}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Describe your academic and creative journey..."
                        className="w-full px-3.5 py-2.5 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none resize-none leading-relaxed"
                      />
                    </div>

                    {/* Stats counters */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Projects Counter
                        </label>
                        <input
                          type="number"
                          value={statProjects}
                          onChange={(e) => setStatProjects(Number(e.target.value))}
                          className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Certificates Counter
                        </label>
                        <input
                          type="number"
                          value={statCertificates}
                          onChange={(e) => setStatCertificates(Number(e.target.value))}
                          className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Timeline Events Counter
                        </label>
                        <input
                          type="number"
                          value={statEvents}
                          onChange={(e) => setStatEvents(Number(e.target.value))}
                          className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Leadership Activities Counter
                        </label>
                        <input
                          type="number"
                          value={statLeadership}
                          onChange={(e) => setStatLeadership(Number(e.target.value))}
                          className="w-full px-3.5 py-2 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-900 text-slate-400 text-xs space-y-2 leading-relaxed">
                      <p className="flex items-center gap-1 font-bold text-slate-300">
                        <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
                        About Profile Images & Biography Journey
                      </p>
                      <ul className="list-disc pl-4 space-y-1">
                        <li><strong>Local File Fallback:</strong> By default, profile settings load from local assets if database values are missing.</li>
                        <li><strong>Dynamic Stats:</strong> Any changes saved here update the interactive counter cards on the HomePage immediately.</li>
                        <li><strong>Journey Bio:</strong> Supports a detailed bio narrative of your career path on the main layout.</li>
                      </ul>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-6 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-955 text-xs font-bold rounded-lg uppercase transition-colors cursor-pointer"
                    >
                      {isSaving ? "Saving..." : "Save Settings"}
                    </button>
                  </div>
                </form>
              </div>

              {/* Supabase Connection Configuration */}
              <div className="p-6 rounded-xl border border-slate-900 bg-slate-900/40 backdrop-blur-sm">
                <h3 className="font-heading font-bold text-white text-sm pb-4 border-b border-slate-900 mb-6 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-cyan-400" />
                    Supabase Connection Panel
                  </span>
                  
                  {/* Status Indicator */}
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${
                    dbStatus === "connected"
                      ? "bg-green-950/20 border-green-500/20 text-green-400"
                      : "bg-amber-950/20 border-amber-500/20 text-amber-400 animate-pulse"
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${dbStatus === "connected" ? "bg-green-400" : "bg-amber-400"}`} />
                    {dbStatus === "connected" ? "Connected (Online)" : "Offline (Fallback Mode)"}
                  </span>
                </h3>

                <form onSubmit={handleSaveConnection} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Supabase URL
                    </label>
                    <input
                      type="text"
                      value={supabaseUrl}
                      onChange={(e) => setSupabaseUrl(e.target.value)}
                      placeholder="https://xxxxxxxxxxxxxx.supabase.co"
                      className="w-full px-3.5 py-2.5 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-455">
                      Supabase Anon Key
                    </label>
                    <textarea
                      rows={3}
                      value={supabaseAnonKey}
                      onChange={(e) => setSupabaseAnonKey(e.target.value)}
                      placeholder="ey.........................................."
                      className="w-full px-3.5 py-2.5 rounded bg-slate-950 border border-slate-900 text-slate-200 text-xs focus:outline-none resize-none font-mono"
                    />
                  </div>

                  <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-900 text-slate-400 text-xs space-y-1 leading-relaxed">
                    <p className="font-bold text-slate-300">How to establish connection:</p>
                    <ol className="list-decimal pl-4 space-y-1 text-slate-455">
                      <li>Paste your Supabase credentials above and click <strong>Test & Save</strong>.</li>
                      <li>This automatically verifies the connection schema and updates <code className="text-cyan-400 font-mono">.env.local</code>.</li>
                      <li>Once connected, the portfolio will immediately sync and stream blogs, skills, and events from your database!</li>
                    </ol>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={isTestingConnection}
                      className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 text-xs font-bold rounded-lg uppercase transition-colors"
                    >
                      {isTestingConnection ? "Testing..." : "Test & Save Connection"}
                    </button>
                  </div>
                </form>
              </div>

            </div>

            {/* Display status banner under the forms if status message exists */}
            {statusMessage && (
              <div className="max-w-2xl mx-auto">
                <StatusBanner text={statusMessage.text} type={statusMessage.type} />
              </div>
            )}

            {/* SQL Help Helper */}
            <div className="max-w-5xl mx-auto p-6 rounded-xl border border-slate-900 bg-slate-900/40 backdrop-blur-sm">
              <h4 className="font-heading font-bold text-white text-xs pb-3 border-b border-slate-900 mb-4 flex items-center gap-1.5 uppercase tracking-wider">
                <Settings className="w-3.5 h-3.5 text-cyan-455" />
                Supabase Tables SQL Script
              </h4>
              <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                If you haven&apos;t set up the tables in your Supabase project, execute the following query in your Supabase **SQL Editor** tab to set up posts, skills, events, profile_settings, projects, credentials, photos, and reels:
              </p>
              <pre className="p-4 rounded-lg bg-slate-950 border border-slate-900 text-[10px] text-cyan-400/90 font-mono overflow-x-auto max-h-60 leading-relaxed no-scrollbar select-all">
{`-- Create Tables
create table public.posts (
  slug text primary key,
  title text not null,
  description text,
  category text check (category in ('AI & Automation', 'Electronics', 'Cybersecurity', 'Digital Marketing', 'Leadership', 'Photography')),
  date text,
  read_time text,
  tags text[] default '{}'::text[],
  cover_image text,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.skills (
  id serial primary key,
  name text not null,
  level text check (level in ('Beginner', 'Intermediate', 'Advanced', 'Experienced')) not null,
  category text check (category in ('Technical Skills', 'Professional Skills', 'Creative Skills')) not null
);

create table public.events (
  id serial primary key,
  role text not null,
  organization text not null,
  period text not null,
  description text not null,
  details text[] default '{}'::text[]
);

create table public.profile_settings (
  key text primary key,
  value text not null
);

create table public.projects (
  id serial primary key,
  title text not null,
  description text not null,
  tech text[] default '{}'::text[],
  live_url text,
  github_url text,
  type text check (type in ('software', 'hardware', 'ai')) not null,
  bg_gradient text not null,
  cover_image text
);

create table public.credentials (
  id serial primary key,
  title text not null,
  issuer text not null,
  type text check (type in ('certification', 'internship', 'badge')) not null,
  date text not null,
  description text,
  verification_link text,
  cover_image text
);

create table public.photos (
  id serial primary key,
  url text not null,
  category text not null,
  likes text not null,
  title text not null
);

create table public.reels (
  id serial primary key,
  title text not null,
  views text not null,
  duration text not null,
  cover_url text not null,
  instagram_url text
);

-- Enable RLS Policies (Allow public reads, allow authenticated mods)
alter table public.posts enable row level security;
create policy "Allow public read posts" on public.posts for select using (true);
create policy "Allow auth posts" on public.posts for all using (true) with check (true);

alter table public.skills enable row level security;
create policy "Allow public read skills" on public.skills for select using (true);
create policy "Allow auth skills" on public.skills for all using (true) with check (true);

alter table public.events enable row level security;
create policy "Allow public read events" on public.events for select using (true);
create policy "Allow auth events" on public.events for all using (true) with check (true);

alter table public.profile_settings enable row level security;
create policy "Allow public read settings" on public.profile_settings for select using (true);
create policy "Allow auth settings" on public.profile_settings for all using (true) with check (true);

alter table public.projects enable row level security;
create policy "Allow public read projects" on public.projects for select using (true);
create policy "Allow auth projects" on public.projects for all using (true) with check (true);

alter table public.credentials enable row level security;
create policy "Allow public read credentials" on public.credentials for select using (true);
create policy "Allow auth credentials" on public.credentials for all using (true) with check (true);

alter table public.photos enable row level security;
create policy "Allow public read photos" on public.photos for select using (true);
create policy "Allow auth photos" on public.photos for all using (true) with check (true);

alter table public.reels enable row level security;
create policy "Allow public read reels" on public.reels for select using (true);
create policy "Allow auth reels" on public.reels for all using (true) with check (true);

create table public.contacts (
  id serial primary key,
  name text not null,
  email text not null,
  subject text,
  message text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  is_read boolean default false
);

alter table public.contacts enable row level security;
create policy "Allow public inserts" on public.contacts for insert with true;
create policy "Allow admin select" on public.contacts for select using (true);
create policy "Allow admin delete" on public.contacts for delete using (true);
create policy "Allow admin update" on public.contacts for update using (true);
`}
              </pre>
            </div>
          </div>
        )}

      </div>

      {/* Production Fallback Modal */}
      {productionModal && productionModal.show && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-xl border border-slate-900 bg-slate-950 p-6 flex flex-col shadow-2xl relative">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-2">
              <Terminal className="w-4 h-4" />
              Production Workspace Actions
            </div>
            <h2 className="font-heading text-lg font-bold text-white mb-2">Sync changes with local file</h2>
            <p className="text-xs text-slate-400 leading-relaxed mb-5">
              Direct writes to local disk are disabled in serverless Vercel function routes. Please click the copy button to copy the updated codebase list, and replace your local file at <code className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-400">src/data/blogs.ts</code>.
            </p>
            <div className="flex gap-3 mb-6">
              <button
                onClick={() => copyToClipboard(productionModal.fileContent)}
                className="flex-grow flex items-center justify-center gap-1.5 px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                {isCopied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                Copy blogs.ts updates
              </button>
            </div>
            <div className="flex justify-end pt-4 border-t border-slate-900/60">
              <button
                onClick={() => setProductionModal(null)}
                className="px-4 py-2 border border-slate-850 text-slate-450 hover:text-white rounded-lg text-xs font-semibold transition-colors"
              >
                Close Modal
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

function StatusBanner({ text, type }: { text: string; type: "success" | "error" }) {
  return (
    <div className={`p-3.5 rounded-lg text-xs flex items-center gap-2 border ${
      type === "success" 
        ? "bg-cyan-950/20 border-cyan-500/20 text-cyan-400" 
        : "bg-red-950/20 border-red-500/20 text-red-400"
    }`}>
      {type === "success" ? <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
      <span>{text}</span>
    </div>
  );
}

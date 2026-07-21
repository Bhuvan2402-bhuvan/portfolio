export interface ProfileSettings {
  profileImage: string;
  bio: string;
  statProjects: number;
  statCertificates: number;
  statEvents: number;
  statLeadership: number;
}

export const initialSettings: ProfileSettings = {
  profileImage: "/profile.webp",
  bio: "An ECE Student, AI Enthusiast, and Digital Creator dedicated to building modern web applications, exploring advanced AI, and capturing light through photography.",
  statProjects: 20,
  statCertificates: 15,
  statEvents: 25,
  statLeadership: 10
};

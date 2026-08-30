import type { Database } from "./database";

export type { Database } from "./database";

type Tables = Database["public"]["Tables"];

export type Category = Tables["categories"]["Row"];
export type Project = Tables["projects"]["Row"];
export type Photo = Tables["photos"]["Row"];
export type About = Tables["about"]["Row"];
export type SiteSettings = Tables["site_settings"]["Row"];
export type ContactMessage = Tables["contact_messages"]["Row"];
export type AdminProfile = Tables["admin_profiles"]["Row"];

export type ProjectInsert = Tables["projects"]["Insert"];
export type ProjectUpdate = Tables["projects"]["Update"];
export type PhotoInsert = Tables["photos"]["Insert"];
export type PhotoUpdate = Tables["photos"]["Update"];
export type AboutUpdate = Tables["about"]["Update"];
export type SiteSettingsUpdate = Tables["site_settings"]["Update"];
export type CategoryInsert = Tables["categories"]["Insert"];

export type PublishStatus = "draft" | "published";
export type Orientation = "landscape" | "portrait" | "square";

/** A project plus its ordered, filtered photographs and resolved category. */
export type ProjectWithPhotos = Project & {
  category: Category | null;
  photos: Photo[];
};

/** A project row decorated with a photo tally (admin lists). */
export type ProjectWithCount = Project & {
  photo_count: number;
  category: Category | null;
};

/** Everything the homepage needs, resolved server-side. */
export type HeroData = {
  settings: SiteSettings;
  photo: Photo | null;
  project: Project | null;
};

export type DashboardStats = {
  totalPhotos: number;
  publishedPhotos: number;
  draftPhotos: number;
  totalProjects: number;
  publishedProjects: number;
  featuredPhotos: number;
  totalMessages: number;
  unreadMessages: number;
};

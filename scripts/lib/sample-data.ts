/**
 * All placeholder content lives here. Every image is a picsum.photos URL and
 * every photo row is tagged with an `image_path` beginning `seed/` so
 * `npm run reset` can find and remove exactly this content — nothing you
 * upload through the admin dashboard is ever touched.
 */

export const SEED_TAG = "seed/";

export type SeedCategory = { name: string; slug: string };

export const CATEGORIES: SeedCategory[] = [
  { name: "Street", slug: "street" },
  { name: "People", slug: "people" },
  { name: "Travel", slug: "travel" },
  { name: "Portraits", slug: "portraits" },
  { name: "Places", slug: "places" },
  { name: "Moments", slug: "moments" },
];

export type SeedProject = {
  title: string;
  slug: string;
  category: string;
  description: string;
  location: string;
  year: number;
  featured: boolean;
  count: number;
  portraitEvery: number; // every Nth frame is portrait-oriented
};

export const PROJECTS: SeedProject[] = [
  {
    title: "Street, Delhi",
    slug: "street-delhi",
    category: "street",
    description:
      "Six months of walking Old Delhi before sunrise, waiting for the light to fall between the buildings.",
    location: "Delhi, India",
    year: 2023,
    featured: true,
    count: 12,
    portraitEvery: 3,
  },
  {
    title: "People I Met",
    slug: "people-i-met",
    category: "people",
    description:
      "Strangers who gave me ninety seconds and a little trust. Shot on a single 35mm lens.",
    location: "Kolkata · Varanasi · Jaipur",
    year: 2022,
    featured: true,
    count: 10,
    portraitEvery: 2,
  },
  {
    title: "Ladakh, Slowly",
    slug: "ladakh-slowly",
    category: "travel",
    description:
      "High-altitude quiet. Two weeks, one road, and a lot of standing still in the cold.",
    location: "Ladakh, India",
    year: 2024,
    featured: true,
    count: 11,
    portraitEvery: 4,
  },
  {
    title: "Faces in Available Light",
    slug: "faces-available-light",
    category: "portraits",
    description:
      "Portraits made with whatever light the room offered — a window, a doorway, a bare bulb.",
    location: "Studio & on location",
    year: 2023,
    featured: false,
    count: 9,
    portraitEvery: 1,
  },
  {
    title: "Empty Rooms",
    slug: "empty-rooms",
    category: "places",
    description:
      "Interiors after everyone has left. The way a space holds the shape of the people who used it.",
    location: "Goa · Pondicherry",
    year: 2021,
    featured: false,
    count: 10,
    portraitEvery: 5,
  },
  {
    title: "In Between",
    slug: "in-between",
    category: "moments",
    description:
      "The half-second before or after the thing you were supposed to photograph.",
    location: "Various",
    year: 2024,
    featured: true,
    count: 13,
    portraitEvery: 3,
  },
];

const CAMERAS = [
  "Leica M10-R",
  "Fujifilm X100V",
  "Sony α7 IV",
  "Nikon Z6 II",
  "Canon EOS R6",
  "Ricoh GR III",
];
const LENSES = [
  "35mm Summicron f/2",
  "Fujinon 23mm f/2",
  "Sony FE 50mm f/1.8",
  "Nikkor Z 40mm f/2",
  "Canon RF 28mm f/2.8",
  "Fixed 18.3mm f/2.8",
];
const APERTURES = ["f/1.8", "f/2.0", "f/2.8", "f/4.0", "f/5.6", "f/8.0"];
const SHUTTERS = ["1/60", "1/125", "1/250", "1/500", "1/1000", "1/2000"];
const ISOS = ["100", "200", "400", "800", "1600", "3200"];
const FOCALS = ["18mm", "23mm", "28mm", "35mm", "40mm", "50mm"];

/** Tiny deterministic PRNG so re-seeding produces identical content. */
function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export type SeedPhoto = {
  image_url: string;
  image_path: string;
  thumbnail_url: string;
  width: number;
  height: number;
  orientation: "landscape" | "portrait";
  title: string;
  description: string | null;
  location: string;
  year: number;
  camera: string;
  lens: string;
  aperture: string;
  shutter_speed: string;
  iso: string;
  focal_length: string;
  featured: boolean;
  display_order: number;
};

export function photosForProject(project: SeedProject): SeedPhoto[] {
  return Array.from({ length: project.count }, (_, i) => {
    const seed = hash(`${project.slug}-${i}`);
    const portrait = (i + 1) % project.portraitEvery === 0;
    const w = portrait ? 960 : 1280;
    const h = portrait ? 1280 : 854;
    const picsumSeed = `${project.slug}-${i + 1}`;
    return {
      image_url: `https://picsum.photos/seed/${picsumSeed}/${w}/${h}`,
      image_path: `${SEED_TAG}${project.slug}/${i + 1}.jpg`,
      thumbnail_url: `https://picsum.photos/seed/${picsumSeed}/${Math.round(w / 3)}/${Math.round(h / 3)}`,
      width: w,
      height: h,
      orientation: portrait ? "portrait" : "landscape",
      title: `${project.title} — Frame ${String(i + 1).padStart(2, "0")}`,
      description: i % 4 === 0 ? project.description : null,
      location: project.location,
      year: project.year,
      camera: CAMERAS[seed % CAMERAS.length],
      lens: LENSES[(seed >>> 3) % LENSES.length],
      aperture: APERTURES[(seed >>> 6) % APERTURES.length],
      shutter_speed: SHUTTERS[(seed >>> 9) % SHUTTERS.length],
      iso: ISOS[(seed >>> 12) % ISOS.length],
      focal_length: FOCALS[(seed >>> 15) % FOCALS.length],
      featured: i % 5 === 0,
      display_order: i,
    };
  });
}

export const ABOUT = {
  name: "Saurabh",
  headline: "I photograph light, people, places, and the moments between them.",
  biography:
    "I'm a photographer based in India, working mostly on the street and in available light. I started carrying a camera to slow myself down, and never stopped. My work is about paying attention — to a gesture, a shadow, the particular quiet of a room. I shoot small, print often, and believe the best frame is usually the one you almost missed.",
  philosophy:
    "A photograph is a decision about what deserves to be remembered. I try to make that decision honestly: no staging, minimal processing, and a strong preference for one lens and two feet. If the picture needs a caption to work, I haven't finished making it.",
  camera_setup:
    "Leica M10-R and a Fujifilm X100V for everything else. One 35mm-equivalent lens, a light meter, and a notebook.",
  favorite_focal_lengths: "35mm for people, 28mm for places, 50mm when I want to disappear.",
  interests: "Analog printing, monsoon light, train windows, and the hour before a market opens.",
  email: "hello@saurabh.photo",
  instagram_url: "https://instagram.com/saurabh.photo",
  linkedin_url: "https://www.linkedin.com/in/saurabh-photo",
  profile_image_url: "https://picsum.photos/seed/saurabh-portrait/1200/1500",
  profile_image_path: `${SEED_TAG}about/profile.jpg`,
};

export const SITE_SETTINGS = {
  hero_description:
    "An editorial photography portfolio — street, portraits, travel, and the moments in between.",
  contact_heading: "LET'S MAKE SOMETHING WORTH REMEMBERING.",
  contact_email: ABOUT.email,
  instagram_url: ABOUT.instagram_url,
  linkedin_url: ABOUT.linkedin_url,
};

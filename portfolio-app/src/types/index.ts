/*
 * types.ts — THE "SHAPES" of the content.
 *
 * These TypeScript types describe exactly what fields the content in
 * content/portfolio.ts must have, and whether each is text (string), a number,
 * or a list ([]). If you add a field to the content that isn't described here,
 * TypeScript will show an error — that's how it protects you from typos.
 *
 * A `?` after a field name (e.g. `detail?: string`) means that field is
 * OPTIONAL — you can leave it out.
 */

// The five pages. If you add a new page tab, add its name here too.
export type RouteKey = 'home' | 'about' | 'skills' | 'projects' | 'contact';

export type NavItem = {
  label: string;
  route: RouteKey;
};

export type Stat = {
  label: string;
  value: string;
  detail?: string;
};

export type Metric = {
  value: number;
  suffix?: string;
  label: string;
};

export type Spotlight = {
  title: string;
  description: string;
  route: RouteKey;
};

export type TimelineItem = {
  period: string;
  title: string;
  organization: string;
  details: string[];
};

export type ValueHighlight = {
  title: string;
  description: string;
};

export type SkillCluster = {
  title: string;
  summary: string;
  focus: string[];
};

export type ToolchainItem = {
  label: string;
  items: string[];
};

export type Workflow = {
  title: string;
  description: string;
};

export type Credential = {
  title: string;
  issuer: string;
  kind: string; // e.g. "Certification" or "Internship"
};

export type Education = {
  degree: string;
  institution: string;
  period: string;
  detail?: string;
};

export type Language = {
  name: string;
  level: string;
};

/** An image plus its intrinsic pixel size. The size is passed to <img
 * width/height> so the browser reserves the box before the file loads — no
 * layout shift when it arrives. */
export type Picture = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

/** One labelled row of a project's "how it works" diagram: the steps render
 *  as chips joined by arrows (Market data → Signals → Orders). */
export type ProjectFlow = {
  label: string;
  steps: string[];
};

export type FeaturedProject = {
  title: string;
  subtitle: string;
  /** Badge above the title, e.g. "AI · LLM agent". Defaults to "Featured". */
  tag?: string;
  description: string;
  /** Optional "how it works" diagram. A project with flows (and no image)
   *  gets a half-width card, because the diagram needs the room. */
  flows?: ProjectFlow[];
  contributions: string[];
  outcomes: string[];
  tech: string[];
  repoUrl?: string;
  liveUrl?: string;
  /** Optional preview. A project WITH an image renders as a full-width
   *  spotlight card (image beside the text); without one it sits in the grid. */
  image?: Picture;
  /** Shown where "View code" would be when the source can't be linked
   *  (client or employer code) — tells a recruiter why there's no repo link. */
  codeNote?: string;
};

/** An app published on a store (Google Play). */
export type PublishedApp = {
  name: string;
  tagline: string;
  description: string;
  /** Square app icon (rendered at ~60px). */
  icon: string;
  screenshot: Picture;
  storeUrl: string;
  category: string;
  /** Release status line, e.g. "v1.8.1 · updated Dec 2026". */
  release: string;
  /** What the app does for its users. */
  features: string[];
  /** How it's built — the engineering a technical reviewer cares about. */
  engineering: string[];
  tech: string[];
};

export type LabProject = {
  title: string;
  description: string;
  linkLabel: string;
  linkHref: string;
};

export type Service = {
  title: string;
  description: string;
};

export type Testimonial = {
  quote: string;
  author: string;
  role: string;
};

export type ScheduleItem = {
  label: string;
  slots: string;
};

export type SocialLink = {
  label: string;
  href: string;
};

// Icon social buttons shown in the footer. Set href to '#' (or '') to leave a
// button as a not-yet-linked placeholder; paste your real URL to activate it.
export type SocialMedia = {
  platform: 'facebook' | 'instagram' | 'github' | 'youtube';
  href: string;
};

export type HeroContent = {
  name: string;
  role: string;
  tagline: string;
  summary: string;
  introduction: string;
  photo: {
    src: string;
    alt: string;
    gallery?: string[];
    slideshowIntervalMs?: number;
    slideshowFadeMs?: number;
  };
  spotlight: Spotlight[];
  socials?: SocialLink[];
  stats: Stat[];
  metrics?: Metric[];
  availabilityNote: string;
  /** Recruiter documents. Each is optional — a button only renders when set.
   *  Recruiters need files they can open, forward and attach to an ATS record,
   *  so these are served as static files from /public/docs. */
  cvUrl?: string;
  /** Name the CV saves under when downloaded (the URL itself stays stable). */
  cvFileName?: string;
  coverLetterUrl?: string;
};

export type AboutContent = {
  headline: string;
  biography: string[];
  timeline: TimelineItem[];
  values: ValueHighlight[];
  education: Education[];
  languages: Language[];
};

export type SkillsContent = {
  clusters: SkillCluster[];
  toolchain: ToolchainItem[];
  workflows: Workflow[];
  certifications: Credential[];
  strengths: string[];
};

export type ProjectsContent = {
  /** Apps live on Google Play — their own section above "Selected work".
   *  Optional: the section hides when empty. */
  apps?: PublishedApp[];
  /** One-line intro under the apps heading. */
  appsIntro?: string;
  featured: FeaturedProject[];
  labs: LabProject[];
  process: Workflow[];
};

export type ContactContent = {
  email: string;
  location: string;
  availability: string;
  services: Service[];
  /** Optional — omit to hide the testimonials block entirely. */
  testimonials?: Testimonial[];
  /** Downloadable documents a recruiter can forward (CV, cover letter).
   *  Optional — the block hides when empty. */
  documents?: {
    label: string;
    href: string;
    note?: string;
    /** Download as this file name instead of opening in a new tab. */
    download?: string;
  }[];
  socials: SocialLink[];
  schedule: ScheduleItem[];
};

export type PortfolioData = {
  hero: HeroContent;
  about: AboutContent;
  skills: SkillsContent;
  projects: ProjectsContent;
  contact: ContactContent;
  socialMedia: SocialMedia[];
};

// ============================================
// API Response
// ============================================
export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

// ============================================
// Profile
// ============================================
export interface SocialLink {
  platform: string;
  url: string;
  icon: string;
  displayOrder: number;
}

export interface MediaFile {
  url: string;
  publicId: string;
  fileName?: string;
}

export interface Profile {
  _id?: string;
  name: string;
  title: string;
  shortIntro: string;
  email: string;
  phone: string;
  location: string;
  profileImage: MediaFile;
  resumeFile: MediaFile;
  socialLinks: SocialLink[];
}

// ============================================
// Hero
// ============================================
export interface CtaButton {
  text: string;
  link: string;
}

export interface Hero {
  _id?: string;
  heading: string;
  subheading: string;
  description: string;
  primaryCta: CtaButton;
  secondaryCta: CtaButton;
  heroImage: MediaFile;
  techHighlights: string[];
  isActive: boolean;
}

// ============================================
// About
// ============================================
export interface AboutHighlight {
  icon: string;
  title: string;
  description: string;
}

export interface About {
  _id?: string;
  title: string;
  description: string;
  highlights: AboutHighlight[];
  profileImage: MediaFile;
}

// ============================================
// Service
// ============================================
export interface ServiceItem {
  _id?: string;
  title: string;
  description: string;
  icon: string;
  technologies: string[];
  isActive: boolean;
  displayOrder: number;
}

// ============================================
// Skill
// ============================================
export interface Skill {
  name: string;
  icon?: string;
}

export interface SkillCategory {
  _id?: string;
  name: string;
  icon: string;
  skills: Skill[];
  isActive: boolean;
  displayOrder: number;
}

// ============================================
// Experience
// ============================================
export interface Experience {
  _id?: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string;
  responsibilities: string[];
  technologies: string[];
  isActive: boolean;
  displayOrder: number;
}

// ============================================
// Project
// ============================================
export interface ProjectCategory {
  _id?: string;
  name: string;
  slug: string;
  isActive: boolean;
}

export interface GalleryImage {
  url: string;
  publicId: string;
  caption?: string;
}

export interface Project {
  _id?: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  problem: string;
  solution: string;
  features: string[];
  myContribution: string;
  /** Short role title, e.g. "Lead Frontend Developer" */
  role?: string;
  /** Technical challenges and how they were solved */
  challenges?: ProjectChallenge[];
  technologies: string[];
  category: ProjectCategory | null;
  thumbnail: MediaFile;
  gallery: GalleryImage[];
  liveUrl: string;
  githubUrl: string;
  isFeatured: boolean;
  isActive: boolean;
  displayOrder: number;
}

// ============================================
// Testimonial
// ============================================
export interface ProjectChallenge {
  title: string;
  solution: string;
}

export type CredentialType = 'education' | 'certification' | 'achievement';

/** Education, certification or achievement entry */
export interface Credential {
  _id?: string;
  type: CredentialType;
  title: string;
  institution: string;
  location: string;
  startDate: string | null;
  endDate: string | null;
  score: string;
  description: string;
  credentialUrl: string;
  icon: string;
  isActive: boolean;
  displayOrder: number;
}

export interface Testimonial {
  _id?: string;
  clientName: string;
  clientTitle: string;
  content: string;
  rating: number;
  clientImage: MediaFile;
  isActive: boolean;
  displayOrder: number;
}

// ============================================
// Contact
// ============================================
export interface ContactInfo {
  _id?: string;
  email: string;
  phone: string;
  location: string;
  mapUrl?: string;
  availabilityStatus: string;
}

// ============================================
// Inquiry
// ============================================
export interface Inquiry {
  _id?: string;
  name: string;
  email: string;
  projectType: string;
  budgetRange: string;
  message: string;
  status: 'new' | 'contacted' | 'in_progress' | 'completed' | 'archived';
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface InquiryPagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface InquiryListResponse {
  inquiries: Inquiry[];
  pagination: InquiryPagination;
}

// ============================================
// Dashboard
// ============================================
export interface DashboardStats {
  projects: number;
  services: number;
  skills: number;
  experience: number;
  testimonials: number;
  inquiries: {
    total: number;
    new: number;
    contacted: number;
    in_progress: number;
    completed: number;
    archived: number;
  };
  recentInquiries: Inquiry[];
  /** Inquiries per month (oldest first), e.g. { month: '2026-07', count: 3 } */
  inquiryTrend?: { month: string; count: number }[];
  credentials?: number;
}

// ============================================
// Auth
// ============================================
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  admin: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
}

// ============================================
// Media
// ============================================
export interface Media {
  _id?: string;
  url: string;
  publicId: string;
  resourceType: string;
  fileName: string;
  fileType: string;
  size: number;
  folder: string;
  createdAt: string;
}

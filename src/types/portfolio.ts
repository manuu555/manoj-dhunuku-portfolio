export type ProjectCategory = 'Full-Stack' | 'AI / ML' | 'Frontend' | '3D Web';

export type ProjectStatus = 'Active Build' | 'Completed' | 'In Development';

export type ProjectPreviewVariant =
  | 'jobpilot'
  | 'resumebuilder'
  | 'foodvision'
  | 'farmfresh'
  | 'portfolio'
  | 'custom';

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  status: ProjectStatus;
  description: string;
  techStack: string[];
  features: string[];
  liveUrl: string;
  githubUrl: string;
  screenshotUrl: string;
  previewVariant: ProjectPreviewVariant;
  featured: boolean;
  updatedAt: string;
}

export interface ProfileSettings {
  displayName: string;
  title: string;
  availability: string;
  location: string;
  email: string;
  phone: string;
  university: string;
  cgpa: string;
  summary: string;
  githubUrl: string;
  linkedinUrl: string;
  contactEndpoint: string;
  resumePdfUrl: string;
}

export interface SkillGroup {
  id: 'frontend' | 'backend' | 'database' | 'tools';
  label: string;
  summary: string;
  items: {
    name: string;
    role: string;
    context: string;
  }[];
}

export interface TimelineItem {
  id: string;
  kind: 'experience' | 'education' | 'certification';
  title: string;
  organization: string;
  location: string;
  period: string;
  badge: string;
  highlights: string[];
}

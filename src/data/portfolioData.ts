import type {
  ProfileSettings,
  ProjectItem,
  SkillGroup,
  TimelineItem,
} from '../types/portfolio';

export const PERSONAL_INFO = {
  "name": "Dhunuku Manoj",
  "displayName": "Manoj Dhunuku",
  "title": "Full Stack Developer | Software Engineer",
  "careerLevel": "Fresher / Entry-Level Developer",
  "availability": "Open to Opportunities",
  "location": "Chennai, India",
  "email": "manojdhunuku555@gmail.com",
  "phone": "+91 9866693477",
  "degree": "Bachelor of Technology (B.Tech) – Computer Science and Engineering",
  "university": "Dr. M.G.R. Educational and Research Institute",
  "graduationPeriod": "2023 – 2027",
  "cgpa": "8.2/10",
  "intermediate": "87.9%",
  "ssc": "98%",
  "summary": "B.Tech Computer Science student (2027) building responsive React interfaces, RESTful Node.js backends, and practical AI-powered applications with clean architecture and real deployment discipline."
};

export const DEFAULT_PROFILE_SETTINGS: ProfileSettings = {
  "displayName": "Manoj Dhunuku",
  "title": "Full Stack Developer | Software Engineer",
  "availability": "Open to Opportunities",
  "location": "Chennai, India",
  "email": "manojdhunuku555@gmail.com",
  "phone": "+91 9866693477",
  "university": "Dr. M.G.R. Educational and Research Institute",
  "cgpa": "8.2/10",
  "summary": "B.Tech Computer Science student (2027) building responsive React interfaces, RESTful Node.js backends, and practical AI-powered applications with clean architecture and real deployment discipline.",
  "githubUrl": "https://github.com/manuu555",
  "linkedinUrl": "https://www.linkedin.com/in/manoj-dhunuku",
  "contactEndpoint": "",
  "resumePdfUrl": "/Dhunuku_Manoj_Resume.pdf"
};

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    "id": "jobpilot-ai",
    "title": "JobPilot AI",
    "subtitle": "AI Job Discovery & Application Assistant",
    "category": "AI / ML",
    "status": "In Development",
    "description": "An AI-powered job discovery and application workflow assistant built to help entry-level developers surface relevant roles, organize tailored applications, and track submission stages cleanly.",
    "techStack": [
      "React.js",
      "TypeScript",
      "Node.js",
      "Express.js",
      "MongoDB",
      "REST APIs"
    ],
    "features": [
      "Role discovery & skill-alignment filtering tailored for fresher software engineers",
      "Application pipeline board tracking saved, applied, interview, and follow-up stages",
      "Structured resume-to-role tailoring checklist backed by REST API persistence"
    ],
    "liveUrl": "",
    "githubUrl": "",
    "screenshotUrl": "",
    "previewVariant": "jobpilot",
    "featured": true,
    "updatedAt": "2026-12-28"
  },
  {
    "id": "ai-resume-builder",
    "title": "AI Resume Builder",
    "subtitle": "Full-Stack SaaS Application",
    "category": "Full-Stack",
    "status": "Completed",
    "description": "A full-stack resume-building platform featuring 16 templates, a multi-step resume builder, ATS analyzer, and admin panel with Groq LLM content suggestions and Razorpay premium checkout.",
    "techStack": [
      "React.js",
      "Node.js",
      "Express.js",
      "MongoDB",
      "Groq API",
      "Razorpay",
      "JWT",
      "AWS EC2 & S3"
    ],
    "features": [
      "16 customizable resume templates with live multi-step editing and ATS score analyzer",
      "Groq LLM API integration for bullet refinement and role-tailored suggestions",
      "JWT authentication, bcrypt password hashing, RBAC admin panel, and Razorpay billing",
      "Deployed on AWS EC2 & S3 with automated GitHub Actions CI/CD pipelines"
    ],
    "liveUrl": "",
    "githubUrl": "",
    "screenshotUrl": "",
    "previewVariant": "resumebuilder",
    "featured": true,
    "updatedAt": "2026-12-28"
  },
  {
    "id": "food-recognition-calorie",
    "title": "Food Recognition & Calorie Estimation",
    "subtitle": "Computer Vision & Zero-Shot ML Pipeline",
    "category": "AI / ML",
    "status": "Completed",
    "description": "A computer vision pipeline that classifies food imagery and estimates nutritional calorie content by combining a fine-tuned Vision Transformer (ViT) with CLIP zero-shot recognition.",
    "techStack": [
      "Python",
      "Vision Transformer (ViT)",
      "CLIP",
      "Machine Learning"
    ],
    "features": [
      "End-to-end food image classification and portion calorie estimation pipeline",
      "Fine-tuned Vision Transformer model achieving 85% classification accuracy",
      "CLIP-based zero-shot classification handling unseen food categories gracefully"
    ],
    "liveUrl": "",
    "githubUrl": "",
    "screenshotUrl": "",
    "previewVariant": "foodvision",
    "featured": true,
    "updatedAt": "2026-12-28"
  },
  {
    "id": "farmfresh-marketplace",
    "title": "FarmFresh Delivery Platform",
    "subtitle": "Responsive Farm-to-Home Marketplace",
    "category": "Frontend",
    "status": "Completed",
    "description": "A mobile-first farm-to-home produce marketplace supporting structured product browsing, persistent cart management, and end-to-end order tracking across user sessions.",
    "techStack": [
      "React.js",
      "JavaScript",
      "HTML5",
      "CSS3",
      "Bootstrap",
      "Local Storage"
    ],
    "features": [
      "Category product catalog with responsive mobile-first layouts and custom CSS media queries",
      "Persistent shopping cart backed by browser Local Storage across reloads",
      "Clear order tracking workflow built with modular React components"
    ],
    "liveUrl": "",
    "githubUrl": "",
    "screenshotUrl": "",
    "previewVariant": "farmfresh",
    "featured": false,
    "updatedAt": "2026-12-28"
  },
  {
    "id": "personal-developer-portfolio",
    "title": "Personal Developer Portfolio",
    "subtitle": "Interactive 3D Engineering Showcase",
    "category": "3D Web",
    "status": "Active Build",
    "description": "An interactive 3D developer portfolio built with native Three.js shaders, planar reflections, GPU particles, GSAP ScrollTrigger, Framer Motion, and a Hairline isometric architecture diagram.",
    "techStack": [
      "React.js",
      "TypeScript",
      "Three.js",
      "GSAP",
      "Framer Motion",
      "Tailwind CSS"
    ],
    "features": [
      "Interactive Three.js WebGL portrait and helmet visor shader with normal-map relighting and curved 3D showcase screens",
      "Custom Hairline pointer-reactive isometric full-stack layer explorer and planar-reflective 3D exhibits",
      "Dynamic project filtering, interactive modal preview, and dedicated print-ready resume page"
    ],
    "liveUrl": "",
    "githubUrl": "",
    "screenshotUrl": "",
    "previewVariant": "portfolio",
    "featured": true,
    "updatedAt": "2026-12-29"
  }
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'frontend',
    label: 'Frontend',
    summary: 'Component architecture, responsive systems, and interactive interfaces.',
    items: [
      {
        name: 'React.js',
        role: 'UI Architecture',
        context: '10+ reusable components built in internship & SaaS projects',
      },
      {
        name: 'TypeScript',
        role: 'Type-Safe Engineering',
        context: 'Strict interfaces across client state and API contracts',
      },
      {
        name: 'JavaScript',
        role: 'Core Web Runtime',
        context: 'ES2022+, async workflows, DOM & storage management',
      },
      {
        name: 'HTML5 & CSS3',
        role: 'Semantic Layout',
        context: 'Accessible markup, Grid/Flexbox, responsive media queries',
      },
      {
        name: 'Tailwind & Bootstrap',
        role: 'Design Systems',
        context: 'Tokenized utility styling & mobile-first interfaces',
      },
    ],
  },
  {
    id: 'backend',
    label: 'Backend',
    summary: 'RESTful service design, authentication, and AI API integration.',
    items: [
      {
        name: 'Node.js & Express.js',
        role: 'API Runtime',
        context: 'Modular routes, middleware, and server-side business logic',
      },
      {
        name: 'Python',
        role: 'Data & Vision ML',
        context: 'ViT & CLIP pipelines, scripting, and data analytics',
      },
      {
        name: 'REST APIs',
        role: 'Service Integration',
        context: 'Frontend-to-backend integration, Groq LLM & Razorpay APIs',
      },
      {
        name: 'Auth & Security',
        role: 'JWT & RBAC',
        context: 'Role-based access control and bcrypt password hashing',
      },
      {
        name: 'Java',
        role: 'Core CS Language',
        context: 'Object-oriented design & algorithmic problem solving',
      },
    ],
  },
  {
    id: 'database',
    label: 'Database',
    summary: 'Relational schemas and document-oriented persistence.',
    items: [
      {
        name: 'MongoDB',
        role: 'Document Store',
        context: 'Flexible SaaS schemas for templates, users, and application data',
      },
      {
        name: 'SQL & MySQL',
        role: 'Relational Databases',
        context: 'Structured queries, normalization, joins, and DBMS foundations',
      },
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    summary: 'Version control, API verification, cloud delivery, and core CS.',
    items: [
      {
        name: 'Git & GitHub',
        role: 'Version Control & CI/CD',
        context: 'Branch workflows and automated GitHub Actions pipelines',
      },
      {
        name: 'Postman',
        role: 'API Testing',
        context: 'Endpoint verification, payload debugging, and auth inspection',
      },
      {
        name: 'VS Code',
        role: 'Development IDE',
        context: 'TypeScript diagnostics, debugging, and workspace tooling',
      },
      {
        name: 'AWS EC2 & S3',
        role: 'Cloud Deployment',
        context: 'Application hosting and static asset delivery',
      },
    ],
  },
];

export const TIMELINE_ITEMS: TimelineItem[] = [
  {
    id: 'uptoskills-intern',
    kind: 'experience',
    title: 'Web Developer Intern',
    organization: 'UptoSkills',
    location: 'Remote',
    period: 'December 2025 – March 2026',
    badge: 'Internship',
    highlights: [
      'Developed 10+ reusable React.js components for an AI Resume Builder platform, reducing code duplication by 30%.',
      'Improved responsive UI/UX across desktop and mobile viewports using HTML5, CSS3, and Bootstrap.',
      'Integrated REST APIs to connect frontend views with backend services and support dynamic data updates.',
      'Collaborated in Agile development sprints to ship application features and refine user experience.',
    ],
  },
  {
    id: 'mgr-btech',
    kind: 'education',
    title: 'Bachelor of Technology (B.Tech) – Computer Science and Engineering',
    organization: 'Dr. M.G.R. Educational and Research Institute',
    location: 'Chennai, India',
    period: '2023 – 2027',
    badge: 'CGPA 8.2 / 10',
    highlights: [
      'Core foundations in Data Structures and Algorithms, Object-Oriented Programming, DBMS, and SDLC.',
      'Earlier academic record: Intermediate 87.9% · SSC 98%.',
    ],
  },
];

export const CERTIFICATIONS = [
  {
    id: 'nptel-python',
    issuer: 'NPTEL',
    title: 'Data Analytics with Python',
  },
  {
    id: 'iitg-genai',
    issuer: 'IIT Guwahati · Coursera',
    title: 'Programming with Generative AI',
  },
  {
    id: 'ms-frontend',
    issuer: 'Microsoft · Coursera',
    title: 'Foundations of Coding: Front End',
  },
];

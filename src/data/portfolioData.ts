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
  "summary": "B.Tech Computer Science student (2027) with hands-on experience in full-stack web development through an internship and practical projects. Skilled in JavaScript, React.js, Node.js, Express.js, Python, SQL and MongoDB."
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
  "summary": "B.Tech Computer Science student (2027) with hands-on experience in full-stack web development through an internship and practical projects. Skilled in JavaScript, React.js, Node.js, Express.js, Python, SQL and MongoDB.",
  "githubUrl": "https://github.com/manuu555",
  "linkedinUrl": "https://www.linkedin.com/in/manoj-dhunuku",
  "contactEndpoint": "",
  "resumePdfUrl": "/Dhunuku_Manoj_Resume.pdf?v=20261229"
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
    "subtitle": "3D Web Application",
    "category": "3D Web",
    "status": "Completed",
    "description": "A responsive, interactive developer portfolio featuring Three.js 3D scenes, project category filtering, interactive detail modals, client-side routing (/resume), contact workflows, and automated Vercel CI/CD deploys.",
    "techStack": [
      "React.js",
      "TypeScript",
      "Tailwind CSS",
      "Three.js"
    ],
    "features": [
      "Responsive Three.js 3D visuals built with React.js, TypeScript, and Tailwind CSS",
      "Category filtering, detail modals, client-side routing (/resume), and contact form workflow",
      "Deployed on Vercel with SPA routing and automated CI/CD builds synced from GitHub"
    ],
    "liveUrl": "https://manoj-dhunuku-portfolio.vercel.app",
    "githubUrl": "https://github.com/manuu555/manoj-dhunuku-portfolio",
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
    summary: 'Responsive user interfaces, reusable React components, and structured CSS layouts.',
    items: [
      {
        name: 'React.js',
        role: 'UI Components',
        context: 'Developed 10+ reusable components for an AI Resume Builder platform, cutting duplicate code by 30%.',
      },
      {
        name: 'HTML5 & CSS3',
        role: 'Responsive Layouts',
        context: 'Built clean cross-device pages using semantic markup, Flexbox, Grid, and media queries.',
      },
      {
        name: 'Bootstrap & Tailwind',
        role: 'UI Styling',
        context: 'Styled responsive dashboards and mobile-first views cleanly across screens.',
      },
      {
        name: 'TypeScript & JS',
        role: 'Application Logic',
        context: 'Handled state management, client routing, form validation, and async API calls.',
      },
    ],
  },
  {
    id: 'backend',
    label: 'Backend',
    summary: 'RESTful server endpoints, authentication systems, and Python computer vision pipelines.',
    items: [
      {
        name: 'Node.js & Express.js',
        role: 'Server & Routing',
        context: 'Built structured Express routes, API controllers, and server-side request validation.',
      },
      {
        name: 'REST APIs',
        role: 'Data Integration',
        context: 'Connected React frontends to backend endpoints, Groq API, and Razorpay checkout flows.',
      },
      {
        name: 'Python',
        role: 'ML & Data Analytics',
        context: 'Trained Vision Transformer (85% accuracy) and CLIP models for food image calorie estimation.',
      },
      {
        name: 'JWT & RBAC Auth',
        role: 'Security',
        context: 'Implemented JWT sessions, bcrypt password hashing, and role-based admin access.',
      },
      {
        name: 'Java',
        role: 'Core CS',
        context: 'Object-oriented programming, data structures, and algorithmic problem solving.',
      },
    ],
  },
  {
    id: 'database',
    label: 'Database',
    summary: 'Document collections in MongoDB alongside relational schemas and queries in MySQL.',
    items: [
      {
        name: 'MongoDB',
        role: 'NoSQL Database',
        context: 'Stored user profiles, saved applications, and 16 configurable resume templates.',
      },
      {
        name: 'SQL & MySQL',
        role: 'Relational DBMS',
        context: 'Wrote structured SQL queries, normalized tables, joins, and database relationships.',
      },
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    summary: 'Daily Git workflows, API debugging in Postman, Agile sprints, and cloud hosting.',
    items: [
      {
        name: 'Git & GitHub',
        role: 'Version Control & CI/CD',
        context: 'Managed branches, commits, pull requests, and automated GitHub Actions workflows.',
      },
      {
        name: 'Postman & VS Code',
        role: 'Testing & Debugging',
        context: 'Verified API endpoints, headers, and TypeScript types cleanly during development.',
      },
      {
        name: 'SDLC & Agile',
        role: 'Delivery Process',
        context: 'Collaborated in remote sprints to ship tested features and UI improvements on schedule.',
      },
      {
        name: 'AWS EC2 & Vercel',
        role: 'Deployment',
        context: 'Deployed SaaS workloads on AWS EC2/S3 and responsive frontend builds on Vercel.',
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

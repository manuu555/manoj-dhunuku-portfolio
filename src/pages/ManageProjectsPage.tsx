import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CloudUpload,
  Download,
  ExternalLink,
  FolderPlus,
  Github,
  Link2,
  Pencil,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { usePortfolio, type ProjectInput } from '../store/PortfolioContext';
import { ProjectsStage3D } from '../components/ProjectsStage3D';
import type {
  ProfileSettings,
  ProjectCategory,
  ProjectItem,
  ProjectPreviewVariant,
  ProjectStatus,
} from '../types/portfolio';

const EMPTY_FORM: ProjectInput = {
  title: '',
  subtitle: '',
  category: 'Full-Stack',
  status: 'Completed',
  description: '',
  techStack: ['React.js', 'TypeScript'],
  features: [''],
  liveUrl: '',
  githubUrl: '',
  screenshotUrl: '',
  previewVariant: 'custom',
  featured: true,
};

function isValidOptionalUrl(value: string): boolean {
  if (!value.trim()) return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidContactTarget(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (isValidOptionalUrl(trimmed)) return true;
  return /^[a-zA-Z0-9-]{20,}$/.test(trimmed);
}

export function ManageProjectsPage() {
  const {
    projects,
    profile,
    addProject,
    updateProject,
    deleteProject,
    resetProjects,
    importProjects,
    updateProfile,
    resetProfile,
    publishToSource,
  } = usePortfolio();

  const { hash } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const editParam = searchParams.get('edit');
  const formRef = useRef<HTMLFormElement>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState(EMPTY_FORM.title);
  const [subtitle, setSubtitle] = useState(EMPTY_FORM.subtitle);
  const [category, setCategory] = useState<ProjectCategory>(EMPTY_FORM.category);
  const [status, setStatus] = useState<ProjectStatus>(EMPTY_FORM.status);
  const [description, setDescription] = useState(EMPTY_FORM.description);
  const [techInput, setTechInput] = useState('React.js, TypeScript');
  const [featuresInput, setFeaturesInput] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [previewVariant, setPreviewVariant] = useState<ProjectPreviewVariant>('custom');
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [roleTitle, setRoleTitle] = useState(profile.title);
  const [availability, setAvailability] = useState(profile.availability);
  const [locationText, setLocationText] = useState(profile.location);
  const [emailAddress, setEmailAddress] = useState(profile.email);
  const [phoneText, setPhoneText] = useState(profile.phone);
  const [universityText, setUniversityText] = useState(profile.university);
  const [cgpaText, setCgpaText] = useState(profile.cgpa);
  const [summaryText, setSummaryText] = useState(profile.summary);
  const [githubProfile, setGithubProfile] = useState(profile.githubUrl);
  const [linkedinProfile, setLinkedinProfile] = useState(profile.linkedinUrl);
  const [contactEndpoint, setContactEndpoint] = useState(profile.contactEndpoint);
  const [resumePdfUrl, setResumePdfUrl] = useState(profile.resumePdfUrl);
  const [profileNotice, setProfileNotice] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [publishNotice, setPublishNotice] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDisplayName(profile.displayName);
    setRoleTitle(profile.title);
    setAvailability(profile.availability);
    setLocationText(profile.location);
    setEmailAddress(profile.email);
    setPhoneText(profile.phone);
    setUniversityText(profile.university);
    setCgpaText(profile.cgpa);
    setSummaryText(profile.summary);
    setGithubProfile(profile.githubUrl);
    setLinkedinProfile(profile.linkedinUrl);
    setContactEndpoint(profile.contactEndpoint);
    setResumePdfUrl(profile.resumePdfUrl);
  }, [profile]);

  const loadIntoForm = (project: ProjectItem) => {
    setEditingId(project.id);
    setTitle(project.title);
    setSubtitle(project.subtitle);
    setCategory(project.category);
    setStatus(project.status);
    setDescription(project.description);
    setTechInput(project.techStack.join(', '));
    setFeaturesInput(project.features.join('\n'));
    setLiveUrl(project.liveUrl);
    setGithubUrl(project.githubUrl);
    setScreenshotUrl(project.screenshotUrl);
    setPreviewVariant(project.previewVariant);
    setFormError('');
    setNotice('');
  };

  useEffect(() => {
    if (!editParam) return;
    const target = projects.find((p) => p.id === editParam);
    if (target) loadIntoForm(target);
  }, [editParam, projects]);

  useEffect(() => {
    if (!hash) return;
    const id = hash.slice(1);
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hash]);

  const clearForm = () => {
    setEditingId(null);
    setTitle('');
    setSubtitle('');
    setCategory('Full-Stack');
    setStatus('Completed');
    setDescription('');
    setTechInput('React.js, TypeScript');
    setFeaturesInput('');
    setLiveUrl('');
    setGithubUrl('');
    setScreenshotUrl('');
    setPreviewVariant('custom');
    setFormError('');
    if (editParam) {
      searchParams.delete('edit');
      setSearchParams(searchParams, { replace: true });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1000;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setScreenshotUrl(canvas.toDataURL('image/webp', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setNotice('');

    if (title.trim().length < 2) {
      setFormError('Project name is required.');
      return;
    }
    if (description.trim().length < 10) {
      setFormError('Add a concise project description (at least 10 characters).');
      return;
    }
    if (!isValidOptionalUrl(liveUrl)) {
      setFormError('Live deployment URL must start with http:// or https://.');
      return;
    }
    if (!isValidOptionalUrl(githubUrl)) {
      setFormError('GitHub repository URL must start with http:// or https://.');
      return;
    }

    const techStack = techInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const features = featuresInput
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: ProjectInput = {
      title: title.trim(),
      subtitle: subtitle.trim() || `${category} Application`,
      category,
      status,
      description: description.trim(),
      techStack: techStack.length ? techStack : ['React.js'],
      features: features.length ? features : [description.trim()],
      liveUrl: liveUrl.trim(),
      githubUrl: githubUrl.trim(),
      screenshotUrl: screenshotUrl.trim(),
      previewVariant,
      featured: true,
    };

    if (editingId) {
      updateProject(editingId, payload);
      setNotice(`Updated "${payload.title}".`);
      clearForm();
    } else {
      addProject(payload);
      setNotice(`Added "${payload.title}" to Selected Work.`);
      clearForm();
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(projects, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dhunuku-manoj-projects.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed) || parsed.length === 0) {
          setFormError('JSON must contain a non-empty array of projects.');
          return;
        }
        importProjects(parsed);
        setNotice(`Imported ${parsed.length} projects.`);
      } catch {
        setFormError('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const buildValidatedProfile = (): ProfileSettings | null => {
    if (displayName.trim().length < 2) {
      setProfileNotice('Display name must be at least 2 characters.');
      return null;
    }
    if (!locationText.trim()) {
      setProfileNotice('Location is required.');
      return null;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress.trim())) {
      setProfileNotice('Enter a valid email address.');
      return null;
    }
    if (!isValidOptionalUrl(githubProfile) || !isValidOptionalUrl(linkedinProfile)) {
      setProfileNotice('GitHub and LinkedIn links must start with http:// or https://.');
      return null;
    }
    if (!isValidContactTarget(contactEndpoint)) {
      setProfileNotice(
        'Enter an http(s) endpoint URL (e.g. Formspree) or a Web3Forms access key.',
      );
      return null;
    }
    return {
      displayName: displayName.trim(),
      title: roleTitle.trim() || profile.title,
      availability: availability.trim() || profile.availability,
      location: locationText.trim(),
      email: emailAddress.trim(),
      phone: phoneText.trim() || profile.phone,
      university: universityText.trim() || profile.university,
      cgpa: cgpaText.trim() || profile.cgpa,
      summary: summaryText.trim() || profile.summary,
      githubUrl: githubProfile.trim(),
      linkedinUrl: linkedinProfile.trim(),
      contactEndpoint: contactEndpoint.trim(),
      resumePdfUrl: resumePdfUrl.trim() || '/Dhunuku_Manoj_Resume.pdf',
    };
  };

  const handlePublishSource = async (overrideProfile?: ProfileSettings) => {
    setPublishNotice(null);
    setPublishing(true);
    const result = await publishToSource(projects, overrideProfile ?? profile);
    setPublishing(false);
    if (result.ok) {
      setPublishNotice({
        kind: 'success',
        text: 'Published projects and profile directly to src/data/portfolioData.ts. Ready to build and share publicly.',
      });
    } else {
      setPublishNotice({
        kind: 'error',
        text: result.error || 'Could not write to src/data/portfolioData.ts.',
      });
    }
  };

  const handleProfileSave = async (e: React.FormEvent, shouldPublish = false) => {
    e.preventDefault();
    setProfileNotice('');
    const nextProfile = buildValidatedProfile();
    if (!nextProfile) return;
    updateProfile(nextProfile);
    if (shouldPublish) {
      await handlePublishSource(nextProfile);
      setProfileNotice('Saved and published to site code.');
    } else {
      setProfileNotice('Saved locally. Click Publish to Site Code to update public builds.');
    }
  };

  return (
    <main id="main-content" className="relative pb-16 pt-24 text-ink md:pb-20 md:pt-28">
      <div className="container-shell">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-8">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/#projects"
                className="inline-flex items-center gap-2 text-sm font-medium text-accent no-underline hover:underline"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
                <span>Back to Portfolio</span>
              </Link>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-[11px] font-medium text-accent">
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.7} />
                <span>Owner Studio (Hidden in Public Build)</span>
              </span>
            </div>
            <h1
              className="mt-3 text-ink"
              style={{
                fontSize: 'var(--text-display-s)',
                lineHeight: 1.06,
                letterSpacing: '-0.025em',
                fontWeight: 500,
              }}
            >
              Project &amp; Owner Studio
            </h1>
            <p className="mt-2 max-w-[64ch] text-sm text-ink-secondary md:text-base">
              Add or remove projects, update location, contact email, and deployment links.
              Recruiters viewing your public site never see these controls; click Publish to
              Site Code to bake changes into your deployable source.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={publishing}
              onClick={() => {
                const candidate = buildValidatedProfile();
                if (candidate) {
                  updateProfile(candidate);
                  void handlePublishSource(candidate);
                } else {
                  void handlePublishSource();
                }
              }}
              className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-full bg-accent px-4 py-2 text-xs font-semibold text-accent-ink transition-colors duration-200 hover:bg-accent-hover disabled:opacity-60"
            >
              <CloudUpload className="h-4 w-4" strokeWidth={1.7} />
              <span>{publishing ? 'Publishing...' : 'Publish to Site Code'}</span>
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-ink/15 bg-paper-sheet px-3.5 py-2 text-xs font-medium text-ink hover:border-ink"
            >
              <Download className="h-3.5 w-3.5 text-accent" strokeWidth={1.6} />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-ink/15 bg-paper-sheet px-3.5 py-2 text-xs font-medium text-ink hover:border-ink"
            >
              <Upload className="h-3.5 w-3.5 text-accent" strokeWidth={1.6} />
              <span>Import JSON</span>
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => {
                resetProjects();
                clearForm();
                setNotice('Restored default projects.');
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-ink/15 bg-paper-sheet px-3.5 py-2 text-xs font-medium text-ink-secondary hover:border-ink hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Reset Defaults</span>
            </button>
          </div>
        </div>

        {publishNotice && (
          <div
            role="status"
            className={`mt-6 rounded-2xl border px-5 py-3.5 text-sm font-medium ${
              publishNotice.kind === 'success'
                ? 'border-accent/35 bg-accent/10 text-ink'
                : 'border-danger/35 bg-danger/10 text-danger'
            }`}
          >
            {publishNotice.text}
          </div>
        )}

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Add / Edit Project Form */}
          <section aria-labelledby="project-form-heading" className="lg:col-span-5">
            <form
              ref={formRef}
              onSubmit={handleProjectSubmit}
              className="rounded-[1.5rem] border border-ink/12 bg-paper-sheet p-6"
              style={{ boxShadow: 'var(--shadow-sheet)' }}
            >
              <div className="flex items-center justify-between gap-3 border-b border-ink/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <FolderPlus className="h-5 w-5 text-accent" strokeWidth={1.6} />
                  <h2 id="project-form-heading" className="text-xl font-medium text-ink">
                    {editingId ? 'Edit Project' : 'Add Project'}
                  </h2>
                </div>
                {editingId && (
                  <button
                    type="button"
                    onClick={clearForm}
                    className="rounded-lg border border-ink/15 px-3 py-1 text-xs font-medium text-ink-secondary hover:border-ink hover:text-ink"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <label htmlFor="proj-title" className="block text-sm font-medium text-ink">
                    Project Name
                  </label>
                  <input
                    id="proj-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. CloudDeploy Monitor"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3.5 text-sm text-ink placeholder:text-muted"
                  />
                </div>

                <div>
                  <label htmlFor="proj-subtitle" className="block text-sm font-medium text-ink">
                    Role / Subtitle
                  </label>
                  <input
                    id="proj-subtitle"
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g. Full-Stack SaaS Application"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3.5 text-sm text-ink placeholder:text-muted"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="proj-category" className="block text-sm font-medium text-ink">
                      Category
                    </label>
                    <select
                      id="proj-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3 text-sm text-ink"
                    >
                      <option value="Full-Stack">Full-Stack</option>
                      <option value="AI / ML">AI / ML</option>
                      <option value="Frontend">Frontend</option>
                      <option value="3D Web">3D Web</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="proj-status" className="block text-sm font-medium text-ink">
                      Status
                    </label>
                    <select
                      id="proj-status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3 text-sm text-ink"
                    >
                      <option value="Completed">Completed</option>
                      <option value="In Development">In Development</option>
                      <option value="Active Build">Active Build</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="proj-live" className="block text-sm font-medium text-ink">
                    Live Deployment URL
                  </label>
                  <input
                    id="proj-live"
                    type="url"
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    placeholder="https://your-live-deployment.vercel.app"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3.5 font-mono text-xs text-ink placeholder:text-muted"
                  />
                </div>

                <div>
                  <label htmlFor="proj-github" className="block text-sm font-medium text-ink">
                    GitHub Repository URL
                  </label>
                  <input
                    id="proj-github"
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/username/repository"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3.5 font-mono text-xs text-ink placeholder:text-muted"
                  />
                </div>

                <div>
                  <label htmlFor="proj-desc" className="block text-sm font-medium text-ink">
                    Description
                  </label>
                  <textarea
                    id="proj-desc"
                    rows={3}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Concise summary of what the application builds and solves"
                    className="mt-1.5 w-full rounded-lg border border-ink/15 bg-paper p-3 text-sm text-ink placeholder:text-muted"
                  />
                </div>

                <div>
                  <label htmlFor="proj-stack" className="block text-sm font-medium text-ink">
                    Technology Stack (comma separated)
                  </label>
                  <input
                    id="proj-stack"
                    type="text"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    placeholder="React.js, TypeScript, Node.js, MongoDB"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3.5 text-sm text-ink placeholder:text-muted"
                  />
                </div>

                <div>
                  <label htmlFor="proj-features" className="block text-sm font-medium text-ink">
                    Key Features (one per line)
                  </label>
                  <textarea
                    id="proj-features"
                    rows={3}
                    value={featuresInput}
                    onChange={(e) => setFeaturesInput(e.target.value)}
                    placeholder="JWT authentication and RBAC&#10;Responsive React component architecture"
                    className="mt-1.5 w-full rounded-lg border border-ink/15 bg-paper p-3 text-sm text-ink placeholder:text-muted"
                  />
                </div>

                <div>
                  <label htmlFor="proj-variant" className="block text-sm font-medium text-ink">
                    3D Stage Sculpture Mode
                  </label>
                  <select
                    id="proj-variant"
                    value={previewVariant}
                    onChange={(e) => setPreviewVariant(e.target.value as ProjectPreviewVariant)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3 text-sm text-ink"
                  >
                    <option value="custom">Auto-Generate from Category &amp; Stack</option>
                    <option value="jobpilot">Preset: JobPilot Triple Monolith</option>
                    <option value="resumebuilder">Preset: Resume Layered Sheets</option>
                    <option value="foodvision">Preset: Neural Vision Lattice</option>
                    <option value="farmfresh">Preset: Logistics Prism &amp; Ring</option>
                    <option value="portfolio">Preset: Gyroscope Octahedron</option>
                  </select>
                </div>

                {!screenshotUrl.trim() && (
                  <div className="rounded-xl bg-slate-stage p-3.5 text-slate-ink">
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="text-slate-signal">Live 3D Object Preview</span>
                      <span className="text-slate-muted">
                        {previewVariant === 'custom' ? `Auto (${category})` : previewVariant}
                      </span>
                    </div>
                    <ProjectsStage3D
                      variant={previewVariant}
                      projectTitle={title || 'New Project'}
                      projectCategory={category}
                      techStack={techInput
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)}
                      className="relative mt-1 h-40 w-full"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="proj-img" className="block text-sm font-medium text-ink">
                    Screenshot URL or Upload Image (Optional)
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      id="proj-img"
                      type="text"
                      value={screenshotUrl}
                      onChange={(e) => setScreenshotUrl(e.target.value)}
                      placeholder="https://... or upload below"
                      className="min-h-[44px] flex-1 rounded-lg border border-ink/15 bg-paper px-3 text-xs text-ink placeholder:text-muted"
                    />
                    <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-ink/15 bg-paper px-3.5 text-xs font-medium text-ink hover:border-ink">
                      <Upload className="h-3.5 w-3.5 text-accent" strokeWidth={1.6} />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {formError && (
                  <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 p-3 text-xs text-danger-soft">
                    {formError}
                  </p>
                )}
                {notice && (
                  <p role="status" className="rounded-lg border border-accent/30 bg-accent/10 p-3 text-xs text-ink">
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
                >
                  <Save className="h-4 w-4" strokeWidth={1.6} />
                  <span>{editingId ? 'Save Project Changes' : 'Add Project to Portfolio'}</span>
                </button>
              </div>
            </form>
          </section>

          {/* Existing Projects List + Profile Links */}
          <div className="space-y-8 lg:col-span-7">
            <section
              aria-labelledby="saved-projects-heading"
              className="rounded-[1.5rem] border border-ink/12 bg-paper-sheet p-6"
              style={{ boxShadow: 'var(--shadow-sheet)' }}
            >
              <div className="flex items-center justify-between gap-2 border-b border-ink/10 pb-4">
                <h2 id="saved-projects-heading" className="text-xl font-medium text-ink">
                  Portfolio Projects ({projects.length})
                </h2>
                <span className="font-mono text-xs text-muted">Edit links or remove anytime</span>
              </div>

              <div className="mt-4 divide-y divide-ink/10">
                {projects.map((proj) => {
                  const isEditing = editingId === proj.id;
                  const confirmingDelete = confirmDeleteId === proj.id;
                  return (
                    <article
                      key={proj.id}
                      className={`py-4 first:pt-2 last:pb-2 transition-colors duration-150 ${
                        isEditing ? 'bg-surface px-3 rounded-xl' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-2.5">
                            <h3 className="text-base font-medium text-ink">
                              {proj.title}
                            </h3>
                            <span className="font-mono text-xs text-accent">
                              {proj.category}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-muted">{proj.subtitle}</p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              loadIntoForm(proj);
                              formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-ink/15 bg-paper px-3 py-1.5 text-xs font-medium text-ink hover:border-ink"
                          >
                            <Pencil className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
                            <span>Edit</span>
                          </button>

                          {confirmingDelete ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteProject(proj.id);
                                  if (editingId === proj.id) clearForm();
                                  setConfirmDeleteId(null);
                                }}
                                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-danger px-2.5 py-1.5 text-xs font-medium text-paper-sheet"
                              >
                                <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                                <span>Confirm</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="min-h-[36px] rounded-lg border border-ink/15 px-2.5 py-1.5 text-xs text-ink-secondary"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(proj.id)}
                              aria-label={`Delete ${proj.title}`}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-ink/12 px-3 py-1.5 text-xs text-danger hover:border-danger"
                            >
                              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-4 font-mono text-xs">
                        {proj.liveUrl ? (
                          <a
                            href={proj.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-accent no-underline hover:underline"
                          >
                            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                            <span>Live URL set</span>
                          </a>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-muted">
                            <Link2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                            <span>No live deployment URL yet</span>
                          </span>
                        )}

                        {proj.githubUrl ? (
                          <a
                            href={proj.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-accent no-underline hover:underline"
                          >
                            <Github className="h-3.5 w-3.5" strokeWidth={1.5} />
                            <span>GitHub URL set</span>
                          </a>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-muted">
                            <Github className="h-3.5 w-3.5" strokeWidth={1.5} />
                            <span>No GitHub URL yet</span>
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Profile & Contact Endpoint Settings */}
            <section
              id="profile"
              aria-labelledby="profile-settings-heading"
              className="rounded-[1.5rem] border border-ink/12 bg-paper-sheet p-6"
              style={{ boxShadow: 'var(--shadow-sheet)' }}
            >
              <div className="flex items-center justify-between gap-2 border-b border-ink/10 pb-4">
                <div>
                  <h2 id="profile-settings-heading" className="text-xl font-medium text-ink">
                    Owner Profile, Location &amp; External Links
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Updates Hero HUD, About, Contact, Footer, and Interactive Resume everywhere.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetProfile();
                    setProfileNotice('Reset profile settings to defaults.');
                  }}
                  className="text-xs text-muted hover:text-ink"
                >
                  Reset
                </button>
              </div>

              <form onSubmit={(e) => void handleProfileSave(e, false)} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="prof-name" className="block text-sm font-medium text-ink">
                    Display Name
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3.5 text-sm text-ink placeholder:text-muted"
                  />
                </div>

                <div>
                  <label htmlFor="prof-title" className="block text-sm font-medium text-ink">
                    Professional Title
                  </label>
                  <input
                    id="prof-title"
                    type="text"
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3.5 text-sm text-ink placeholder:text-muted"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="prof-availability" className="block text-sm font-medium text-ink">
                    Hero Availability Badge
                  </label>
                  <input
                    id="prof-availability"
                    type="text"
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3.5 text-sm text-ink placeholder:text-muted"
                  />
                </div>

                <div>
                  <label htmlFor="prof-location" className="block text-sm font-medium text-ink">
                    Location (City / Country)
                  </label>
                  <input
                    id="prof-location"
                    type="text"
                    required
                    value={locationText}
                    onChange={(e) => setLocationText(e.target.value)}
                    placeholder="Chennai, India"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3.5 text-sm text-ink placeholder:text-muted"
                  />
                </div>

                <div>
                  <label htmlFor="prof-email" className="block text-sm font-medium text-ink">
                    Direct Contact Email
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    required
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3.5 font-mono text-xs text-ink placeholder:text-muted"
                  />
                </div>

                <div>
                  <label htmlFor="prof-phone" className="block text-sm font-medium text-ink">
                    Phone Number
                  </label>
                  <input
                    id="prof-phone"
                    type="tel"
                    value={phoneText}
                    onChange={(e) => setPhoneText(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3.5 font-mono text-xs text-ink placeholder:text-muted"
                  />
                </div>

                <div>
                  <label htmlFor="prof-cgpa" className="block text-sm font-medium text-ink">
                    CGPA
                  </label>
                  <input
                    id="prof-cgpa"
                    type="text"
                    value={cgpaText}
                    onChange={(e) => setCgpaText(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3.5 font-mono text-xs text-ink placeholder:text-muted"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="prof-university" className="block text-sm font-medium text-ink">
                    University / Institution
                  </label>
                  <input
                    id="prof-university"
                    type="text"
                    value={universityText}
                    onChange={(e) => setUniversityText(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3.5 text-sm text-ink placeholder:text-muted"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="prof-summary" className="block text-sm font-medium text-ink">
                    Resume Summary
                  </label>
                  <textarea
                    id="prof-summary"
                    rows={3}
                    value={summaryText}
                    onChange={(e) => setSummaryText(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-ink/15 bg-paper p-3.5 text-sm text-ink placeholder:text-muted"
                  />
                </div>

                <div>
                  <label htmlFor="prof-github" className="block text-sm font-medium text-ink">
                    GitHub Profile URL
                  </label>
                  <input
                    id="prof-github"
                    type="url"
                    value={githubProfile}
                    onChange={(e) => setGithubProfile(e.target.value)}
                    placeholder="https://github.com/your-username"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3.5 font-mono text-xs text-ink placeholder:text-muted"
                  />
                </div>

                <div>
                  <label htmlFor="prof-linkedin" className="block text-sm font-medium text-ink">
                    LinkedIn Profile URL
                  </label>
                  <input
                    id="prof-linkedin"
                    type="url"
                    value={linkedinProfile}
                    onChange={(e) => setLinkedinProfile(e.target.value)}
                    placeholder="https://www.linkedin.com/in/your-handle"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3.5 font-mono text-xs text-ink placeholder:text-muted"
                  />
                </div>

                <div>
                  <label htmlFor="prof-endpoint" className="block text-sm font-medium text-ink">
                    Contact Endpoint URL or Web3Forms Key
                  </label>
                  <input
                    id="prof-endpoint"
                    type="text"
                    value={contactEndpoint}
                    onChange={(e) => setContactEndpoint(e.target.value)}
                    placeholder="Web3Forms access key or https://formspree.io/f/..."
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3.5 font-mono text-xs text-ink placeholder:text-muted"
                  />
                </div>

                <div>
                  <label htmlFor="prof-resume" className="block text-sm font-medium text-ink">
                    Resume PDF Path or URL
                  </label>
                  <input
                    id="prof-resume"
                    type="text"
                    value={resumePdfUrl}
                    onChange={(e) => setResumePdfUrl(e.target.value)}
                    placeholder="/Dhunuku_Manoj_Resume.pdf"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-ink/15 bg-paper px-3.5 font-mono text-xs text-ink placeholder:text-muted"
                  />
                </div>

                <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full border border-ink/20 bg-paper px-5 py-2 text-sm font-medium text-ink hover:border-ink"
                    >
                      <Save className="h-4 w-4 text-accent" strokeWidth={1.6} />
                      <span>Save Preview Only</span>
                    </button>
                    <button
                      type="button"
                      disabled={publishing}
                      onClick={(e) => void handleProfileSave(e, true)}
                      className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-2 text-sm font-semibold text-accent-ink hover:bg-accent-hover disabled:opacity-60"
                    >
                      <CloudUpload className="h-4 w-4" strokeWidth={1.6} />
                      <span>Save &amp; Publish</span>
                    </button>
                  </div>
                  {profileNotice && (
                    <span role="status" className="text-xs text-accent">
                      {profileNotice}
                    </span>
                  )}
                </div>
              </form>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

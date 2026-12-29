import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const PORTFOLIO_DATA_PATH = path.resolve(ROOT_DIR, 'src/data/portfolioData.ts');

function ownerStudioSyncPlugin(): Plugin {
  return {
    name: 'owner-studio-sync',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__owner-sync', async (req, res, next) => {
        if (req.method !== 'POST') {
          next();
          return;
        }

        const remote = req.socket.remoteAddress ?? '';
        const isLoopback =
          remote === '127.0.0.1' ||
          remote === '::1' ||
          remote === '::ffff:127.0.0.1';
        if (!isLoopback) {
          res.statusCode = 403;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: 'Loopback access only' }));
          return;
        }

        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          }
          const rawBody = Buffer.concat(chunks).toString('utf8');
          const parsed = JSON.parse(rawBody) as {
            projects?: unknown[];
            profile?: Record<string, string>;
          };

          if (!parsed || !Array.isArray(parsed.projects) || !parsed.profile) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: 'Invalid payload' }));
            return;
          }

          const currentFile = await fs.readFile(PORTFOLIO_DATA_PATH, 'utf8');
          const marker = 'export const SKILL_GROUPS: SkillGroup[] = [';
          const markerIdx = currentFile.indexOf(marker);
          if (markerIdx === -1) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: 'Unable to locate SKILL_GROUPS boundary' }));
            return;
          }

          const p = parsed.profile;
          const personalInfoObj = {
            name: 'Dhunuku Manoj',
            displayName: String(p.displayName || 'Manoj Dhunuku'),
            title: String(p.title || 'Full Stack Developer | Software Engineer'),
            careerLevel: 'Fresher / Entry-Level Developer',
            availability: String(p.availability || 'Open to Opportunities'),
            location: String(p.location || 'Chennai, India'),
            email: String(p.email || 'manojdhunuku555@gmail.com'),
            phone: String(p.phone || '+91 9866693477'),
            degree: 'Bachelor of Technology (B.Tech) – Computer Science and Engineering',
            university: String(p.university || 'Dr. M.G.R. Educational and Research Institute'),
            graduationPeriod: '2023 – 2027',
            cgpa: String(p.cgpa || '8.2/10'),
            intermediate: '87.9%',
            ssc: '98%',
            summary: String(p.summary || ''),
          };

          const profileSettingsObj = {
            displayName: personalInfoObj.displayName,
            title: personalInfoObj.title,
            availability: personalInfoObj.availability,
            location: personalInfoObj.location,
            email: personalInfoObj.email,
            phone: personalInfoObj.phone,
            university: personalInfoObj.university,
            cgpa: personalInfoObj.cgpa,
            summary: personalInfoObj.summary,
            githubUrl: String(p.githubUrl || ''),
            linkedinUrl: String(p.linkedinUrl || ''),
            contactEndpoint: String(p.contactEndpoint || ''),
            resumePdfUrl: String(p.resumePdfUrl || '/Dhunuku_Manoj_Resume.pdf'),
          };

          const headerBlock = [
            'import type {',
            '  ProfileSettings,',
            '  ProjectItem,',
            '  SkillGroup,',
            '  TimelineItem,',
            "} from '../types/portfolio';",
            '',
            `export const PERSONAL_INFO = ${JSON.stringify(personalInfoObj, null, 2)};`,
            '',
            `export const DEFAULT_PROFILE_SETTINGS: ProfileSettings = ${JSON.stringify(profileSettingsObj, null, 2)};`,
            '',
            `export const DEFAULT_PROJECTS: ProjectItem[] = ${JSON.stringify(parsed.projects, null, 2)};`,
            '',
          ].join('\n');

          const nextContent = `${headerBlock}\n${currentFile.slice(markerIdx)}`;
          await fs.writeFile(PORTFOLIO_DATA_PATH, nextContent, 'utf8');

          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true }));
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              ok: false,
              error: err instanceof Error ? err.message : 'Write failed',
            }),
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), ownerStudioSyncPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three', '@react-three/fiber', '@react-three/drei'],
          motion: ['framer-motion', 'gsap'],
        },
      },
    },
  },
});

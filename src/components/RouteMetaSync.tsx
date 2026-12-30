import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_ORIGIN = 'https://manoj-dhunuku-portfolio.vercel.app';
const INDEX_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
const NOINDEX_ROBOTS = 'noindex, nofollow';

interface RouteMeta {
  title: string;
  description: string;
  robots: string;
  canonical: string | null;
  ogUrl: string;
}

const ROUTE_META: Record<string, RouteMeta> = {
  '/': {
    title: 'Manoj Dhunuku | Full Stack & AI Developer Portfolio',
    description:
      'Official portfolio of Manoj Dhunuku (Dhunuku Manoj), Full Stack & AI Developer in Chennai building React, TypeScript, Node.js, Python, and 3D web apps.',
    robots: INDEX_ROBOTS,
    canonical: `${SITE_ORIGIN}/`,
    ogUrl: `${SITE_ORIGIN}/`,
  },
  '/resume': {
    title: 'Resume | Manoj Dhunuku — Full Stack & AI Developer',
    description:
      'Official resume of Manoj Dhunuku (Dhunuku Manoj), B.Tech Computer Science student and Full Stack Developer skilled in React.js, TypeScript, Node.js, Python, SQL, and MongoDB.',
    robots: INDEX_ROBOTS,
    canonical: `${SITE_ORIGIN}/resume`,
    ogUrl: `${SITE_ORIGIN}/resume`,
  },
};

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function syncCanonical(href: string | null): void {
  const existing = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!href) {
    existing?.remove();
    return;
  }
  if (existing) {
    existing.setAttribute('href', href);
    return;
  }
  const link = document.createElement('link');
  link.setAttribute('rel', 'canonical');
  link.setAttribute('href', href);
  document.head.appendChild(link);
}

export function RouteMetaSync() {
  const { pathname } = useLocation();

  useEffect(() => {
    const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
    const meta: RouteMeta = ROUTE_META[normalizedPath] ?? {
      title: 'Page Not Found | Manoj Dhunuku',
      description:
        'Requested route not found on the official portfolio of Manoj Dhunuku (Dhunuku Manoj).',
      robots: NOINDEX_ROBOTS,
      canonical: null,
      ogUrl: `${SITE_ORIGIN}${pathname}`,
    };

    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertMeta('name', 'robots', meta.robots);
    upsertMeta('name', 'googlebot', meta.robots);
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', meta.ogUrl);
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertMeta('name', 'twitter:url', meta.ogUrl);
    syncCanonical(meta.canonical);
  }, [pathname]);

  return null;
}

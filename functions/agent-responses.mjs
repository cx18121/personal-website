import { ABOUT, PROJECTS, TRAVELS, WRITING } from '../data.js';

const STATIC_PAGE_ROUTES = new Set([
  '/',
  '/about',
  '/projects',
  '/writing',
  '/contact',
  '/travels',
  '/theme',
  '/help',
]);

const PROJECT_BY_NAME = new Map(PROJECTS.map((p) => [p.name, p]));
const TRAVEL_BY_NAME = new Map(TRAVELS.map((t) => [t.name, t]));

export function normalizePath(pathname) {
  if (typeof pathname !== 'string' || pathname === '') return '/';
  return pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

export function isKnownPageRoute(pathname) {
  const p = normalizePath(pathname);
  if (STATIC_PAGE_ROUTES.has(p)) return true;
  const projMatch = p.match(/^\/projects\/([^/]+)$/);
  if (projMatch) return PROJECT_BY_NAME.has(projMatch[1]);
  const travMatch = p.match(/^\/travels\/([^/]+)$/);
  if (travMatch) return TRAVEL_BY_NAME.has(travMatch[1]);
  return false;
}

export function wantsMarkdown(acceptHeader) {
  if (!acceptHeader || typeof acceptHeader !== 'string') return false;
  let mdQ = -1;
  let htmlQ = -1;
  for (const part of acceptHeader.split(',')) {
    const [rawType, ...params] = part.trim().split(';').map((s) => s.trim());
    const type = rawType.toLowerCase();
    let q = 1;
    for (const param of params) {
      const m = param.match(/^q=([0-9.]+)$/i);
      if (m) {
        const parsed = Number(m[1]);
        if (Number.isFinite(parsed)) q = parsed;
      }
    }
    if (type === 'text/markdown' || type === 'text/x-markdown') {
      if (q > mdQ) mdQ = q;
    } else if (type === 'text/html' || type === 'application/xhtml+xml') {
      if (q > htmlQ) htmlQ = q;
    }
  }
  return mdQ > 0 && mdQ >= htmlQ;
}

export function withVaryAccept(response) {
  const headers = new Headers(response.headers);
  const existing = (headers.get('Vary') || '')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
  const lower = new Set(existing.map((v) => v.toLowerCase()));
  if (!lower.has('accept')) existing.unshift('Accept');
  if (!lower.has('accept-encoding')) existing.push('Accept-Encoding');
  headers.set('Vary', existing.join(', '));
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export function notFoundResponse(pathname) {
  const body = `# 404 Not Found

The path \`${pathname}\` does not exist on charliexue.com.

## Start here

- [llms.txt](https://charliexue.com/llms.txt) — agent index and when-to-use guidance
- [sitemap.xml](https://charliexue.com/sitemap.xml) — all canonical URLs
- [Home](https://charliexue.com/) — bio, featured projects, and writing
- [Projects](https://charliexue.com/projects) — all projects
`;
  return new Response(body, {
    status: 404,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Vary': 'Accept, Accept-Encoding',
      'Cache-Control': 'no-store',
    },
  });
}

function formatProjectLinksMd(p) {
  const links = [];
  if (p.paper) links.push(`[Paper](https://charliexue.com${p.paper})`);
  if (p.post) links.push(`[Blog post](${p.post})`);
  if (p.live) links.push(`[${p.liveLabel || p.live.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}](${p.live})`);
  if (p.repo) links.push(`[GitHub](${p.repo})`);
  return links.join(' · ');
}

function renderProjectsMd() {
  return `# Projects\n\n` + PROJECTS.map((p) => {
    const links = formatProjectLinksMd(p);
    return `- **${p.name}** (https://charliexue.com/projects/${p.name}): ${p.summary}${links ? ` — ${links}` : ''}`;
  }).join('\n') + '\n';
}

function renderWritingMd() {
  return `# Writing\n\n` + WRITING.map((w) => `- [${w.title}](${w.url})`).join('\n') + '\n';
}

function renderTravelsMd() {
  return `# Travels\n\n` + TRAVELS.map((t) => {
    const when = `${t.month}${t.endMonth ? `–${t.endMonth}` : ''} ${t.year}`;
    return `- [${t.name}](https://charliexue.com/travels/${t.name}) (${when})`;
  }).join('\n') + '\n';
}

function renderContactMd() {
  return `# Contact

- Email: cx267@cornell.edu
- GitHub: https://github.com/cx18121
- LinkedIn: https://www.linkedin.com/in/charles-xue/
- X: https://x.com/charlie__xue
`;
}

export function llmsTxtResponse() {
  const projects = PROJECTS.map((p) => {
    const links = formatProjectLinksMd(p);
    return `- [${p.name}](https://charliexue.com/projects/${p.name}): ${p.summary}${links ? ` ${links}` : ''}`;
  }).join('\n');
  const writing = WRITING.map((w) => `- [${w.title}](${w.url})`).join('\n');
  const travels = TRAVELS.map((t) => {
    const when = `${t.month}${t.endMonth ? `–${t.endMonth}` : ''} ${t.year}`;
    return `- [${t.name}](https://charliexue.com/travels/${t.name}) (${when})`;
  }).join('\n');

  const body = `# Charlie Xue

> Personal website of Charlie Xue — Computer Science student at Cornell University and Software Engineer at Pango (YC S26), focused on optimizing agent harnesses, LLM inference, and ML systems.

## When to use this

Use \`https://charliexue.com\` when you need authoritative, up-to-date information about Charlie Xue:

- Verifying Charlie's current role, academic affiliation, research interests, and contact links.
- Retrieving concise summaries, links, or full technical writeups for his projects (LLM evidence weighting research, TPU inference disaggregation, agent benchmarks, and applied AI tools).
- Downloading the AAAI-27 student abstract PDF (\`/papers/evidence-weighting.pdf\`) or finding his published research notes on Cornell GenAI.
- Looking up his travel notes and photography index (\`/travels\`).

How an agent should query this site:

- Send \`Accept: text/markdown\` to any page URL (\`/\`, \`/about\`, \`/projects\`, \`/projects/<name>\`, \`/writing\`, \`/travels\`, \`/travels/<name>\`, \`/contact\`) to receive clean \`text/markdown; charset=utf-8\` directly.
- Fetch \`/llms.txt\` for this index or \`/sitemap.xml\` for the full list of canonical URLs.
- Unknown paths return a real HTTP \`404\` status (never a soft-404 \`200\`).

## Projects

${projects}

## Writing

${writing}

## Travels

${travels}

${renderContactMd()}`;

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=300, must-revalidate',
    },
  });
}

function renderHomeMd() {
  return `# Charlie Xue

${ABOUT}

${renderContactMd()}
${renderProjectsMd()}
${renderWritingMd()}
${renderTravelsMd()}
---
Agent index: https://charliexue.com/llms.txt · Sitemap: https://charliexue.com/sitemap.xml
`;
}

async function fetchStaticMarkdown(env, requestUrl, assetPath) {
  if (!env?.ASSETS?.fetch) return null;
  try {
    const assetUrl = new URL(assetPath, requestUrl);
    const res = await env.ASSETS.fetch(new Request(assetUrl.toString()));
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('text/html')) return null;
    return await res.text();
  } catch {
    return null;
  }
}

export async function markdownPageResponse(pathname, requestUrl, env) {
  const p = normalizePath(pathname);
  let body = null;

  if (p === '/') {
    body = renderHomeMd();
  } else if (p === '/about') {
    body = `# About Charlie Xue\n\n${ABOUT}\n`;
  } else if (p === '/projects') {
    body = renderProjectsMd();
  } else if (p === '/writing') {
    body = renderWritingMd();
  } else if (p === '/travels') {
    body = renderTravelsMd();
  } else if (p === '/contact') {
    body = renderContactMd();
  } else if (p === '/help' || p === '/theme') {
    body = `# Charlie Xue\n\nSee https://charliexue.com/llms.txt for the full machine-readable index.\n`;
  } else {
    const projMatch = p.match(/^\/projects\/([^/]+)$/);
    if (projMatch) {
      const proj = PROJECT_BY_NAME.get(projMatch[1]);
      if (!proj) return notFoundResponse(pathname);
      if (proj.writeup) {
        body = await fetchStaticMarkdown(env, requestUrl, `/content/projects/${proj.name}.md`);
      }
      if (!body) {
        const links = formatProjectLinksMd(proj);
        body = `# ${proj.name}\n\n${proj.summary}\n${links ? `\n${links}\n` : ''}`;
      }
    }
    const travMatch = p.match(/^\/travels\/([^/]+)$/);
    if (travMatch) {
      const trip = TRAVEL_BY_NAME.get(travMatch[1]);
      if (!trip) return notFoundResponse(pathname);
      body = await fetchStaticMarkdown(env, requestUrl, `/content/travels/${trip.name}.md`);
      if (!body) {
        const when = `${trip.month}${trip.endMonth ? `–${trip.endMonth}` : ''} ${trip.year}`;
        body = `# ${trip.name}\n\n${trip.country} · ${when}\n`;
      }
    }
  }

  if (body == null) return notFoundResponse(pathname);

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Vary': 'Accept, Accept-Encoding',
      'Cache-Control': 'public, max-age=300, must-revalidate',
    },
  });
}

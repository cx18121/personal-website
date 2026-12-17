import { escapeHtml } from './dom.js';

export function terminalRow({ className, label, href, action, value, before = '', after = '', wholeRow = false }) {
  const attrs = `href="${escapeHtml(href)}" data-${action}="${escapeHtml(value)}"`;
  const name = `<span translate="no" class="row-name">${escapeHtml(label)}</span>`;
  const content = wholeRow
    ? `<a class="row-link row-full-link" ${attrs}>${before}${name}${after}</a>`
    : `${before}<a class="row-link" ${attrs}>${name}</a>${after}`;
  return `<div class="row-sel ${escapeHtml(className)}">${content}</div>`;
}

function displayHost(url) {
  try {
    return new URL(url).host.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function renderProjectLinks(project) {
  const link = (href, label) =>
    `<a href="${escapeHtml(href)}" target="_blank" rel="noreferrer">${escapeHtml(label)}</a>`;
  const links = [];
  if (project.paper) links.push(link(project.paper, 'paper'));
  if (project.live) links.push(link(project.live, project.liveLabel || displayHost(project.live)));
  if (project.post) links.push(link(project.post, 'blog post'));
  if (project.repo) links.push(link(project.repo, 'github'));
  if (project.release) links.push(link(project.release, 'release'));
  return links.join('');
}

export function renderProjectInline(project, writeupHref) {
  const writeupLink = project.writeup && writeupHref
    ? `<a class="proj-inline-read" data-open="${escapeHtml(project.name)}" href="${escapeHtml(writeupHref)}">read writeup →</a>`
    : '';
  return `<div class="proj-inline">` +
    `<p class="proj-inline-summary">${escapeHtml(project.summary || '')}</p>` +
    `<div class="proj-inline-actions">${writeupLink}${renderProjectLinks(project)}</div>` +
  `</div>`;
}

export function renderProjectList(projects, { getWriteupHref, className = '' } = {}) {
  const items = projects.map((project) => {
    const href = typeof getWriteupHref === 'function' ? getWriteupHref(project.name) : '';
    return `<div class="proj-item" data-project="${escapeHtml(project.name)}">` +
      `<div class="row-sel proj-row">` +
        `<button type="button" class="row-link proj-row-btn" data-toggle-project="${escapeHtml(project.name)}" aria-expanded="false">` +
          `<span translate="no" class="row-name">${escapeHtml(project.name)}</span>` +
        `</button>` +
      `</div>` +
      `<div class="proj-inline-slot" inert>${renderProjectInline(project, href)}</div>` +
    `</div>`;
  }).join('');
  return className ? `<div class="${escapeHtml(className)}">${items}</div>` : items;
}

export function toggleProjectItem(item) {
  if (!item) return;
  const container = item.parentElement;
  const wasOpen = item.classList.contains('is-open');
  if (container) {
    container.querySelectorAll('.proj-item.is-open').forEach((other) => {
      if (other !== item) {
        other.classList.remove('is-open');
        other.querySelector('.proj-row-btn')?.setAttribute('aria-expanded', 'false');
        const slot = other.querySelector('.proj-inline-slot');
        if (slot) slot.inert = true;
      }
    });
  }
  const nextOpen = !wasOpen;
  item.classList.toggle('is-open', nextOpen);
  item.querySelector('.proj-row-btn')?.setAttribute('aria-expanded', String(nextOpen));
  const slot = item.querySelector('.proj-inline-slot');
  if (slot) slot.inert = !nextOpen;
}

export function renderWritingList(posts, { className = '' } = {}) {
  const cls = ['writing-list', className].filter(Boolean).join(' ');
  return `<div class="${escapeHtml(cls)}">${posts.map((post) =>
    `<a class="writing-row" href="${escapeHtml(post.url)}" target="_blank" rel="noreferrer">` +
      `<span class="writing-title">${escapeHtml(post.title)}</span>` +
    `</a>`
  ).join('')}</div>`;
}

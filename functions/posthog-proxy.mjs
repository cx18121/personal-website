const API_HOST = 'us.i.posthog.com';
const ASSET_HOST = 'us-assets.i.posthog.com';
export const PROXY_PREFIX = '/_t';

export function isPostHogProxyPath(pathname) {
  return pathname === PROXY_PREFIX || pathname.startsWith(`${PROXY_PREFIX}/`);
}

function stripProxyPrefix(pathname) {
  const stripped = pathname.slice(PROXY_PREFIX.length);
  return stripped || '/';
}

async function retrieveAsset(request, upstreamPathWithSearch, waitUntil) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  if (cache && request.method === 'GET') {
    const cached = await cache.match(request);
    if (cached) return cached;
  }

  const response = await fetch(`https://${ASSET_HOST}${upstreamPathWithSearch}`, {
    method: request.method,
    headers: { 'user-agent': request.headers.get('user-agent') || '' },
  });

  if (cache && request.method === 'GET' && response.ok && typeof waitUntil === 'function') {
    waitUntil(cache.put(request, response.clone()));
  }

  return response;
}

async function forwardApiRequest(request, upstreamPathWithSearch) {
  const headers = new Headers(request.headers);
  headers.delete('cookie');
  headers.delete('host');

  if (!/^Bearer ph[csx]_/.test(headers.get('authorization') ?? '')) {
    headers.delete('authorization');
  }

  const ip = request.headers.get('cf-connecting-ip') || '';
  if (ip) {
    headers.set('x-forwarded-for', ip);
  }

  const body =
    request.method !== 'GET' && request.method !== 'HEAD'
      ? await request.arrayBuffer()
      : null;

  return fetch(`https://${API_HOST}${upstreamPathWithSearch}`, {
    method: request.method,
    headers,
    body,
    redirect: request.redirect,
  });
}

export async function proxyPostHog(request, url, waitUntil) {
  const upstreamPath = stripProxyPrefix(url.pathname);
  const upstreamPathWithSearch = upstreamPath + url.search;

  if (upstreamPath.startsWith('/static/') || upstreamPath.startsWith('/array/')) {
    return retrieveAsset(request, upstreamPathWithSearch, waitUntil);
  }

  return forwardApiRequest(request, upstreamPathWithSearch);
}

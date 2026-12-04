import { onRequestPost as authPost } from './auth';

const jsonHeaders = {
  'Content-Type': 'application/json',
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
};

export async function onRequestGet(context) {
  const { request, env } = context;
  const authHeader = request.headers.get('Authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return new Response(JSON.stringify({ ok: false, error: 'Not signed in.' }), {
      status: 401,
      headers: jsonHeaders,
    });
  }

  try {
    const decoded = JSON.parse(atob(token));
    // Re-validate against current Cloudflare env vars using auth logic
    const verifyReq = new Request(request.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: decoded.u, password: decoded.p }),
    });
    return authPost({ request: verifyReq, env });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid session.' }), {
      status: 401,
      headers: jsonHeaders,
    });
  }
}

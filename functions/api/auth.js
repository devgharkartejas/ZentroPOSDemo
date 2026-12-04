const jsonHeaders = {
  'Content-Type': 'application/json',
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
};

function findUser(env, username, password) {
  const cleanUser = String(username || '').trim().toLowerCase();
  const cleanPass = String(password || '');

  // 1. Check multi-client JSON list if configured in Cloudflare Pages
  if (env.CLIENTS_JSON) {
    try {
      const list = JSON.parse(env.CLIENTS_JSON);
      if (Array.isArray(list)) {
        const match = list.find(
          (c) => String(c.username || '').trim().toLowerCase() === cleanUser && String(c.password || '') === cleanPass
        );
        if (match) {
          return {
            username: match.username,
            clientName: match.clientName || match.username,
            plan: match.plan || '7-Day Trial',
            trialEnd: Date.parse(match.trialEnd || ''),
            paused: Boolean(match.paused),
            isAdmin: Boolean(match.isAdmin),
          };
        }
      }
    } catch {
      // Ignore malformed CLIENTS_JSON
    }
  }

  // 2. Check single-client env vars (CLIENT_USER / CLIENT_KEY)
  const singleUser = String(env.CLIENT_USER || 'client').trim().toLowerCase();
  if (env.CLIENT_KEY && cleanUser === singleUser && cleanPass === String(env.CLIENT_KEY)) {
    return {
      username: env.CLIENT_USER || 'client',
      clientName: env.CLIENT_NAME || 'Trial Restaurant',
      plan: env.TRIAL_PLAN || '7-Day Guided Trial',
      trialEnd: Date.parse(env.TRIAL_END || ''),
      paused: String(env.TRIAL_PAUSED || '').toLowerCase() === 'true',
      isAdmin: false,
    };
  }

  // 3. Check Owner/Admin env vars (ADMIN_USER / ADMIN_KEY)
  const adminUser = String(env.ADMIN_USER || 'dineone').trim().toLowerCase();
  const adminKey = String(env.ADMIN_KEY || 'DineOne@9999');
  if (cleanUser === adminUser && cleanPass === adminKey) {
    return {
      username: adminUser,
      clientName: 'DineOne Master Admin',
      plan: 'Owner Unlimited',
      trialEnd: Date.now() + 365 * 86400000,
      paused: false,
      isAdmin: true,
    };
  }

  return null;
}

export async function onRequestPost(context) {
  const { request, env } = context;
  try {
    const body = await request.json();
    const user = findUser(env, body?.username, body?.password);

    if (!user) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Invalid Client ID or Password. Please check your credentials.' }),
        { status: 401, headers: jsonHeaders }
      );
    }

    if (user.paused) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Trial access for this account is currently paused by DineOne.' }),
        { status: 403, headers: jsonHeaders }
      );
    }

    if (!Number.isFinite(user.trialEnd) || Date.now() >= user.trialEnd) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Your trial period has expired. Contact DineOne to extend access.' }),
        { status: 403, headers: jsonHeaders }
      );
    }

    const tokenPayload = btoa(
      JSON.stringify({ u: user.username, p: body.password, t: Date.now() })
    );

    return new Response(
      JSON.stringify({
        ok: true,
        token: tokenPayload,
        username: user.username,
        clientName: user.clientName,
        plan: user.plan,
        expires: user.trialEnd,
        isAdmin: user.isAdmin,
      }),
      { status: 200, headers: jsonHeaders }
    );
  } catch {
    return new Response(
      JSON.stringify({ ok: false, error: 'Invalid request format.' }),
      { status: 400, headers: jsonHeaders }
    );
  }
}

const privateHeaders = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
};

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const statusRequest = url.pathname === '/access-status';

  const paused = String(env.TRIAL_PAUSED || '').toLowerCase() === 'true';
  const expires = Date.parse(env.TRIAL_END || '');

  if (paused) {
    return new Response('Demo access is currently paused by DineOne. Contact us to reactivate.', {
      status: 403,
      headers: privateHeaders,
    });
  }

  if (!env.CLIENT_KEY || !Number.isFinite(expires) || Date.now() >= expires) {
    return new Response('Your DineOne trial period has ended or is not active. Contact DineOne to extend access.', {
      status: 403,
      headers: privateHeaders,
    });
  }

  const expected = 'Basic ' + btoa('client:' + env.CLIENT_KEY);
  if (request.headers.get('Authorization') !== expected) {
    const headers = new Headers(privateHeaders);
    if (!statusRequest) {
      headers.set('WWW-Authenticate', 'Basic realm="DineOne Private POS Demo", charset="UTF-8"');
    }
    return new Response('Enter the private trial credentials provided by DineOne.', {
      status: 401,
      headers,
    });
  }

  if (statusRequest) {
    return Response.json(
      {
        expires,
        clientName: env.CLIENT_NAME || 'Trial Restaurant',
        plan: env.TRIAL_PLAN || '7-Day Guided Trial',
        paused: false,
      },
      { headers: privateHeaders }
    );
  }

  const response = await next();
  const result = new Response(response.body, response);
  for (const [key, value] of Object.entries(privateHeaders)) {
    result.headers.set(key, value);
  }
  return result;
}

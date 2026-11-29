// Zone Route over the existing Tunnel hostname; preserve the same-origin API.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/shogun') {
      url.pathname += '/';
      return Response.redirect(url.toString(), 308);
    }
    if (url.pathname === '/shogun/api/dashboard') {
      try {
        const upstream = await fetch(request, {cf: {cacheTtl: 0}});
        const response = new Response(upstream.body, upstream);
        response.headers.set('Cache-Control', 'no-store');
        response.headers.set('Cloudflare-CDN-Cache-Control', 'no-store');
        response.headers.set('X-Hosting-Source', 'shogun-backend');
        return response;
      } catch {
        return Response.json({error: 'Metrics temporarily unavailable'}, {
          status: 503, headers: {'Cache-Control': 'no-store'},
        });
      }
    }
    if (!url.pathname.startsWith('/shogun/')) return fetch(request);
    return env.ASSETS.fetch(request);
  },
};

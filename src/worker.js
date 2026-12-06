/**
 * Myat Digital Game Hub Router (game.myatdigital.site)
 * Routes subpath games via zero-latency Cloudflare Service Bindings.
 * To add a new game:
 *  1. Add a Service Binding in wrangler.jsonc
 *  2. Add one entry to GAME_ROUTES below
 */
const GAME_ROUTES = [
  { prefix: '/bombsquad', binding: 'BOMBSQUAD' },
];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    for (const route of GAME_ROUTES) {
      if (url.pathname === route.prefix) {
        return Response.redirect(`${url.origin}${route.prefix}/${url.search}`, 301);
      }
      if (url.pathname.startsWith(`${route.prefix}/`)) {
        const target = env[route.binding];
        if (!target) {
          return new Response(`Game service ${route.binding} unavailable`, { status: 503 });
        }
        const subPath = url.pathname.slice(route.prefix.length) || '/';
        const targetUrl = new URL(subPath + url.search, url.origin);
        const forwarded = new Request(targetUrl.toString(), request);
        return target.fetch(forwarded);
      }
    }

    return env.ASSETS.fetch(request);
  },
};

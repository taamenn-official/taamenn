import { AiDailyQuota } from './quota.js';
import exampleData from '../backend/data.example.json';
import { handleFetch } from '../backend/src/routes.mjs';
import { initWorkerRuntime } from '../backend/src/workerAdapter.mjs';

/**
 * Cloudflare Worker adapter for the original TAAMEN 2.0 application.
 *
 * The AiDailyQuota export is retained only as a compatibility surface for the
 * already-provisioned production Durable Object namespace. TAAMEN 2.0 does
 * not call it and does not expose AI routes.
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api')) {
      return new Response(JSON.stringify({ error: 'Not found.' }), {
        status: 404,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      });
    }

    try {
      await initWorkerRuntime(env, exampleData);
    } catch {
      console.error('[taamen] worker init failed');
      return new Response(JSON.stringify({ error: 'TAAMEN server is unavailable.' }), {
        status: 503,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      });
    }

    const forwarded = String(request.headers.get('x-forwarded-for') || '')
      .split(',')[0]
      .trim();
    const ip = request.headers.get('CF-Connecting-IP')
      || (env.TRUST_PROXY === 'true' && forwarded ? forwarded : '')
      || 'unknown';

    return handleFetch(request, {
      ip,
      encrypted: url.protocol === 'https:',
    });
  },
};

// Keep the exact class export name required by the production namespace.
export { AiDailyQuota };

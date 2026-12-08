/**
 * Compatibility shim for the already-provisioned production Durable Object.
 *
 * Production currently has a SQLite-backed namespace named AiDailyQuota and
 * a binding named AI_QUOTA. The original TAAMEN 2.0 product has no AI feature
 * and never calls this object. Keeping the class export and binding prevents
 * Cloudflare from treating the existing namespace as a class deletion.
 *
 * Do not rename or remove this class without an intentional Durable Object
 * lifecycle migration. Its existing SQLite data is not read, written, or
 * cleared by this compatibility implementation.
 */
export class AiDailyQuota {
  constructor(ctx) {
    this.ctx = ctx;
  }

  async fetch() {
    return new Response('Not found', {
      status: 404,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }
}

/**
 * Deployed-app (Nitro) mount for Better Auth's HTTP API.
 *
 * `@/lib/auth/client` posts to same-origin `/api/auth/*` (sign-up, sign-in,
 * get-session, sign-out). Nothing in this template served that path, so every
 * auth call 404'd against the SPA's HTML fallback. Auto-registered as global h3
 * middleware because vite.config.ts sets `serverDir: "./server"`.
 *
 * The dev half lives in `vite.config.ts` (`authApiPlugin`) — Nitro only runs on
 * `vite build` / `vite preview`. Keep the two in sync.
 */
import { auth } from "../../src/lib/auth/server";

interface AuthApiEvent {
  url: URL;
  /** h3 v2 / Nitro v3 hand the handler a web-standard Request. */
  req: Request;
}

/** Better Auth owns this whole prefix. */
export const AUTH_API_PREFIX = "/api/auth/";

export default async function authApiMiddleware(
  event: AuthApiEvent,
  next: () => unknown | Promise<unknown>,
): Promise<unknown> {
  if (!event.url.pathname.startsWith(AUTH_API_PREFIX)) return next();
  // Player accounts live in Supabase; this Better Auth store is legacy. When its
  // Postgres is unreachable (the driver throws, or Better Auth answers 5xx),
  // nobody can hold a session here, so a session probe is answered as anonymous
  // instead of an unhandled 500 on every page view.
  const isSessionProbe = event.url.pathname === `${AUTH_API_PREFIX}get-session`;
  const anonymous = () => Response.json(null, { headers: { "cache-control": "no-store" } });
  let response: Response;
  try {
    response = await auth.handler(event.req);
  } catch (error) {
    if (isSessionProbe) {
      console.error("[auth-api] legacy auth store unavailable; session probe answered anonymously", error);
      return anonymous();
    }
    throw error;
  }
  if (response.status >= 500 && isSessionProbe) return anonymous();
  return response;
}

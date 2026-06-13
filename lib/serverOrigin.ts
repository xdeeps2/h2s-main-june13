/**
 * Cheap abuse guard for the paid endpoints: reject cross-origin browser POSTs
 * so a bot can't loop our URL and burn the OpenAI key. Same-origin fetches send
 * a matching Origin header; legitimate server-side callers omit Origin entirely.
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

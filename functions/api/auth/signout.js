import { clearSessionCookie, json, parseCookies } from "./_crypto.js";

export async function onRequestPost({ request, env }) {
  const cookies = parseCookies(request.headers.get("Cookie"));
  const token = cookies.aisfc_session;
  if (token && env.AUTH_KV) {
    await env.AUTH_KV.delete(`session:${token}`);
  }
  return json({ ok: true }, 200, { "Set-Cookie": clearSessionCookie() });
}
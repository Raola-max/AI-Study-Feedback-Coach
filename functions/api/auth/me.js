import { json, parseCookies } from "./_crypto.js";

export async function onRequestGet({ request, env }) {
  if (!env.AUTH_KV) return json({ user: null }, 200);

  const cookies = parseCookies(request.headers.get("Cookie"));
  const token = cookies.aisfc_session;
  if (!token) return json({ user: null }, 200);

  const session = await env.AUTH_KV.get(`session:${token}`, "json");
  if (!session?.email) return json({ user: null }, 200);

  const user = await env.AUTH_KV.get(`user:${session.email}`, "json");
  if (!user) return json({ user: null }, 200);

  return json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
}
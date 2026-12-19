import {
  createSessionToken,
  hashPassword,
  json,
  normalizeEmail,
  sessionCookie,
  timingSafeEqualHex,
} from "./_crypto.js";

export async function onRequestPost({ request, env }) {
  if (!env.AUTH_KV) return json({ error: "AUTH_KV binding is not configured." }, 500);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON body." }, 400);
  }

  const email = normalizeEmail(body?.email);
  const password = String(body?.password || "");

  if (!email || !password) {
    return json({ error: "Email and password are required." }, 400);
  }

  const user = await env.AUTH_KV.get(`user:${email}`, "json");
  if (!user) {
    return json({ error: "Invalid email or password." }, 401);
  }

  const { hashHex } = await hashPassword(password, user.saltHex);
  if (!timingSafeEqualHex(hashHex, user.hashHex)) {
    return json({ error: "Invalid email or password." }, 401);
  }

  const token = createSessionToken();
  const ttl = 60 * 60 * 24 * 7;
  await env.AUTH_KV.put(
    `session:${token}`,
    JSON.stringify({ userId: user.id, email: user.email }),
    { expirationTtl: ttl }
  );

  return json(
    { user: { id: user.id, name: user.name, email: user.email, role: user.role } },
    200,
    { "Set-Cookie": sessionCookie(token, ttl) }
  );
}
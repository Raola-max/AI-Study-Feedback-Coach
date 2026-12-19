import {
  createSessionToken,
  hashPassword,
  json,
  normalizeEmail,
  sessionCookie,
} from "./_crypto.js";

export async function onRequestPost({ request, env }) {
  if (!env.AUTH_KV) return json({ error: "AUTH_KV binding is not configured." }, 500);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON body." }, 400);
  }

  const name = String(body?.name || "").trim();
  const email = normalizeEmail(body?.email);
  const password = String(body?.password || "");
  const role = ["student", "parent", "school"].includes(body?.role) ? body.role : "student";

  if (name.length < 2) return json({ error: "Please enter your full name." }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: "Please enter a valid email address." }, 400);
  }
  if (password.length < 8) {
    return json({ error: "Password must be at least 8 characters." }, 400);
  }

  const userKey = `user:${email}`;
  const existing = await env.AUTH_KV.get(userKey, "json");
  if (existing) {
    return json({ error: "An account with this email already exists. Please sign in." }, 409);
  }

  const { saltHex, hashHex } = await hashPassword(password);
  const user = {
    id: crypto.randomUUID(),
    name,
    email,
    role,
    saltHex,
    hashHex,
    createdAt: new Date().toISOString(),
  };

  await env.AUTH_KV.put(userKey, JSON.stringify(user));

  const token = createSessionToken();
  const ttl = 60 * 60 * 24 * 7;
  await env.AUTH_KV.put(
    `session:${token}`,
    JSON.stringify({ userId: user.id, email: user.email }),
    { expirationTtl: ttl }
  );

  return json(
    { user: { id: user.id, name: user.name, email: user.email, role: user.role } },
    201,
    { "Set-Cookie": sessionCookie(token, ttl) }
  );
}
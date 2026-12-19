import { json } from "../auth/_crypto.js";
import { requireSessionUser } from "../feedback.js";

export async function onRequestGet({ request, env, params }) {
  const auth = await requireSessionUser(request, env);
  if (auth.error) return auth.error;

  const id = String(params?.id || "");
  if (!id) return json({ error: "Report ID is required." }, 400);

  const record = await env.AUTH_KV.get(`report:${auth.user.id}:${id}`, "json");
  if (!record) return json({ error: "Report not found." }, 404);

  return json({ report: record });
}
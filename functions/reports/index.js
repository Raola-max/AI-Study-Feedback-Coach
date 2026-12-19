import { json } from "../auth/_crypto.js";
import { requireSessionUser } from "../feedback.js";

function indexKey(userId) {
  return `reports_idx:${userId}`;
}

function reportKey(userId, id) {
  return `report:${userId}:${id}`;
}

export async function onRequestGet({ request, env }) {
  const auth = await requireSessionUser(request, env);
  if (auth.error) return auth.error;

  const ids = (await env.AUTH_KV.get(indexKey(auth.user.id), "json")) || [];
  const reports = [];

  for (const id of ids.slice(0, 25)) {
    const item = await env.AUTH_KV.get(reportKey(auth.user.id, id), "json");
    if (item) {
      reports.push({
        id: item.id,
        createdAt: item.createdAt,
        level: item.level,
        subject: item.subject,
        score: item.score,
        targetScore: item.targetScore,
      });
    }
  }

  return json({ reports });
}

export async function onRequestPost({ request, env }) {
  const auth = await requireSessionUser(request, env);
  if (auth.error) return auth.error;

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON body." }, 400);
  }

  const reportData = body?.report;
  if (!reportData || typeof reportData !== "object") {
    return json({ error: "Missing report payload." }, 400);
  }

  const id = crypto.randomUUID();
  const record = {
    id,
    createdAt: new Date().toISOString(),
    level: String(body?.level || ""),
    subject: String(body?.subject || ""),
    score: body?.score ?? null,
    targetScore: body?.targetScore ?? null,
    report: reportData,
  };

  await env.AUTH_KV.put(reportKey(auth.user.id, id), JSON.stringify(record));

  const existing = (await env.AUTH_KV.get(indexKey(auth.user.id), "json")) || [];
  const nextIndex = [id, ...existing.filter((x) => x !== id)].slice(0, 50);
  await env.AUTH_KV.put(indexKey(auth.user.id), JSON.stringify(nextIndex));

  return json({ id, createdAt: record.createdAt }, 201);
}
import { json, parseCookies } from "./auth/_crypto.js";



const MODELS = ["gemini-3.5-flash-lite", "gemini-2.5-flash"];

export async function requireSessionUser(request, env) {
  if (!env.AUTH_KV) {
    return { error: json({ error: "AUTH_KV binding is not configured." }, 500) };
  }

  const cookies = parseCookies(request.headers.get("Cookie"));
  const token = cookies.aisfc_session;
  if (!token) {
    return { error: json({ error: "Please sign in or create an account first." }, 401) };
  }

  const session = await env.AUTH_KV.get(`session:${token}`, "json");
  if (!session?.email) {
    return { error: json({ error: "Session expired. Please sign in again." }, 401) };
  }

  const user = await env.AUTH_KV.get(`user:${session.email}`, "json");
  if (!user) {
    return { error: json({ error: "Account not found. Please sign in again." }, 401) };
  }

  return { user: { id: user.id, name: user.name, email: user.email, role: user.role } };
}

const auth = await requireSessionUser(request, env);
if (auth.error) return auth.error;

export async function onRequestPost(context) {
  const { request, env } = context;
  const apiKey = env.GEMINI_API_KEY;

  if (!apiKey) {
    return json({ error: "Server configuration error: missing GEMINI_API_KEY." }, 500);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON request body." }, 400);
  }

  const { level, subject, score, targetScore, scriptText, imageBase64, imageMimeType } = body || {};
  if (!subject || (!scriptText && !imageBase64)) {
    return json({ error: "Please provide a subject and either script text or an uploaded photo." }, 400);
  }

  const systemPrompt = `You are AI Study Feedback Coach, an encouraging study aid for Nigerian secondary and university students.
Analyze ONLY the student's actual submitted exam script (text or image). Do not invent unrelated questions.
Return STRICT JSON matching this exact structure:
{
  "overallEncouragement": "string",
  "errors": [{ "question": "string", "category": "concept error | calculation error | misreading the question | incomplete answer", "explanation": "string" }],
  "topics": [{ "topic": "string", "questions": "string", "scorePercent": 0 }],
  "feedback": [{ "point": "string", "message": "string" }],
  "studyPlan": [{ "day": 1, "focusTopic": "string", "task": "string" }],
  "practiceQuestions": [{ "topic": "string", "targetsErrorType": "concept error | calculation error | misreading the question | incomplete answer", "question": "string", "hint": "string", "workedSolution": "string" }]
}
Include 7 items in studyPlan (day 1 to 7) and 3 to 5 targeted practiceQuestions modeled directly on the student's mistakes.`;

  const parts = [
    {
      text: `${systemPrompt}\n\nStudent level: ${level}\nSubject: ${subject}\nCurrent score: ${score}/100\nTarget score: ${targetScore}/100\n\nScript text:\n${scriptText || "(See attached image)"}`,
    },
  ];

  if (imageBase64 && imageMimeType) {
    parts.push({ inline_data: { mime_type: imageMimeType, data: imageBase64 } });
  }

  let lastStatus = 503;
  for (const model of MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts }],
              generationConfig: { responseMimeType: "application/json", temperature: 0.4 },
            }),
          }
        );

        lastStatus = res.status;
        if (res.ok) {
          const raw = await res.json();
          const text = raw?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          const parsed = JSON.parse(text);
          return json(parsed, 200);
        }

        if (res.status === 429 || res.status >= 500) {
          await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
          continue;
        }
        break;
      } catch {
        await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
      }
    }
  }

  return json(
    { error: "AI models are experiencing high demand right now. Please retry in a moment." },
    lastStatus >= 400 ? lastStatus : 503
  );
}

function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
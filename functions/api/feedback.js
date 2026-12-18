const MODELS = ["gemini-2.5-flash"];

async function callGeminiWithRetry(apiKey, requestBody) {
  let lastStatus = 500;
  let lastErrorText = "";

  for (const model of MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    for (let attempt = 0; attempt < 2; attempt++) {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const rawBody = await res.text();
      if (res.ok) {
        return rawBody;
      }

      lastStatus = res.status;
      lastErrorText = rawBody;

      // Only retry on temporary overload / rate-limit / server errors
      const retryable = res.status === 503 || res.status === 429 || res.status >= 500;
      if (!retryable) {
        throw { status: res.status, message: `Gemini API error (${res.status}): ${rawBody}` };
      }

      // Wait briefly before retrying
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }

  throw {
    status: lastStatus === 429 ? 429 : 503,
    message:
      "The AI coach is temporarily busy due to high demand. Please wait a few seconds and try again.",
    details: lastErrorText,
  };
}

export async function onRequestPost(context) {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  try {
    const apiKey = context.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "GEMINI_API_KEY is not configured on Cloudflare." }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const body = await context.request.json();
    const level = body.level || "Secondary";
    const subject = body.subject || "General";
    const courseCode = body.courseCode || "";
    const courseTitle = body.courseTitle || "";
    const score = Number(body.score ?? 0);
    const targetScore = Number(body.targetScore ?? 75);
    const answerText = (body.answerText || "").trim();
    const imageBase64 = body.imageBase64 || null;
    const imageMimeType = body.imageMimeType || "image/jpeg";

    if (!answerText && !imageBase64) {
      return new Response(
        JSON.stringify({ error: "Please provide either pasted answers or a script image." }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const systemPrompt = `
You are "AI Study Feedback Coach", an empathetic, encouraging academic study aid for Secondary and University students in Nigeria.
IMPORTANT: You are an independent study aid. Do NOT claim to officially grade or represent WAEC, NECO, JAMB, or university senate exams.

Analyze the student's submitted exam work and perform these 4 exact jobs:
1. Error Classifier: Classify every mistake found into ONLY one of these four exact categories:
  - "concept error"
  - "calculation error"
  - "misreading the question"
  - "incomplete answer"
2. Topic Mapper: Map the questions in the script to specific curriculum topics and estimate the student's percentage score (0-100) per topic.
3. Feedback Generator: Write short, kind, specific, actionable feedback in plain, easy-to-understand English.
4. Study Plan: Build a concrete 7-day study plan focused on the student's weakest topics so they can bridge the gap between their current score (${score}/100) and target score (${targetScore}/100).

Return ONLY valid JSON matching this exact structure (no markdown fences):
{
  "overallEncouragement": "string",
  "errors": [
    {
      "question": "string",
      "category": "concept error | calculation error | misreading the question | incomplete answer",
      "explanation": "string"
    }
  ],
  "topics": [
    {
      "topic": "string",
      "questions": "string",
      "scorePercent": 0
    }
  ],
  "feedback": [
    {
      "point": "string",
      "message": "string"
    }
  ],
  "studyPlan": [
    {
      "day": 1,
      "focusTopic": "string",
      "task": "string"
    }
  ]
}
`;

    const scriptSection = answerText
      ? `\nStudent Script / Answers:\n${answerText}`
      : "\nStudent Script: See attached image of marked answer script.";

    const userContext =
      `Student Level: ${level}\n` +
      `Subject/Discipline: ${subject}\n` +
      `Course/Subject Code: ${courseCode}\n` +
      `Course/Paper Title: ${courseTitle}\n` +
      `Current Score: ${score}/100\n` +
      `Target Score: ${targetScore}/100\n` +
      `${scriptSection}`;

    const parts = [{ text: `${systemPrompt}\n\n${userContext}` }];
    if (imageBase64) {
      parts.push({
        inline_data: {
          mime_type: imageMimeType,
          data: imageBase64,
        },
      });
    }

    const requestBody = {
      contents: [{ parts }],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: "application/json",
      },
    };

    const rawBody = await callGeminiWithRetry(apiKey, requestBody);
    const geminiJson = JSON.parse(rawBody);
    const modelText =
      geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const cleanedJson = modelText.replace(/^```json\s*|\s*```$/g, "").trim();
    const parsedResult = JSON.parse(cleanedJson);

    return new Response(JSON.stringify(parsedResult), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (err) {
    const status = err?.status || 500;
    const message = err?.message || "Cloudflare function error";
    return new Response(
      JSON.stringify({ error: message }),
      { status, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
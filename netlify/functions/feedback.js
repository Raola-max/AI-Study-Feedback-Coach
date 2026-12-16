export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method Not Allowed' })
    };
  }

 const apiKey =
    (typeof Netlify !== 'undefined' && Netlify.env ? Netlify.env.get('GEMINI_API_KEY') : null) ||
    process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: 'Server configuration missing GEMINI_API_KEY in Netlify environment variables.'
      })
    };
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const {
      level = 'Secondary',
      subject = 'General',
      courseCode = '',
      courseTitle = '',
      score = 0,
      targetScore = 75,
      answerText = '',
      imageBase64 = null,
      imageMimeType = 'image/jpeg'
    } = body;

    if (!answerText && !imageBase64) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Please provide either pasted answers or a script image.' })
      };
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

    const userContext = `
Student Level: ${level}
Subject/Discipline: ${subject}
Course/Subject Code: ${courseCode}
Course/Paper Title: ${courseTitle}
Current Score: ${score}/100
Target Score: ${targetScore}/100
${answerText ? `\nStudent Script / Answers:\n${answerText}` : '\nStudent Script: See attached image of marked answer script.'}
`;

    const parts = [{ text: systemPrompt + '\n\n' + userContext }];

    if (imageBase64) {
      parts.push({
        inline_data: {
          mime_type: imageMimeType,
          data: imageBase64
        }
      });
    }

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const geminiResponse = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          temperature: 0.3,
          responseMimeType: 'application/json'
        }
      })
    });

    const geminiData = await geminiResponse.json();

    if (!geminiResponse.ok) {
      const apiMsg = geminiData?.error?.message || 'Gemini API request failed.';
      return {
        statusCode: geminiResponse.status,
        body: JSON.stringify({ error: apiMsg })
      };
    }

    const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsedResult = JSON.parse(rawText);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsedResult)
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message || 'Unexpected server error.' })
    };
  }
}
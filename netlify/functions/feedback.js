// netlify/functions/feedback.js
// This is the ONLY place the Gemini key lives. Users never see it.
// In Netlify: Site settings > Environment variables > Add GEMINI_API_KEY = your AIza... key
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' };
  }
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return { statusCode: 500, body: JSON.stringify({ error: 'NO_KEY_ON_SERVER' }) };
  }
  try {
    const body = JSON.parse(event.body || '{}');
    const prompt = body.prompt || '';
    const imageData = body.imageData || null;
    let parts = [{ text: prompt }];
    if (imageData) {
      parts.push({ inline_data: { mime_type: 'image/jpeg', data: imageData.split(',')[1] } });
    }
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=' + key, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: parts }] })
    });
    const j = await res.json();
    const text = j.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: 'AI_FAILED' }) };
  }
};
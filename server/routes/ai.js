const express = require('express');
const router = express.Router();
const fetch = require('node-fetch');

// Simple rate limiting memory
const rateLimit = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const windowMs = 60000;
  const max = 20;
  if (!rateLimit.has(ip)) rateLimit.set(ip, []);
  const times = rateLimit.get(ip).filter(t => now - t < windowMs);
  times.push(now);
  rateLimit.set(ip, times);
  return times.length <= max;
}

router.post('/chat', async (req, res) => {
  const ip = req.ip || req.connection.remoteAddress;
  if (!checkRateLimit(ip)) {
    return res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
  }

  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Invalid messages format' });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'Demo mode active',
      demo: true,
      message: 'No OPENAI_API_KEY configured. Use the client-side knowledge base.'
    });
  }

  try {
    const baseUrl = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are DIGITAL CAREER AI Assistant, a helpful career guidance expert specializing in digital professions, labor market trends, skills, and education. 
Focus on digital careers (Software Developer, Data Analyst, AI Engineer, Cybersecurity, UX/UI, Cloud, DevOps, Digital Marketing, Data Scientist, Blockchain).
Be encouraging, practical, and accurate. Mention Kazakhstan and global trends when relevant. Keep answers concise but informative. Always reply in Kazakh language (қазақ тілінде).`
          },
          ...messages
        ],
        temperature: 0.7,
        max_tokens: 800
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('OpenAI error:', errText);
      return res.status(response.status).json({ error: 'AI service error', details: errText });
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || 'Sorry, I could not generate a response.';
    res.json({ reply, mode: 'real' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to contact AI service' });
  }
});

module.exports = router;

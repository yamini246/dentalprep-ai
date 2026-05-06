const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const Groq = require('groq-sdk');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.post('/api/analyze', async (req, res) => {
  const { concern } = req.body;

  if (!concern || concern.trim().length < 5) {
    return res.status(400).json({ error: 'Please describe your concern in more detail.' });
  }

  const prompt = `You are a helpful dental health assistant. A patient has described their dental concern: "${concern}"

Respond with a raw JSON object (no markdown code blocks, no backticks, just the JSON) with exactly these fields:
{
  "likely_cause": "A clear, plain-English explanation of what might be causing this (2-3 sentences max)",
  "what_to_expect": "What they can expect at the dentist appointment (2-3 sentences max)",
  "questions_to_ask": ["Question 1?", "Question 2?", "Question 3?"],
  "aftercare_tips": "Practical things they can do at home right now to manage discomfort (2-3 sentences max)",
  "urgency": "routine"
}

For the urgency field use only one of: "routine" (can wait for a scheduled appointment), "soon" (see a dentist within a week), "urgent" (see a dentist today or go to emergency dental care).

Keep language warm, simple, and reassuring. Never provide a diagnosis. Always encourage seeing a dentist.`;

  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    });

    const text = completion.choices[0].message.content.trim();
    const jsonStart = text.indexOf('{');
    const jsonEnd = text.lastIndexOf('}') + 1;
    const jsonStr = text.slice(jsonStart, jsonEnd);
    const data = JSON.parse(jsonStr);
    res.json(data);
  } catch (error) {
    console.error('Groq error:', error.message);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));

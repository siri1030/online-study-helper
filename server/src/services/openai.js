import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `You are a study assistant. Given study notes, you must:
1. Write a clear, concise summary (2-4 paragraphs).
2. Extract 5-10 key points as a bullet list.

Respond ONLY with valid JSON in this exact shape, no other text:
{
  "summary": "your summary text here",
  "keyPoints": ["point 1", "point 2", ...]
}`;

export async function generateSummaryWithOpenAI(text) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OpenAI API key is not configured.');
  }
  if (text.length > 50000) {
    throw new Error('Text is too long. Please keep under 50,000 characters.');
  }

  const completion = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: `Study notes:\n\n${text}` },
    ],
    temperature: 0.4,
  });

  const content = completion.choices[0]?.message?.content?.trim();
  if (!content) {
    throw new Error('No response from OpenAI.');
  }

  try {
    const parsed = JSON.parse(content);
    if (!parsed.summary || !Array.isArray(parsed.keyPoints)) {
      throw new Error('Invalid response shape');
    }
    return {
      summary: parsed.summary,
      keyPoints: parsed.keyPoints,
    };
  } catch (e) {
    throw new Error('AI returned invalid format. Please try again.');
  }
}

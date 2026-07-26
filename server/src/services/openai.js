const SYSTEM_PROMPT = `
You are an AI study assistant.

Read the student's study notes and return:
1. A clear, concise summary.
2. Five to ten important key points.

Return only valid JSON in this exact format:
{
  "summary": "Concise summary",
  "keyPoints": [
    "Key point 1",
    "Key point 2"
  ]
}
`;

export async function generateSummaryWithOpenAI(text) {
  const apiKey = process.env.GEMINI_API_KEY;
 const model = process.env.GEMINI_MODEL || "gemini-3.6-flash";
 console.log("Using Gemini model:", model);

  if (!apiKey) {
    throw new Error("Gemini API key is not configured.");
  }

  if (!text || typeof text !== "string" || !text.trim()) {
    throw new Error("Study notes are required.");
  }

  if (text.length > 50000) {
    throw new Error(
      "Text is too long. Please keep it under 50,000 characters."
    );
  }

  const endpoint =
    `https://generativelanguage.googleapis.com/v1beta/models/` +
    `${model}:generateContent`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `${SYSTEM_PROMPT}\n\nStudy notes:\n${text.trim()}`,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: "application/json",
      },
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    const message =
      data?.error?.message ||
      `Gemini API request failed with status ${response.status}.`;

    throw new Error(message);
  }

  const content =
    data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

  if (!content) {
    throw new Error("No response was received from Gemini.");
  }

  let parsed;

  try {
    parsed = JSON.parse(content);
  } catch {
    const cleanedContent = content
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    parsed = JSON.parse(cleanedContent);
  }

  if (!parsed.summary || !Array.isArray(parsed.keyPoints)) {
    throw new Error("Gemini returned an invalid response format.");
  }

  return {
    summary: parsed.summary,
    keyPoints: parsed.keyPoints,
  };
}
const OpenAI = require("openai");

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Score a debate/roast argument using OpenAI.
 * @param {string} argument - The user's argument text
 * @param {string} mode - 'debate' | 'roast'
 * @param {string} topic - The room topic
 * @returns {object} { logic, creativity, clarity, humor, feedback, total }
 */
const scoreArgument = async (argument, mode, topic) => {
  const modeInstructions =
    mode === "debate"
      ? "Focus on logic (0-10) and clarity (0-10). Set humor to 0."
      : "Focus on humor (0-10) and creativity (0-10). Set logic to 0.";

  const systemPrompt = `You are an expert debate and comedy judge for a real-time competition platform.
Evaluate arguments fairly and return ONLY a valid JSON object with no extra text.
${modeInstructions}
Scores must be integers from 0 to 10.`;

  const userPrompt = `Topic: "${topic}"
Mode: ${mode}
Argument: "${argument}"

Return ONLY this JSON:
{
  "logic": <int 0-10>,
  "creativity": <int 0-10>,
  "clarity": <int 0-10>,
  "humor": <int 0-10>,
  "feedback": "<1-2 sentence constructive feedback>"
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 200,
      response_format: { type: "json_object" },
    });

    const raw = response.choices[0].message.content;
    const parsed = JSON.parse(raw);

    // Clamp values 0-10
    const clamp = (v) => Math.max(0, Math.min(10, parseInt(v) || 0));

    const scores = {
      logic: clamp(parsed.logic),
      creativity: clamp(parsed.creativity),
      clarity: clamp(parsed.clarity),
      humor: clamp(parsed.humor),
      feedback: String(parsed.feedback || "Good effort!").slice(0, 300),
    };

    scores.total =
      scores.logic + scores.creativity + scores.clarity + scores.humor;
    return scores;
  } catch (error) {
    console.error("OpenAI scoring error:", error?.message || error);
    // Fallback scores on failure
    return {
      logic: 5,
      creativity: 5,
      clarity: 5,
      humor: 5,
      feedback: "AI scoring temporarily unavailable. Default scores applied.",
      total: 20,
    };
  }
};

module.exports = { scoreArgument };

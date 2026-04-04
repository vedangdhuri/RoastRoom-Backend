const OpenAI = require("openai");

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * GET /api/rooms/suggest-topic?mode=debate|roast
 * Returns a single AI-generated topic string.
 */
const suggestTopic = async (req, res) => {
  const mode = req.query.mode === "roast" ? "roast" : "debate";

  const prompt =
    mode === "roast"
      ? `Generate ONE short, funny, absurd roast battle topic (max 12 words). 
         It should be outrageous, humorous, and perfect for trash-talking between friends. 
         Examples: "Hot dogs are technically sandwiches", "My cat is smarter than you".
         Return ONLY the topic sentence, no quotes, no punctuation at the end.`
      : `Generate ONE sharp, thought-provoking debate topic (max 12 words).
         It should be controversial enough to argue both sides convincingly.
         Examples: "Social media does more harm than good", "Universal basic income is the future".
         Return ONLY the topic sentence, no quotes, no punctuation at the end.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 1.0,
      max_tokens: 50,
    });

    const topic = response.choices[0].message.content.trim();
    res.json({ topic });
  } catch (error) {
    console.error("Topic generation error:", error?.message || error);
    // Fallback if OpenAI fails
    const fallbacks = {
      debate: [
        "Is artificial intelligence a threat to humanity",
        "Social media does more harm than good",
        "Universal basic income is a good idea",
      ],
      roast: [
        "Hot dogs are technically sandwiches",
        "Cereal is just cold soup",
        "Pineapple on pizza is a war crime",
      ],
    };
    const pool = fallbacks[mode];
    const topic = pool[Math.floor(Math.random() * pool.length)];
    res.json({ topic });
  }
};

module.exports = { suggestTopic };

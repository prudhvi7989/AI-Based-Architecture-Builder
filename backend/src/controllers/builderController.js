const { History } = require('../models');
const OpenAI = require('openai');
require('dotenv').config();

let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

async function generateFromAI(prompt) {
  if (!openai) {
    // deterministic fallback (no API key)
    return {
      architecture: `Layered architecture for: ${prompt}`,
      classDiagram: `class User { id name email }\nclass Service { operations() }`,
      useCaseMermaid: `%% Use case mermaid\nusecaseDiagram\nactor User\nUser --> (Request System)`,
      detailedArchitecture: `Detailed architecture explanation for: ${prompt}`,
    };
  }

  const system = `
You are an expert software architect. 
Given a user prompt, return a JSON with:
{
  "architecture": "short overview",
  "classDiagram": "text or mermaid of classes",
  "useCaseMermaid": "mermaid use case diagram",
  "detailedArchitecture": "long explanation with layers, DB, services, scaling, and deployment"
}
Return ONLY JSON, no commentary.
`;

  const user = `Generate architecture for: ${prompt}`;

  // ✅ Correct OpenAI call (new SDK)
  const resp = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    max_tokens: 1500,
    temperature: 0.2,
  });

  const text = resp.choices[0].message.content;
  try {
    return JSON.parse(text);
  } catch (e) {
    return {
      architecture: text,
      classDiagram: '',
      useCaseMermaid: '',
      detailedArchitecture: text,
    };
  }
}

exports.generate = async (req, res) => {
  try {
    const userId = req.user.id;
    const { prompt, title } = req.body;
    if (!prompt) return res.status(400).json({ message: 'Prompt required' });

    const result = await generateFromAI(prompt);
    const history = await History.create({
      userId,
      title: title || prompt.slice(0, 50),
      prompt,
      resultJson: result,
    });

    res.json({ result, history });
  } catch (err) {
    console.error('Builder error:', err);
    res.status(500).json({ message: 'Server error during build' });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const list = await History.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
    });
    res.json(list);
  } catch (err) {
    console.error('Get history error:', err);
    res.status(500).json({ message: 'Failed to load history' });
  }
};

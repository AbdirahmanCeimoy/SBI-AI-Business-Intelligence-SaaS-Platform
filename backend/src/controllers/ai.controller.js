const asyncHandler  = require('express-async-handler');
const AIQuery       = require('../models/AIQuery.model');
const { generateResponse } = require('../services/smartAI.service');

/* OpenAI is optional — loaded only when a real key is configured */
const hasRealOpenAIKey = () => {
  const key = process.env.OPENAI_API_KEY ?? '';
  return key.startsWith('sk-') && key.length > 20 && !key.includes('your_openai_key');
};

let openai;
const getOpenAI = () => {
  if (!openai) {
    const OpenAI = require('openai');
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openai;
};

// POST /api/ai/query
const askAI = asyncHandler(async (req, res) => {
  const { query } = req.body;
  const { company_id, branch_id, _id: user_id } = req.user;

  let response;
  let tokensUsed = 0;

  if (hasRealOpenAIKey()) {
    /* ── OpenAI path ─────────────────────────────────────────────── */
    const completion = await getOpenAI().chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are the AI assistant for SBI — a Business Intelligence SaaS for Somali SMEs. Answer in Somali and English.' },
        { role: 'user',   content: query },
      ],
      max_tokens: 600,
    });
    response   = completion.choices[0].message.content;
    tokensUsed = completion.usage.total_tokens;
  } else {
    /* ── Smart rule-based engine (no API key needed) ─────────────── */
    response = await generateResponse(query, company_id, branch_id);
  }

  const saved = await AIQuery.create({
    user_id, company_id, branch_id,
    query, response, tokensUsed,
  });

  res.json({ response, tokensUsed, queryId: saved._id });
});

// GET /api/ai/history
const getAIHistory = asyncHandler(async (req, res) => {
  const queries = await AIQuery.find({ company_id: req.user.company_id, user_id: req.user._id })
    .sort({ createdAt: -1 }).limit(50);
  res.json(queries);
});

module.exports = { askAI, getAIHistory };

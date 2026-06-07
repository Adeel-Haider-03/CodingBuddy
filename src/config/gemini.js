const { GoogleGenerativeAI } = require("@google/generative-ai");
const logger = require("./logger");

let genAI;
let model;

const initGemini = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    logger.warn("GEMINI_API_KEY not set — AI features will be disabled");
    return null;
  }
  genAI = new GoogleGenerativeAI(apiKey);
  model = genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite-preview" });
  logger.info("Gemini AI initialized (model: gemini-3.1-flash-lite-preview)");
  return model;
};

/**
 * Send a prompt to Gemini and return the text response.
 * @param {string} prompt - The prompt to send
 * @param {string} systemInstruction - System-level instruction
 * @returns {Promise<string>} AI response text
 */
const generateResponse = async (prompt, systemInstruction = "") => {
  if (!model) initGemini();
  if (!model) throw new Error("AI features are not configured. Set GEMINI_API_KEY in .env");

  const fullPrompt = systemInstruction
    ? `${systemInstruction}\n\n---\n\n${prompt}`
    : prompt;

  const result = await model.generateContent(fullPrompt);
  return result.response.text();
};

module.exports = { initGemini, generateResponse };

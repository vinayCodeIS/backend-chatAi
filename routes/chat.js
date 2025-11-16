import express from "express";
import fs from "fs-extra";

const router = express.Router();
const MESSAGES_FILE = "./data/chatHistory.json";
const ANSWERS_FILE = "./data/dummyAnswers.json";

// Helper to get a response based on keywords
const getResponseForInput = (input, answers) => {
  const lower = input.toLowerCase().trim();

  // Greetings
  if (["hi", "hello", "hey"].includes(lower)) {
    return answers.find(a => a.text.toLowerCase().includes("hello")) || { text: "Hello!", table: [] };
  }

  // Project summary
  if (lower.includes("project summary")) {
    return answers.find(a => a.text.toLowerCase().includes("summary")) || null;
  }

  // Client feedback
  if (lower.includes("client feedback")) {
    return answers.find(a => a.text.toLowerCase().includes("client feedback")) || null;
  }

  // Team performance
  if (lower.includes("team performance")) {
    return answers.find(a => a.text.toLowerCase().includes("team performance")) || null;
  }

  // Sprint planning
  if (lower.includes("sprint")) {
    return answers.find(a => a.text.toLowerCase().includes("sprint")) || null;
  }

  // Product ideas
  if (lower.includes("product ideas") || lower.includes("ideas")) {
    return answers.find(a => a.text.toLowerCase().includes("product ideas")) || null;
  }

  // Analytics or sales reports
  if (lower.includes("analytics") || lower.includes("report") || lower.includes("sales")) {
    return answers.find(a => 
      a.text.toLowerCase().includes("analytics") || a.text.toLowerCase().includes("sales")
    ) || null;
  }

  // Default: pick random answer
  if (answers.length > 0) {
    const index = Math.floor(Math.random() * answers.length);
    return answers[index];
  }

  // Fallback
  return { text: "Sorry, I don't have an answer yet.", table: [] };
};

// POST /ask - send message and get bot reply
router.post("/ask", async (req, res) => {
  try {
    const { sessionId, text } = req.body;
    if (!sessionId) return res.status(400).json({ sender: "bot", text: "Session ID is required", table: [] });

    // Read chat history and answers
    const messages = await fs.readJson(MESSAGES_FILE).catch(() => ({}));
    const answers = await fs.readJson(ANSWERS_FILE).catch(() => []);

    // Ensure session exists
    if (!messages[sessionId]) messages[sessionId] = [];

    // Get bot response based on input
    const botAnswer = getResponseForInput(text, answers);

    const response = {
      sender: "bot",
      text: botAnswer.text || "Sorry, I don't have an answer yet.",
      table: botAnswer.table || []
    };

    // Add user message and bot response to chat history
    messages[sessionId].push({ sender: "user", text });
    messages[sessionId].push(response);

    // Save chat history
    await fs.writeJson(MESSAGES_FILE, messages, { spaces: 2 });

    res.json(response);
  } catch (err) {
    console.error("Error in /ask:", err);
    res.status(500).json({ sender: "bot", text: "Something went wrong.", table: [] });
  }
});

// GET /:sessionId - fetch full chat for session
router.get("/:sessionId", async (req, res) => {
  try {
    const messages = await fs.readJson(MESSAGES_FILE).catch(() => ({}));
    res.json(messages[req.params.sessionId] || []);
  } catch (err) {
    console.error("Error in GET /:sessionId:", err);
    res.status(500).json([]);
  }
});

export default router;

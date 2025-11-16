import express from "express";
import fs from "fs-extra";
import { v4 as uuidv4 } from "uuid";

const router = express.Router();
const SESSIONS_FILE = "./data/sessions.json";
const MESSAGES_FILE = "./data/chatHistory.json";

// Get all sessions
router.get("/", async (req, res) => {
  const sessions = await fs.readJson(SESSIONS_FILE);
  res.json(sessions);
});

// Create new session
router.post("/new", async (req, res) => {
  const sessions = await fs.readJson(SESSIONS_FILE);
  const messages = await fs.readJson(MESSAGES_FILE);

  const newSession = {
    sessionId: uuidv4(),
    title: `Session ${sessions.length + 1}`
  };

  sessions.push(newSession);
  messages[newSession.sessionId] = [
    { sender: "bot", text: "Welcome! Start chatting...", table: [] }
  ];

  await fs.writeJson(SESSIONS_FILE, sessions);
  await fs.writeJson(MESSAGES_FILE, messages);

  res.json(newSession);
});

router.get("/table/:sessionId", async (req, res) => {
  const messages = await fs.readJson(MESSAGES_FILE);
  const session = messages[req.params.sessionId] || [];

  // find latest bot message that contains a table
  const lastBotMsg = session.reverse().find(m => m.sender === "bot" && m.table);

  if (!lastBotMsg || !lastBotMsg.table) {
    return res.json([]); // return empty if no table
  }

  res.json(lastBotMsg.table);
});


export default router;

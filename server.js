import express from "express";
import cors from "cors";

import sessionRoutes from "./routes/sessions.js";
import chatRoutes from "./routes/chat.js";

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/sessions", sessionRoutes);
app.use("/api/chat", chatRoutes);

app.listen(5000, () => {
  console.log("Backend running on port 5000");
});

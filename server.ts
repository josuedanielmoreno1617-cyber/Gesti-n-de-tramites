import express from "express";
import path from "path";
import cors from "cors";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { google } from "googleapis";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Initialize Gemini
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

// Ensure the auth header exists and passes token
const getOAuthClient = (accessToken: string) => {
  const oAuth2Client = new google.auth.OAuth2();
  oAuth2Client.setCredentials({ access_token: accessToken });
  return oAuth2Client;
};

app.post("/api/chat", async (req, res) => {
  if (!ai) {
    return res.status(500).json({ error: "Gemini API key not configured" });
  }
  
  try {
    const { messages } = req.body;
    // We use gemini-3.5-flash with search grounding
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: messages,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: "You are a helpful assistant for Panamá Gestión. Answer questions about procedures, complaints, and Mipymes in Panama using up-to-date information.",
      }
    });
    
    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/workspace/email", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "No token provided" });
    const token = authHeader.split(" ")[1];
    const { to, subject, body } = req.body;
    
    const auth = getOAuthClient(token);
    const gmail = google.gmail({ version: "v1", auth });
    
    const utf8Subject = `=?utf-8?B?${Buffer.from(subject).toString("base64")}?=`;
    const messageParts = [
      `To: ${to}`,
      "Content-Type: text/html; charset=utf-8",
      "MIME-Version: 1.0",
      `Subject: ${utf8Subject}`,
      "",
      body,
    ];
    const message = messageParts.join("\n");
    const encodedMessage = Buffer.from(message)
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

    await gmail.users.messages.send({
      userId: "me",
      requestBody: {
        raw: encodedMessage,
      },
    });
    
    res.json({ success: true });
  } catch (error: any) {
    console.error("Gmail Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/workspace/chat", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "No token provided" });
    const token = authHeader.split(" ")[1];
    const { message } = req.body;
    
    const auth = getOAuthClient(token);
    const chat = google.chat({ version: "v1", auth });
    
    // For simplicity we create a message in a space if specified or throw
    // Typically, user creates a space or we use an existing one. 
    // Here we'll just try to list spaces and send to the first one, or create one.
    const spaces = await chat.spaces.list();
    let spaceName = "";
    if (spaces.data.spaces && spaces.data.spaces.length > 0) {
      spaceName = spaces.data.spaces[0].name!;
    } else {
      const newSpace = await chat.spaces.setup({
        requestBody: {
          space: { spaceType: "SPACE", displayName: "Panamá Gestión Notificaciones" }
        }
      });
      spaceName = newSpace.data.name!;
    }
    
    await chat.spaces.messages.create({
      parent: spaceName,
      requestBody: { text: message }
    });
    
    res.json({ success: true, spaceName });
  } catch (error: any) {
    console.error("Google Chat Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/workspace/calendar", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "No token provided" });
    const token = authHeader.split(" ")[1];
    const { summary, description, startDateTime, endDateTime } = req.body;
    
    const auth = getOAuthClient(token);
    const calendar = google.calendar({ version: "v3", auth });
    
    const event = {
      summary,
      description,
      start: {
        dateTime: startDateTime,
        timeZone: "America/Panama",
      },
      end: {
        dateTime: endDateTime,
        timeZone: "America/Panama",
      },
    };
    
    const result = await calendar.events.insert({
      calendarId: "primary",
      requestBody: event,
    });
    
    res.json({ success: true, eventUrl: result.data.htmlLink });
  } catch (error: any) {
    console.error("Google Calendar Error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

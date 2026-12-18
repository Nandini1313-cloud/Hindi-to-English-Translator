import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import dotenv from "dotenv";
import express, { type Request, type Response } from "express";
import OpenAI from "openai";

const serverDirectory = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(serverDirectory, "../../.env") });

const app = express();
const port = Number(process.env.PORT || 3001);

const allowedOrigins = [
  "http://localhost:5173",
  process.env.CORS_ORIGIN,
].filter((origin): origin is string => Boolean(origin));

if (process.env.NODE_ENV !== "production") {
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error("Origin is not allowed"));
      },
    }),
  );
}
app.use(express.json({ limit: "32kb" }));

const apiKey = process.env.OPENAI_API_KEY;
const openai = apiKey ? new OpenAI() : null;

app.get("/api/health", (_request: Request, response: Response) => {
  response.json({
    status: "ok",
    apiKeyConfigured: Boolean(apiKey),
  });
});

app.post("/api/translate", async (request: Request, response: Response) => {
  if (!openai) {
    response.status(500).json({
      error: "OPENAI_API_KEY is not configured. Copy .env.example to .env and add your key.",
    });
    return;
  }

  const text = typeof request.body?.text === "string" ? request.body.text.trim() : "";
  if (!text) {
    response.status(400).json({ error: "Please enter Hindi text to translate." });
    return;
  }
  if (text.length > 3000) {
    response.status(400).json({ error: "Text must be 3000 characters or fewer." });
    return;
  }

  try {
    const result = await openai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      instructions:
        "Translate Hindi text into natural, accurate English. Preserve names and meaning. Return only the English translation, with no explanation or quotation marks.",
      input: text,
    });

    const translation = result.output_text.trim();
    if (!translation) {
      response.status(502).json({ error: "The translation service returned an empty response." });
      return;
    }

    response.json({ translation });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown translation error";
    console.error("Translation failed:", message);
    response.status(502).json({ error: "Translation failed. Please check the server logs and try again." });
  }
});

if (process.env.NODE_ENV === "production") {
  const clientDirectory = path.resolve(serverDirectory, "../../client/dist");
  app.use(express.static(clientDirectory));
  app.get("*", (_request: Request, response: Response) => {
    response.sendFile(path.join(clientDirectory, "index.html"));
  });
}

app.listen(port, () => {
  console.log(`API server listening on http://localhost:${port}`);
});

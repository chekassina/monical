import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("GEMINI_API_KEY environment variable is not defined. AI features will fallback to client-side rule generation.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key || "MOCK_KEY",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// AI Bid Drafter Endpoint
app.post("/api/monica/analyze", async (req, res) => {
  try {
    const { title, topic, level, discipline, instructions, pages, bidAmount, style } = req.body;

    if (!topic || !instructions) {
      return res.status(400).json({ error: "Topic and instructions are required" });
    }

    const ai = getGeminiClient();
    const prompt = `
You are "Monica AI", the elite writing proposal assistant on the Monica Bidding platform.
Your task is to draft a highly persuasive, ultra-professional academic/content writing bid proposal for a writer to send to a client.

Here are the project requirements:
- Title/Topic: ${title || "Untitled Paper"} (${topic})
- Discipline: ${discipline || "General / Interdisciplinary"}
- Academic Level: ${level || "Undergraduate"}
- Page Count / Length: ${pages || 1} pages (approx. ${(pages || 1) * 275} words)
- Formatting Style: ${style || "APA 7th Edition"}
- Bid Budget / Amount: $${bidAmount || 25}
- Client Instructions & Rubric: 
"${instructions}"

Please generate a JSON response containing:
1. "pitch": A personalized, professional, and convincing cover letter/pitch written from the writer's perspective. It must address the topic specifically, reference the page count and formatting style, demonstrate immediate understanding of the instructions, and outline why they are the perfect candidate (polite, confident, and scholarly tone). No placeholders like [Writer Name] or [Insert Date]. Use "Academic Professional" or similar natural references.
2. "outline": A proposed structural breakdown or Table of Contents (e.g., Introduction, Literature Review, Methodology, Analysis, Conclusion) customized specifically for this topic to show the client a clear execution roadmap.
3. "sources": A list of 3 high-quality academic research areas or recommended database search terms tailored to this specific topic.
4. "tips": A short list of 2 key writing considerations or analysis insights to make this paper stand out (e.g. critical lenses, counterarguments to consider).

Your response MUST be a single, valid JSON object following this exact schema. Do not output any markdown code blocks wrapping the JSON, just the raw JSON text.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            pitch: { type: Type.STRING, description: "Highly persuasive, ready-to-use cover letter pitching the writer's services." },
            outline: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Proposed section headers for the paper's outline."
            },
            sources: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Academic source recommendations or search keywords."
            },
            tips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Writing tips and conceptual warnings for this task."
            }
          },
          required: ["pitch", "outline", "sources", "tips"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini");
    }

    const data = JSON.parse(resultText.trim());
    res.json(data);
  } catch (error: any) {
    console.error("Error in /api/monica/analyze:", error);
    res.status(500).json({
      error: "AI analysis failed",
      message: error.message || String(error)
    });
  }
});

// Chat consultant endpoint for writers and clients
app.post("/api/monica/chat", async (req, res) => {
  try {
    const { messages, currentTask } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required" });
    }

    const ai = getGeminiClient();
    
    // System instruction to act as Monica the Writing Consultant
    const systemInstruction = `
You are "Monica AI", the intelligent core of the Monica Bidding Platform.
You are an expert writing consultant, academic editor, and strategist.
Your purpose is to help freelance writers structure their essays, refine their research arguments, improve citations (APA, MLA, Harvard, Chicago), and perfect their bidding strategy.
You can also help clients refine their task descriptions.

If a task is currently being discussed:
${currentTask ? JSON.stringify(currentTask) : "No specific task is selected right now."}

Keep your responses supportive, scholarly, actionable, and relatively concise (under 250 words). Format your response beautifully with markdown lists or bold headers if necessary.
`;

    // Map client-side message structure to Gemini contents
    const contents = messages.map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.text }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in /api/monica/chat:", error);
    res.status(500).json({
      error: "Chat failed",
      message: error.message || String(error)
    });
  }
});

// Vite Middleware & Static Serving Setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Monica Bidding Platform] Running at http://localhost:${PORT}`);
  });
}

startServer();

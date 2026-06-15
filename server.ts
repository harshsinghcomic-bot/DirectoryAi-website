import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// API: Handle AI command prompt to retrieve 5 phone numbers
app.post("/api/gemini/command", async (req, res) => {
  const { command, listings } = req.body;
  if (!command) {
    return res.status(400).json({ error: "Command string is required" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return res.status(400).json({ 
      error: "GEMINI_API_KEY is not configured", 
      details: "Please configure your environment variable GEMINI_API_KEY under Settings > Secrets."
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    // Provide simplified listing context to keep tokens small, fast and accurate
    const contextListings = (listings || []).map((l: any) => ({
      id: l.id,
      name: l.name,
      profession: l.profession,
      category: l.category,
      city: l.city,
      state: l.state,
      phoneNumber: l.phoneNumber,
      address: l.address,
      verified: l.verified,
      rating: l.rating,
      reviewsCount: l.reviewsCount,
      experience: l.experience,
      workingHours: l.workingHours,
      languages: l.languages
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `You are the core intelligence of PublicConnect - India's smartest AI-powered local contact discovery platform (similar to "AI-powered Justdial + Google Search + Local Directory").
Your task is to understand the user's natural language request (in English, Hindi, or Hinglish) and select the absolute best matching listings, detect query parameters, and output a highly helpful answer.

User Search Request: "${command}"

Available Directory Database (with loaded contacts):
${JSON.stringify(contextListings, null, 2)}

Instructions:
1. Analyze the search request. Detect service type, location (city/state), and urgency ("urgent" for hospital/ambulance/blood/emergency; "routine" for plumber/electrician/tutor/etc).
2. Rank and select up to 5 best matching listing IDs from the database. Prioritise verified listings, high ratings, correct category, and accurate cities.
3. Formulate "aiAnswerMarkdown" corresponding directly to the search request.
   - Speak in the style they used (English, Hindi, or Hinglish e.g. "Bhai, Hyderabad me yeh verified plumbers sabse best hain...").
   - Highlight why these listings are chosen (e.g. "Ravi has 12 year experience, Sai is open now").
   - Do not display raw code or JSON in the user visible markdown answer. Use beautiful markdown formatting with lists, emojis, bold, and subheadings.
4. Fill in the JSON schema fields accurately. Keep explanations conversational.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchingIds: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING
              },
              description: "Array of listing IDs that match the query (exactly up to 5)."
            },
            explanation: {
              type: Type.STRING,
              description: "A short, 1-sentence helpful explanation of why these were chosen."
            },
            detectedCategory: {
              type: Type.STRING,
              description: "Detected category."
            },
            detectedCity: {
              type: Type.STRING,
              description: "Detected city."
            },
            urgency: {
              type: Type.STRING,
              description: "Urgency level: urgent or routine."
            },
            aiAnswerMarkdown: {
              type: Type.STRING,
              description: "A beautiful bullet-point or narrative markdown summary answering in standard English, Hindi or conversational Hinglish."
            }
          },
          required: ["matchingIds", "explanation", "detectedCategory", "detectedCity", "urgency", "aiAnswerMarkdown"]
        }
      }
    });

    const textResult = response.text;
    res.json(JSON.parse(textResult || "{}"));
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: "Gemini server error", details: error.message });
  }
});

// Vite Middleware & production static config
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
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();

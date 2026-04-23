import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post("/analyze", async (req, res) => {
  const { resume, jd } = req.body;

  if (!resume || !jd) {
    return res.status(400).json({ error: "Missing resume or job description" });
  }

  try {
    
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `You are an AI resume analyzer.
Analyze the resume against the job description and return ONLY valid JSON with no extra text, no markdown, no code fences.
Use exactly this format:
{
  "score": <number between 0 and 100>,
  "missingSkills": "<comma-separated list of missing skills>",
  "suggestions": "<actionable suggestions to improve the resume for this JD>"
}

Resume:
${resume}

Job Description:
${jd}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Strip accidental markdown fences if any
    const cleaned = text.replace(/```json|```/gi, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      parsed = {
        score: 0,
        missingSkills: "Could not parse AI response",
        suggestions: cleaned,
      };
    }

    res.json(parsed);

  } catch (err) {
    console.error("AI ERROR:", err.message);

    if (err.message?.includes("API_KEY_INVALID") || err.status === 401) {
      return res.status(500).json({
        score: 0,
        missingSkills: "Invalid API key",
        suggestions: "Check your GEMINI_API_KEY in the .env file.",
      });
    }

    if (err.status === 429) {
      return res.status(500).json({
        score: 0,
        missingSkills: "Rate limit exceeded",
        suggestions: "Too many requests. Wait a moment and try again.",
      });
    }

    res.status(500).json({
      score: 0,
      missingSkills: "Server error: " + err.message,
      suggestions: "Check the server console for details.",
    });
  }
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
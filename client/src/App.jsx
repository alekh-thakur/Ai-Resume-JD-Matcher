import { useState } from "react";
import * as pdfjsLib from "pdfjs-dist";

// ✅ CORRECT FIX: Use the local worker bundled with your installed pdfjs-dist
// This avoids CDN version mismatch issues entirely
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

export default function App() {
  const [resume, setResume] = useState("");
  const [jd, setJd] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fileStatus, setFileStatus] = useState("idle"); // "idle" | "loading" | "loaded" | "error"

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileStatus("loading");
    setResume("");
    setResult(null);

    const reader = new FileReader();

    reader.onload = async function () {
      try {
        const typedArray = new Uint8Array(this.result);
        const pdf = await pdfjsLib.getDocument({ data: typedArray }).promise;

        let text = "";
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const strings = content.items.map((item) => item.str);
          text += strings.join(" ") + "\n";
        }

        if (!text.trim()) {
          setFileStatus("error");
          alert("Could not extract text. The PDF might be scanned/image-based.");
          return;
        }

        setResume(text);
        setFileStatus("loaded");
      } catch (err) {
        console.error("PDF Read Error:", err);
        setFileStatus("error");
        alert("Failed to read PDF: " + err.message);
      }
    };

    reader.onerror = () => {
      setFileStatus("error");
      alert("Failed to read file.");
    };

    reader.readAsArrayBuffer(file);
  };

  const analyzeWithAI = async () => {
    if (fileStatus !== "loaded") {
      alert("Please wait for the resume to finish loading.");
      return;
    }
    if (!jd.trim()) {
      alert("Please paste a Job Description.");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("http://localhost:5000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, jd }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData?.suggestions || `Server returned ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error("Backend Error:", err);
      setResult({
        score: 0,
        missingSkills: "Could not reach backend",
        suggestions: err.message || "Make sure the server is running on port 5000.",
      });
    }

    setLoading(false);
  };

  const fileStatusMessage = {
    idle: "",
    loading: "⏳ Reading resume...",
    loaded: "✅ Resume loaded successfully",
    error: "❌ Failed to load resume",
  }[fileStatus];

  return (
    <div className="min-h-screen text-white flex items-center justify-center p-6">
      <div className="w-full max-w-3xl bg-cyan-200 p-6 rounded-2xl shadow-xl">
        <h1 className="text-2xl text-black font-bold mb-4 text-center">AI Resume ↔ JD Matcher</h1>

        <input
          type="file"
          accept="application/pdf"
          onChange={handleFileUpload}
          className="w-full mb-2 text-sm text-black underline"
        />

        {fileStatus !== "idle" && (
          <p className={`text-sm mb-4 ${fileStatus === "error" ? "text-red-400" : "text-gray-400"}`}>
            {fileStatusMessage}
          </p>
        )}

        <textarea
          placeholder="Paste Job Description here..."
          className="w-full h-32 p-3 rounded text-black mb-4 "
          onChange={(e) => setJd(e.target.value)}
        />

        <button
          onClick={analyzeWithAI}
          disabled={fileStatus !== "loaded" || loading || !jd.trim()}
          className="w-full bg-blue-500 hover:bg-blue-600 py-2 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {loading ? "Analyzing..." : "Analyze with AI"}
        </button>

        {result && (
          <div className="mt-6 text-black p-4 rounded-xl space-y-2">
            <p>
              <strong>Match Score: </strong>
              <span
                className={
                  result.score >= 70
                    ? "text-green-400 font-bold"
                    : result.score >= 40
                    ? "text-yellow-400 font-bold"
                    : "text-red-400 font-bold"
                }
              >
                {result.score}%
              </span>
            </p>
            <p>
              <strong>Missing Skills:</strong>{" "}
              <span className="">{result.missingSkills}</span>
            </p>
            <p>
              <strong>Suggestions:</strong>{" "}
              <span className="">{result.suggestions}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
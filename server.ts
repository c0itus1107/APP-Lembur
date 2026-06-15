import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize Google Gen AI Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Large limits for base64 responses if needed
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // API Endpoint: Multi-Turn Chat
  app.post("/api/gemini/chat", async (req, res) => {
    try {
      const { messages, model, systemInstruction } = req.body;

      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Invalid messages format" });
      }

      // Map roles correctly to standard Gemini SDK format: { role: 'user'|'model', parts: [{ text }] }
      const contents = messages.map((m: any) => {
        const sdkRole = m.role === "assistant" || m.role === "model" ? "model" : "user";
        return {
          role: sdkRole,
          parts: [{ text: m.text || m.content || "" }]
        };
      });

      const selectedModel = model || "gemini-3.5-flash";

      const response = await ai.models.generateContent({
        model: selectedModel,
        contents: contents,
        config: {
          systemInstruction: systemInstruction || "Anda adalah asisten lembur pintar.",
          temperature: 0.7,
        },
      });

      res.json({
        role: "model",
        text: response.text || "Mohon maaf, saya belum bisa memformulasikan jawaban saat ini.",
      });
    } catch (error: any) {
      console.error("Chat error:", error);
      res.status(500).json({ error: error.message || "Gagal menghubungi AI" });
    }
  });

  // API Endpoint: Image Generation with Affordance Size (1K, 2K, 4K)
  app.post("/api/gemini/generate-image", async (req, res) => {
    try {
      const { prompt, size } = req.body;

      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const selectedSize = size || "1K"; // 1K, 2K, or 4K

      // Generate content with image-generation capable model
      const response = await ai.models.generateContent({
        model: "gemini-3-pro-image-preview",
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1",
            imageSize: selectedSize as any, // "1K", "2K", "4K"
          },
        },
      });

      let base64Image = "";
      if (response.candidates && response.candidates[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            base64Image = `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`;
            break;
          }
        }
      }

      if (!base64Image) {
        // Fallback text if no image was generated directly or model replied text
        let description = response.text || "";
        return res.status(500).json({
          error: "Model tidak mengembalikan data gambar.",
          textResponse: description,
        });
      }

      res.json({ imageUrl: base64Image });
    } catch (error: any) {
      console.error("Image generation error:", error);
      res.status(500).json({ error: error.message || "Gagal menghasilkan gambar" });
    }
  });

  // Serve static UI / assets depending on production or development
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
    console.log(`Server runs on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Vite/Express Server error on startup:", err);
});

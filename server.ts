import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to support JSON payloads up to 20MB
  app.use(express.json({ limit: "20mb" }));
  app.use(express.urlencoded({ extended: true, limit: "20mb" }));

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // API Route to parse audio scheduling
  app.post("/api/parse-audio", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ 
          error: "A chave da API Gemini não está configurada no servidor (GEMINI_API_KEY)." 
        });
      }

      // Initialize Gemini lazily inside the route
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const { audioData, mimeType, currentDate } = req.body;
      if (!audioData) {
        return res.status(400).json({ error: "Nenhum áudio enviado." });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          {
            inlineData: {
              mimeType: mimeType || "audio/webm",
              data: audioData
            }
          },
          {
            text: `Você é o OnCall Pro Assistant. Analise o áudio acima. Hoje é exatamente dia ${currentDate} (formato YYYY-MM-DD).
                   Extraia as seguintes informações sobre o plantão que o usuário quer agendar:
                   - institutionId: id da instituição mencionada.
                     ID "1": "General Hospital" (Hospital Geral, Geral, etc)
                     ID "2": "Santa Casa" (Santa Casa, ou similar)
                     ID "3": "Downtown Clinic" (Clínica, Clínica do Centro, Consultório)
                     ID "4": "Telehealth" (Telemedicina, Tele, Atendimento Virtual, de casa)
                     Se não mencionado, retorne null.
                   - date: Data do plantão calculada ou parseada em formato YYYY-MM-DD com base no dia de hoje (${currentDate}). Se o áudio falar "hoje", use "${currentDate}". Se disser "amanhã", calcule o dia seguinte. Se for "sábado", "próxima quarta", etc, calcule o dia corretamente.
                   - startTime: Horário de início em formato HH:MM (ex: "7 da manhã" -> "07:00", "7 da noite" ou "19 horas" -> "19:00"). Padrão se não informado: "07:00".
                   - durationHours: Duração do plantão em horas como valor do tipo INTEGER (ex: "plantão de 12 horas" -> 12). Padrão se não informado: 12.
                   - location: Ala, enfermaria ou setor mencionado (ex: "UTI", "Pediatria", "Pronto Socorro"). Padrão se não informado: "Default Ward".
                   - rawTranscript: A transcrição detalhada em texto e em português do que o usuário expressou no áudio.

                   Retorne obrigatoriamente um objeto JSON com essas propriedades exatas.`
          }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              institutionId: {
                type: Type.STRING,
                description: "Matched institution ID: '1', '2', '3', '4', or null."
              },
              date: {
                type: Type.STRING,
                description: "Shift date in 'YYYY-MM-DD' format."
              },
              startTime: {
                type: Type.STRING,
                description: "Shift start time in 'HH:MM' format."
              },
              durationHours: {
                type: Type.INTEGER,
                description: "Shift duration in hours (e.g., 6, 12, 24)."
              },
              location: {
                type: Type.STRING,
                description: "Matched department and ward name, or 'Default Ward'."
              },
              rawTranscript: {
                type: Type.STRING,
                description: "A Portuguese text transcription of the spoken request."
              }
            },
            required: ["institutionId", "date", "startTime", "durationHours", "location", "rawTranscript"]
          }
        }
      });

      const parsedResponse = response.text ? JSON.parse(response.text) : {};
      return res.json(parsedResponse);
    } catch (error: any) {
      console.error("Error in /api/parse-audio:", error);
      return res.status(500).json({ error: error.message || "Erro ao processar áudio." });
    }
  });

  // Vite middleware for development or fallback static serving for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
      root: process.cwd(),
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

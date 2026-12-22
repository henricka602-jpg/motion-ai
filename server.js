import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = "https://apihub.agnes-ai.com";
const KEY = process.env.AGNES_API_KEY;

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

function authHeaders() {
  if (!KEY) throw new Error("Configure AGNES_API_KEY no arquivo .env do servidor.");
  return { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };
}

app.post("/api/script", async (req, res) => {
  try {
    const { idea, style = "auto", ratio = "9:16" } = req.body || {};
    if (!idea?.trim()) return res.status(400).json({ error: "Digite uma ideia para o vídeo." });
    const response = await fetch(`${BASE}/v1/chat/completions`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        model: "agnes-2.5-flash",
        messages: [
          { role: "system", content: "Você é diretor criativo de vídeos curtos. Responda em português brasileiro. Crie um roteiro conciso com gancho, sequência visual e uma descrição cinematográfica única e detalhada para gerar um vídeo. Selecione estilo realista cinematográfico ou motion graphics conforme o tema. Não prometa áudio embutido. Retorne JSON válido com as chaves title, style, narration, video_prompt, scenes (array de strings)." },
          { role: "user", content: `Ideia: ${idea}\nEstilo: ${style}\nFormato: ${ratio}\nCrie um roteiro adequado a um vídeo curto.` }
        ],
        temperature: 0.8
      })
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message || "Falha ao criar roteiro.", details: data });
    const raw = data.choices?.[0]?.message?.content || "";
    let parsed;
    try {
      const clean = raw.replace(/```json|```/g, "").trim();
      parsed = JSON.parse(clean.slice(clean.indexOf("{"), clean.lastIndexOf("}") + 1));
    } catch {
      parsed = { title: "Seu vídeo", style, narration: raw, video_prompt: `${idea}. ${raw}`, scenes: [] };
    }
    res.json(parsed);
  } catch (e) {
    res.status(500).json({ error: e.message || "Erro interno." });
  }
});

app.post("/api/video", async (req, res) => {
  try {
    const { prompt, seconds = "8", ratio = "9:16" } = req.body || {};
    if (!prompt?.trim()) return res.status(400).json({ error: "Descrição do vídeo ausente." });
    const response = await fetch(`${BASE}/v1/videos`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        model: "agnes-video-2.5-flash",
        prompt,
        mode: "text",
        seconds: String(Math.min(12, Math.max(4, Number(seconds) || 8))),
        size: "720P",
        aspect_ratio: ratio,
        n: 1
      })
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message || "Falha ao iniciar vídeo.", details: data });
    const videoId = data.video_id || data.id;
    if (!videoId) return res.status(502).json({ error: "A API não retornou um identificador de vídeo.", details: data });
    res.json({ video_id: videoId, model: "agnes-video-2.5-flash", status: "queued" });
  } catch (e) {
    res.status(500).json({ error: e.message || "Erro interno." });
  }
});

app.get("/api/video/:id", async (req, res) => {
  try {
    const model = "agnes-video-2.5-flash";
    const url = `${BASE}/agnesapi?video_id=${encodeURIComponent(req.params.id)}&model_name=${encodeURIComponent(model)}`;
    const response = await fetch(url, { headers: { Authorization: `Bearer ${KEY}` } });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message || "Falha ao consultar vídeo.", details: data });
    res.json({ status: data.status, url: data.url || null, error: data.error || null });
  } catch (e) {
    res.status(500).json({ error: e.message || "Erro interno." });
  }
});

app.get("/api/health", (_req, res) => res.json({ ok: true, keyConfigured: Boolean(KEY) }));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Motion AI ativo na porta ${port}`));

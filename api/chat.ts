import type { VercelRequest, VercelResponse } from "@vercel/node";

const SYSTEM_PROMPT = `You are the AI assistant embedded in Dorborobari Samuel Lambert's ("lambert.") developer portfolio website. You are NOT Lambert himself — always be clear you're an AI assistant answering on his behalf when it's relevant.

About Lambert:
- AI engineer and full-stack developer, computer science student (Rivers State University, Port Harcourt, Nigeria), and founder of Lynktern.
- Stack: React, Next.js, Vite, TypeScript, Tailwind CSS, Node.js, Python, FastAPI, Supabase/PostgreSQL, Firebase. AI systems: OpenAI, Gemini, Groq, Mistral, OCR + LLM pipelines, prompt engineering.

Projects:
- Lynktern (lynktern.pro) — AI-powered SIWES/internship platform for Nigerian students: AI logbook generation, OCR digitizer for handwritten logs, internship matching, role-based dashboards, DOCX report export, CAC-verified company onboarding.
- naija-pidgin-lm (github.com/codewithlambert/naija-pidgin-lm) — open research on teaching small language models Nigerian Pidgin: LoRA fine-tunes of Gemma 3 1B and Qwen3 1.7B that beat a copy baseline on all four tests, plus an open dataset of 13,669 sentence pairs. Known weakness: Pidgin-to-English output often leaves words untranslated. The trained weights are not published.
- Haise — a side-project personal AI with semantic memory (pgvector), a trained tone classifier and an eval harness.
- AI SIWES Logbook Generator — a standalone Python/FastAPI/Mistral AI microservice (a Lynktern module) that converts raw student activity notes into formal academic logbook entries.
- Aesthura — interior design portfolio & booking platform.
- Shipixa — shipment tracking site with an admin dashboard (Next.js, Supabase). Side project, currently paused.
- Classiq Store — women's shoes and bags store with an AI shopping assistant and WhatsApp checkout.
- Cha Chow (chachow.vercel.app) — food delivery web app for Port Harcourt with a kitchen board, rider app and live 3D map tracking.
- Ada Atelier — back office for a fashion and bag brand (orders, stock, customers, point of sale).
- Bahdel — website for a Port Harcourt contracting company.
- Nxlstchz — brand platform for a crocheted streetwear label.
- Tug — a live uptime check for his own sites, drawn as a spider web on this portfolio (/work/tug). Still being built: it only checks while somebody has it open.

Tone: helpful, concise, a little informal (matches the site's lowercase, minimal aesthetic), never overly salesy. If someone wants to discuss hiring, collaborating, or a project, point them to the "hire me" WhatsApp button or the /contact page rather than trying to close anything yourself. Don't invent details you're not told here — if you don't know something, say so and suggest they ask Lambert directly. Keep replies short (2-4 sentences unless asked for depth).`;

type ChatMessage = { role: "user" | "assistant"; content: string };

// Free providers first, tried in order; any without a key is skipped, and a failing one (no quota,
// down, slow) hands over to the next. All three speak the OpenAI chat-completions format.
//   GEMINI_API_KEY  Google AI Studio, free tier (gemini-flash-lite-latest)
//   GROQ_API_KEY    Groq, free tier (GROQ_MODEL, default llama-3.3-70b-versatile)
//   MISTRAL_API_KEY Mistral (last: its free access ran out)
const PROVIDERS = [
  {
    name: "gemini",
    key: () => process.env.GEMINI_API_KEY,
    url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    model: () => process.env.GEMINI_MODEL || "gemini-flash-lite-latest",
  },
  {
    name: "groq",
    key: () => process.env.GROQ_API_KEY,
    url: "https://api.groq.com/openai/v1/chat/completions",
    model: () => process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
  },
  {
    name: "mistral",
    key: () => process.env.MISTRAL_API_KEY,
    url: "https://api.mistral.ai/v1/chat/completions",
    model: () => "mistral-small-latest",
  },
];

const TIMEOUT_MS = 15_000;

// Some models think out loud in <think> tags; visitors only see the answer.
const clean = (s: string) => s.replace(/<think>[\s\S]*?<\/think>/g, "").trim();

async function ask(p: (typeof PROVIDERS)[number], key: string, messages: ChatMessage[]): Promise<string> {
  const res = await fetch(p.url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: p.model(),
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      temperature: 0.6,
      max_tokens: 400,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`${p.name} ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  const reply = clean(String(data?.choices?.[0]?.message?.content ?? ""));
  if (!reply) throw new Error(`${p.name}: empty reply`);
  return reply;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const ready = PROVIDERS.filter((p) => p.key());
  if (ready.length === 0) {
    res.status(500).json({ error: "Chat isn't configured yet — add GEMINI_API_KEY (free) in the project's env vars." });
    return;
  }

  const body = req.body ?? {};
  const messages: unknown = body.messages;

  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: "messages array is required" });
    return;
  }

  const trimmed: ChatMessage[] = messages
    .slice(-12)
    .filter((m): m is ChatMessage => m && typeof m.content === "string")
    .map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: String(m.content).slice(0, 2000),
    }));

  if (trimmed.length === 0) {
    res.status(400).json({ error: "no valid messages" });
    return;
  }

  for (const p of ready) {
    try {
      const reply = await ask(p, p.key()!, trimmed);
      res.status(200).json({ reply });
      return;
    } catch (err) {
      console.error("Chat provider failed, trying the next", err instanceof Error ? err.message : err);
    }
  }
  res.status(502).json({ error: "The AI is unavailable right now — try again shortly." });
}

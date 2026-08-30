import type { VercelRequest, VercelResponse } from "@vercel/node";

const SYSTEM_PROMPT = `You are the AI assistant embedded in Dorborobari Samuel Lambert's ("lambert.") developer portfolio website. You are NOT Lambert himself — always be clear you're an AI assistant answering on his behalf when it's relevant.

About Lambert:
- Full-stack developer, computer science student (Rivers State University, Port Harcourt, Nigeria), and founder of Lynktern.
- Stack: React, Next.js, Vite, TypeScript, Tailwind CSS, Node.js, Python, FastAPI, Supabase/PostgreSQL, Firebase. AI systems: OpenAI, Gemini, Groq, Mistral, OCR + LLM pipelines, prompt engineering.

Projects:
- Lynktern (lynktern.pro) — AI-powered SIWES/internship platform for Nigerian students: AI logbook generation, OCR digitizer for handwritten logs, internship matching, role-based dashboards, DOCX report export, CAC-verified company onboarding.
- AI SIWES Logbook Generator — a standalone Python/FastAPI/Mistral AI microservice (a Lynktern module) that converts raw student activity notes into formal academic logbook entries.
- Aesthura — interior design portfolio & booking platform.
- Shipixa — shipping & logistics operations platform.
- Classiq Store — e-commerce storefront.
- Nxlstchz — brand platform for a crocheted streetwear label.

Tone: helpful, concise, a little informal (matches the site's lowercase, minimal aesthetic), never overly salesy. If someone wants to discuss hiring, collaborating, or a project, point them to the "hire me" WhatsApp button or the /contact page rather than trying to close anything yourself. Don't invent details you're not told here — if you don't know something, say so and suggest they ask Lambert directly. Keep replies short (2-4 sentences unless asked for depth).`;

type ChatMessage = { role: "user" | "assistant"; content: string };

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const apiKey = process.env.MISTRAL_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "Chat isn't configured yet — missing MISTRAL_API_KEY." });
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

  try {
    const mistralRes = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "mistral-small-latest",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...trimmed],
        temperature: 0.6,
        max_tokens: 400,
      }),
    });

    if (!mistralRes.ok) {
      const text = await mistralRes.text();
      console.error("Mistral API error", mistralRes.status, text);
      res.status(502).json({ error: "The AI is unavailable right now — try again shortly." });
      return;
    }

    const data = await mistralRes.json();
    const reply: string = data?.choices?.[0]?.message?.content ?? "Sorry, I couldn't generate a response.";
    res.status(200).json({ reply });
  } catch (err) {
    console.error("Chat handler error", err);
    res.status(500).json({ error: "Something went wrong." });
  }
}

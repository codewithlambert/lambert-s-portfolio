# lambert.

The portfolio of Dorborobari Samuel Lambert, AI engineer and full-stack developer: https://lambert-s-portfolio.vercel.app

The home page is a spider lit by your cursor. Click, and it shoots a web. The metal is shaded in a small WebGL shader with Lambert's cosine law (`src/components/SpiderHero.tsx`), and the web is a spring simulation on a canvas.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # builds, then writes a readable HTML copy of every page
```

## Where things are

| Path | What |
|---|---|
| `src/lib/projects.ts` | every project and case study |
| `src/lib/motion.ts` | the films |
| `src/components/` | the hero, the project panel, the GitHub graph |
| `src/routes/` | one file per page |
| `scripts/prerender.mjs` | writes each page's text for readers without JavaScript |
| `api/chat.ts` | the chat assistant (needs `GEMINI_API_KEY`, `GROQ_API_KEY` or `MISTRAL_API_KEY`) |

The contact form needs `VITE_WEB3FORMS_ACCESS_KEY`.

Built with React, TypeScript, Vite, TanStack Router and Tailwind CSS.

## Research

[naija-pidgin-lm](https://github.com/codewithlambert/naija-pidgin-lm): teaching small language models Nigerian Pidgin.

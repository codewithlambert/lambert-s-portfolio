# lambert. — portfolio

Personal site of **Dorborobari Samuel Lambert**: full-stack developer and founder of [Lynktern](https://lynktern.pro).

**Live:** [lambert-s-portfolio.vercel.app](https://lambert-s-portfolio.vercel.app)

It shows case studies for my product and client work, a motion design reel, my services and my résumé. There's also an AI chat widget that answers questions about my work.

## Stack

- **React 18 + TypeScript**, bundled with **Vite**
- **TanStack Router** (file-based routes) and **TanStack Query**
- **Tailwind CSS**, **Framer Motion**
- **Vercel** for hosting, analytics and the serverless chat endpoint
- **Mistral AI** behind `api/chat.ts` for the chat widget
- **Web3Forms** for the contact and booking forms
- **Vitest** + Testing Library for tests

## Pages

| Route | What's there |
|-------|--------------|
| `/` | Hero, selected work, motion reel, tech stack |
| `/work` | All projects |
| `/work/:projectId` | Case study: problem, how it works, stack, impact |
| `/motion` | Motion design work |
| `/services` | What I build and how I work |
| `/about` | Background and skills |
| `/resume` | Résumé |
| `/contact` | Contact and booking forms |

## Project layout

```
api/chat.ts           serverless chat endpoint (Mistral)
public/               images, screenshots, motion videos
src/
  routes/             one file per page (TanStack file routes)
  components/         navigation, chat widget, cursor, spider visuals, etc.
  hooks/              scroll, parallax, magnetic and reduced-motion hooks
  lib/projects.ts     project and case study content
  lib/motion.ts       motion reel content
  lib/config.ts       site config and links
```

To add or edit a project, change `src/lib/projects.ts`. The home page, `/work` and the case study pages all read from it.

## Running locally

```bash
npm install
cp .env.example .env.local   # fill in the keys
npm run dev                  # http://localhost:3000
```

| Script | Does |
|--------|------|
| `npm run dev` | Dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm test` | Run tests |

### Environment variables

| Name | Used for |
|------|----------|
| `VITE_WEB3FORMS_ACCESS_KEY` | Contact and booking forms |
| `MISTRAL_API_KEY` | Chat widget (server-side only, set in Vercel too) |

## Deploying

See [DEPLOY.md](./DEPLOY.md).

## Contact

- Site: [lambert-s-portfolio.vercel.app/contact](https://lambert-s-portfolio.vercel.app/contact)
- X: [@_yk_lambert](https://x.com/_yk_lambert)
- GitHub: [@codewithlambert](https://github.com/codewithlambert)

© 2026 lambert. All rights reserved.

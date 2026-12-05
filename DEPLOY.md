# Deploying

The site is a Vite single-page app with one serverless function (`api/chat.ts`). It's hosted on **Vercel**.

## Vercel

`vercel.json` already sets the build command (`npm run build`), the output folder (`dist`) and the SPA rewrite, so you can deploy either way:

- **Git:** pushing to `main` deploys to production. Other branches get preview URLs.
- **CLI:** `npx vercel --prod`

Add these in **Project Settings → Environment Variables**:

| Name | Notes |
|------|-------|
| `VITE_WEB3FORMS_ACCESS_KEY` | Contact and booking forms. Vite embeds it in the build, so redeploy after changing it. |
| `MISTRAL_API_KEY` | Chat widget. Only the serverless function reads it, and it never reaches the browser. |

## Netlify (alternative)

`netlify.toml` has the build settings and the SPA redirect. Netlify won't run the chat endpoint unless you port `api/chat.ts` to a Netlify Function, though. Everything else works.

## Before you deploy

```bash
npm run build && npm run preview   # check the production build locally
npm test
```

Then check that:
- every route loads, including after a refresh on `/work/<slug>`
- the contact form submits
- the chat widget replies (needs `MISTRAL_API_KEY`)

## Troubleshooting

- **404 when refreshing a page:** the SPA rewrite is missing. Check `vercel.json` / `netlify.toml`.
- **Images missing:** files must live in `public/`, and paths must start with `/`.
- **Chat says "isn't configured yet":** `MISTRAL_API_KEY` isn't set for that environment. Add it, then redeploy.
- **Chat says "the AI is unavailable":** Mistral returned an error. Check the function logs in Vercel.

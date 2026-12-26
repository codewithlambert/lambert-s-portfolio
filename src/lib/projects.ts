export type Project = {
  slug: string;
  title: string;
  desc: string;
  tagline: string;
  tags: string[];
  problem: string;
  overview: string;
  features: string[];
  howItWorks: string;
  stack: string[];
  live?: string;
  /** Where it stands, for projects without a live link. */
  status?: string;
  github?: string;
  impact: string;
  challenges?: string[];
  future: string[];
  img: string;
  imgClass?: string;
  /** Overrides the default grayscale/dim treatment used for photo screenshots — set for text-heavy screenshots (e.g. code/API responses) that need to stay legible at rest. */
  imgFilterClass?: string;
  featured?: boolean;
  /** Muted looping video shown in place of the screenshot on featured cards and case studies. */
  video?: string;
  /** Short silent loop for cards. */
  videoLoop?: string;
  /** Client or employer, shown on the case study. */
  client?: string;
};

export const PROJECTS: Project[] = [
  {
    slug: "lynktern",
    title: "lynktern",
    desc: "your whole degree, in one app.",
    tagline: "it started with siwes. now it runs a nigerian student's whole degree: timetable, courses, notes, exams, internship, report and final-year project.",
    tags: ["ai", "saas", "education"],
    problem:
      "nigerian students run their degree on paper and luck. logbooks written by hand. reports assembled the night before, in a format nobody explained. placements found through whoever you know. and between all that, studying from blurry photos of a friend's notes, pdfs buried in whatsapp groups and a timetable that changes without warning. every tool they had solved one corner of the problem, if it solved anything at all.",
    overview:
      "so I built one system for all of it. lynktern started as a siwes tool: logbooks, reports, placements. then it became the companion students open every day. the timetable that knows your next class. every course broken down topic by topic. an ai tutor that answers from your own notes and shows you the page. flashcards, mock tests and a revision plan for exam week. and when siwes comes, it's already waiting: the logbook, the supervisor, the report in your school's format, the internship that actually fits what you did.",
    features: [
      "companion home with a today card, streaks, habits and a weekly check-in",
      "timetable, next class and deadline countdowns, read straight from a photo of the school's timetable",
      "every course broken into topics, with a full lesson for each and the student's own pages linked beside it",
      "ai tutor and course notebook that answer from the student's notes, class files and past papers, citing every page",
      "notes tagged to the course outline by meaning, grouped by topic and week, with coverage of what's still missing",
      "flashcards with spaced review and duels against classmates, mock tests and a daily revision plan for exams",
      "class spaces where the course rep shares materials and past papers, with the topics that keep coming up",
      "gpa and cgpa tracker, a settling-in checklist for new students, and final-year project and research tools",
      "siwes logbook entries written from rough notes, in each school's style, plus catch-up from photos of an old paper logbook",
      "siwes reports in the school's own format, ai mock defense practice, and a supervisor review workflow",
      "semantic internship matching: a listing compared with everything the student actually logged",
      "role-based dashboards for students, companies, supervisors and admins, with privacy enforced in the database",
    ],
    howItWorks:
      "next.js on vercel with supabase (postgres, auth, storage, row-level security). text generation goes through a provider chain (mistral, groq, openrouter and others) with timeouts and fallbacks, and a separate python/fastapi service as the last resort. slow ai work (photo ocr, report drafts, document reading) runs as background jobs in a supabase edge function with its own time budget, and the app polls for results. embeddings (gemini, 768 dimensions) live in pgvector: similarity for matching, topic tagging and retrieval runs in sql, behind the same access checks as everything else. an ai health job, per-feature quotas and cost tracking keep it running on a student budget.",
    stack: ["next.js", "typescript", "react", "tailwind css", "supabase", "postgresql", "pgvector", "supabase edge functions", "deno", "python", "fastapi", "mistral ai", "gemini api", "groq api", "openrouter", "vercel"],
    live: "https://lynktern.pro",
    impact: "live, with 429 students signed up. what used to be a notebook, a whatsapp group, a printed timetable and a prayer is one app that knows their courses, their notes and their next deadline.",
    challenges: [
      "never inventing work: prompts that keep a vague input vague, and ocr that marks [illegible] instead of guessing",
      "staying fast on vercel's short function limits by moving long ai work into background jobs",
      "handwritten notes full of ocr misspellings, which keyword search misses and semantic search catches",
      "privacy across four roles: a company only ever sees similarity numbers for students who allow it, never their entries",
    ],
    future: [
      "lessons that teach from the student's own pages for each topic",
      "an evaluation set for the logbook generator and the ocr readers",
      "calibrating match and topic thresholds from real student behaviour",
    ],
    img: "/shot-lynktern.webp",
    video: "/motion/lynktern-whole-degree.mp4",
    videoLoop: "/motion/reel-loop.mp4",
    featured: true,
  },
  {
    slug: "naija-pidgin-lm",
    status: "open source",
    title: "naija-pidgin-lm",
    desc: "I taught two small ai models pidgin.",
    tagline: "I measured how badly small ai models handle nigerian pidgin, then fine-tuned two of them to do better, on free gpus.",
    tags: ["research", "ai", "llm"],
    problem:
      "tens of millions of nigerians speak pidgin, but small open models either copy the english back or write something that isn't real pidgin. the usual translation score hides it: before training, copying the english word for word beat every small model I tested at english to pidgin.",
    overview:
      "so I built the whole loop: a study of what pidgin costs in tokens, a baseline test, two lora fine-tunes, a tiny gpt written from scratch, and an open dataset with every row's licence kept. everything runs on a laptop or a free kaggle or colab gpu.",
    features: [
      "lora fine-tunes of gemma 3 1b and qwen3 1.7b, trained in under an hour each on a free t4",
      "every score compared with a copy baseline, so a model can't look good by doing nothing",
      "a check that counts pidgin words left in the english output, which the score misses",
      "paired bootstrap on the comparison between the two models, to tell a real gap from luck",
      "an open dataset: 13,669 english-pidgin pairs, a 4,001-word list and cleaned naija wikipedia text",
      "a tokenizer study: bbc-style pidgin costs about the same as english, phonetic spelling costs 1.24 to 1.32 times more",
      "a character-level gpt written from scratch in pytorch and trained on pidgin text alone",
    ],
    howItWorks:
      "training rows that share any 8-word run with the 500-sentence warri test set are dropped before training. each model gets a rank-16 lora adapter on the same 8,000 examples, then retakes the test in both directions and in two pidgin spellings. the saved outputs are scored on a laptop with chrf++ and checked for copying.",
    stack: ["python", "pytorch", "lora", "hugging face", "qwen3", "gemma 3", "sacrebleu", "kaggle", "colab"],
    github: "https://github.com/codewithlambert/naija-pidgin-lm",
    impact:
      "both trained models beat the copy baseline on all four tests. on bbc-style english to pidgin, qwen3 1.7b went from 65.8 to 83.4 chrf++ and gemma 3 1b from 47.2 to 83.1, against 71.4 for copying. the code, dataset, scores and model outputs are public. the trained weights are not, because part of the training text has no stated licence.",
    challenges: [
      "still broken: going from pidgin to english, both models often leave pidgin words untranslated, and the score hides it",
      "a metric that rewards copying, so every number needs a baseline and a human reading the output",
      "pidgin has no single spelling, so each model is tested on two",
      "keeping text I can train on apart from text I can legally share",
    ],
    future: [
      "retrain on the open dataset in both directions, so the weights can be released",
      "ratings from more native speakers: so far one person has rated ten sentences",
    ],
    img: "/shot-pidgin.webp",
    imgClass: "object-contain bg-[#0d0d0d]",
    imgFilterClass: "brightness-100",
  },
  {
    slug: "haise",
    status: "not public yet",
    title: "haise",
    desc: "an ai that remembers me.",
    tagline: "a personal ai with a mouth on it. it remembers what matters, reads the tone of what you said, and shows up as a hologram that reacts.",
    tags: ["side-project", "ai", "ml"],
    problem:
      "every assistant I used forgot me between chats and answered a joke and a breakdown in the same polite voice. I wanted one that knew my projects, could tell banter from a bad day, and had an actual personality: sharp, sarcastic, but on my side.",
    overview:
      "haise started as a flask chatbot with a long personality prompt. it turned into a small ml project: semantic long-term memory in postgres, a tone classifier I trained and measured, a test suite for its behaviour, and a holographic avatar that changes with its mood. built for fun, mostly late at night.",
    features: [
      "long-term memory searched by meaning, not keywords: ask 'can my laptop train models?' and it finds the fact about 8gb of ram",
      "haise saves facts on its own through a remember tool, and skips jokes and banter",
      "a tone classifier with six moods (playful, frustrated, serious, excited, curious, vulnerable) that changes how it answers",
      "web search as a tool, with groq as the main model and gemini as the fallback",
      "a holographic avatar that tints and gestures by tone, glows with its voice, leans in while you type and mutters when you go quiet",
      "a retrieval benchmark and a behaviour eval harness with an llm judge",
      "a lora fine-tune notebook that runs on a free kaggle gpu, since my laptop can't train",
    ],
    howItWorks:
      "every message is embedded once with gemini (768 dimensions). that one vector does two jobs: a cosine search over memories in supabase pgvector (hnsw index), and the input to the tone classifier. the persona, the detected tone and the retrieved memories go into the system prompt, then groq answers with tools for web search and saving facts, falling back to gemini if it fails. the browser plays the avatar: tone sets its colour and gesture, speech drives its glow.",
    stack: ["python", "flask", "supabase", "postgresql", "pgvector", "scikit-learn", "gemini api", "groq api", "numpy", "javascript", "vercel"],
    impact:
      "a measured upgrade, not a vibe. on a 60-question benchmark the old keyword memory found the right fact in its top 3 only 35% of the time, and 23% when the question was reworded. the tone classifier scores 0.60 macro-f1 across six moods on cross-validation, against 0.17 for guessing, before any of my real messages are labelled.",
    challenges: [
      "one embedding call per message shared by memory and tone, so the ml adds no extra api round trips",
      "teaching it what not to remember: jokes, insults and hypotheticals stay out",
      "a personality that roasts you during banter but drops it when you're actually struggling",
      "no gpu: everything heavy runs through apis or a free cloud notebook",
    ],
    future: [
      "gemini-embedding results on the benchmark next to the keyword baseline",
      "retrain the tone model on my own labelled messages",
      "gesture video loops, then a live 3d version of the avatar",
    ],
    img: "/shot-haise.webp",
    imgClass: "object-cover object-top",
  },
  {
    slug: "cha-chow",
    title: "cha chow",
    client: "cha chow",
    desc: "jollof from the kitchen to your gate.",
    tagline: "a food delivery web app for port harcourt, with its own kitchen board, rider app and live 3d map",
    tags: ["client-work", "food delivery", "maps"],
    problem:
      "ordering food in port harcourt usually means calls, screenshots of a menu and a rider who is \"almost there\" for an hour. students also had no simple way to sell food or earn by delivering it.",
    overview:
      "cha chow puts the customer, the kitchen and the rider on one order. the customer picks a dish and follows it to the gate, the kitchen works from its own board, and the rider has an app for the trip. it speaks a little pidgin, because the people using it do.",
    features: [
      "menu by craving, dish pages, a shared bag and guest-friendly browsing",
      "live tracking on a 3d map of the town, built from real street data",
      "a kitchen board and a rider app that share one order with the customer",
      "a spinner that picks a main, a side and a drink when you can't decide",
      "ordering for someone else, with a slip you can share",
      "students can apply to sell food or ride, and only get in once approved",
    ],
    howItWorks:
      "react and vite on supabase. nobody writes to a table directly: every change goes through a database function that checks who is asking, and prices are worked out there too. the map reads open street data in the browser, finds the way along the roads and builds the streets in three.js. if that can't load, a flat map takes over.",
    stack: ["react", "vite", "supabase", "postgresql", "three.js", "maplibre", "vercel"],
    live: "https://chachow.vercel.app",
    impact: "the site, kitchen board and rider app are live. kitchens keep 90% of their food sales.",
    challenges: [
      "drawing a town in 3d on a phone without a paid map service",
      "keeping three people in step on the same order",
      "making prices and permissions impossible to change from the browser",
    ],
    future: ["card payments", "more kitchens and riders"],
    img: "/shot-chachow.webp",
    imgClass: "object-cover object-left-top",
  },
  {
    slug: "ada-atelier",
    title: "ada atelier",
    client: "ada atelier",
    desc: "a fashion brand, run from one screen.",
    tagline: "the back office behind the ada atelier store: orders, stock, customers, marketing and point of sale",
    tags: ["client-work", "e-commerce", "dashboard"],
    problem:
      "a growing fashion and bag brand was running orders, stock, discounts and in-person sales across chats, spreadsheets and memory. nobody had one view of what sold, what shipped or what was running low.",
    overview:
      "I was brought on to build the admin for the ada atelier store: one back office where staff manage orders, products, customers, campaigns, discounts, the online storefront and in-store sales, with sign-in and staff roles on supabase.",
    features: [
      "overview with sales report, latest transactions and best sellers",
      "orders with status tabs, search, channel filter, bulk actions, csv export and a status-step detail panel",
      "products in grid and list views with stock warnings, photo upload and colourways",
      "customer segments and profiles with full order history",
      "analytics: revenue, sales by category, top cities and traffic sources",
      "marketing campaigns and discount codes with usage bars and live switches",
      "online store controls: maintenance mode, announcement bar, domain, payments, seo and pages",
      "point of sale with tap-to-add, colours, vat, cash / card / transfer and receipts",
      "ctrl k command menu to jump to any section, product, order or customer",
      "marking an online order shipped emails the customer automatically",
    ],
    howItWorks:
      "a react single-page app (vite, tailwind css, recharts) sits on supabase. staff sign in with roles enforced by the database, notifications arrive live, and every list maps to a table in a single schema. overview, analytics and marketing read live data, and a one-click demo mode gives prospects a view-only tour.",
    stack: ["react", "typescript", "vite", "tailwind css", "recharts", "supabase", "postgresql"],
    live: "https://adaatelier.vercel.app",
    impact:
      "gives the brand one place to run the business, from the online store to the counter, replacing scattered chats and spreadsheets.",
    challenges: [
      "designing nine dense sections that still feel calm to use every day",
      "staff roles and sign-in locked down at the database level",
      "one data model shared by online orders and in-store point of sale",
    ],
    future: ["move remaining sections from sample data to live tables", "inventory alerts by sms", "multi-location stock"],
    img: "/shot-adaatelier.webp",
    imgClass: "object-cover object-top",
  },
  {
    slug: "bahdel",
    title: "bahdel",
    client: "bahdel contracting services",
    desc: "a contractor's site with nothing made up.",
    tagline: "a full rebuild of the website for bahdel contracting services: civil works, fabrication, painting, supplies, maintenance and manpower supply",
    tags: ["client-work", "website", "design"],
    problem:
      "bahdel's old site was a generic template: placeholder projects, a mock team, a contact form that couldn't actually send, an admin that wasn't safe to keep, and a quote tool showing prices in dollars nobody had agreed to.",
    overview:
      "I rebuilt it from a video reference of an industrial editorial site, then made it bahdel's own: the crane from their shield logo became a lattice divider, drawings-style dimension lines run under the headlines, a hazard-stripe band carries the six trades, and every section is numbered like a sheet in a drawing set. every figure on the page is one the company confirmed.",
    features: [
      "intro where the shield logo draws itself, then twelve columns lift away to reveal the page (once per visit, skipped for reduced motion)",
      "fixed three-part nav whose section index updates as you scroll: site, capacity, trades, sectors, method, portfolio, enquire",
      "chamfered-panel design system with drafting lines, seam nodes and a single orange accent",
      "custom line-art icon for each trade, drawn as doubled strokes like engineering drawings",
      "method section that pins on phones and turns vertical scroll into a right-to-left run through the five phases",
      "enquiry form that sends through emailjs when configured and otherwise hands over a prefilled email or whatsapp message, never pretending it sent",
      "quote request builder that replaced the old made-up price calculator",
      "sitemap, structured data for a general contractor, branded share image, favicon and 404",
    ],
    howItWorks:
      "next.js 16 app router with typescript and tailwind css. company facts live in one content file, so a figure like the project count changes everywhere at once. photography is resized by unsplash's cdn through a custom image loader, and every stock image that could be mistaken for a real job is labelled. the old admin was removed rather than patched, since nobody used it and its storage didn't persist on vercel.",
    stack: ["next.js", "typescript", "react", "tailwind css", "radix ui", "react hook form", "zod", "emailjs", "vercel"],
    live: "https://bahdelcs.vercel.app",
    impact:
      "gives a growing contracting company a site that looks like the trade it's in, built on facts the company signed off, with no placeholder content left.",
    challenges: [
      "taking the reference's visual language without copying its wording, brand or layout one-to-one",
      "refusing to invent projects, figures or team members, and designing honest empty states instead",
      "recomposing an asymmetric desktop layout for phones rather than just stacking it",
    ],
    future: ["real site photography from bahdel's jobs", "the full list of completed projects", "people section once roles are confirmed"],
    img: "/shot-bahdel.webp",
    imgClass: "object-cover object-top",
  },
  {
    slug: "tug",
    status: "building",
    title: "tug",
    desc: "a web that feels it when one of my sites goes down.",
    tagline: "an uptime checker that looks like a spider's web. every live site I've built is a thread, and a dead one snaps.",
    tags: ["side-project", "monitoring", "tools"],
    problem:
      "a website never tells you it's down. the customer finds out first, then the owner, and the person who built it hears last.",
    overview:
      "tug ties every live site I've built to one web. each check asks the real site for its home page. a quick site keeps its thread tight, a slow one hangs slack, and one that doesn't answer snaps while the spider goes to look.",
    features: [
      "real checks on every live project, at most once a minute however many people are watching",
      "a site only counts as down after two misses, so one bad moment isn't an outage",
      "slack in the thread shows how slow the answer was",
      "cut a thread yourself to see what an outage looks like",
    ],
    howItWorks:
      "one serverless function asks a fixed list of sites for their home page and times the answer. the result is cached for a minute. the page draws the web in svg and shakes the threads whenever a new check comes in. if the checker itself can't be reached, it says so and shows no result.",
    stack: ["react", "typescript", "svg", "vercel functions"],
    impact: "it runs on this site right now. today it only checks when somebody has it open.",
    challenges: ["telling a slow site from a dead one", "never showing a green light it hasn't earned"],
    future: ["checks that run on their own, day and night", "a message to my phone when a thread snaps", "certificate and domain expiry dates"],
    img: "/shot-tug.webp",
    imgClass: "object-cover",
  },
  {
    slug: "ai-siwes-logbook-generator",
    status: "running inside lynktern",
    title: "ai siwes logbook generator",
    desc: "keeps the logbook writing when every main ai is down.",
    tagline: "a python/fastapi microservice that keeps logbook writing working when the main ai providers fail",
    tags: ["ai", "python", "llm"],
    problem:
      "writing formal, consistent siwes logbook entries from raw daily or weekly activity is repetitive and time-consuming, and manually written entries vary wildly in structure and tone.",
    overview:
      "a small python/fastapi microservice that turns raw activity notes into a formal siwes entry. in lynktern it is the last fallback: when every provider in the main chain fails, this service still returns real ai-written text instead of a plain template.",
    features: [
      "raw activities and skills in, a formal first-person entry and a one-line summary out",
      "json-mode output, checked for the right shape before it is returned",
      "stateless by design: no database, no ocr, no user sessions",
      "a shared internal secret between this service and the lynktern backend",
    ],
    howItWorks:
      "lynktern's backend posts the student's activities to the service with an internal secret. it asks mistral for a json object with the entry and a summary, rejects anything empty or malformed, and returns a clean 502 when the model fails, so the caller can drop to its plain template. the backend calls it with a short timeout because it only runs after the main providers have already used most of the time budget.",
    stack: ["python", "fastapi", "mistral ai", "prompt engineering"],
    impact:
      "keeps logbook writing working for students even when every main ai provider is down.",
    future: [
      "follow each school's logbook style, as the main generator now does",
      "retry with a second model before giving up",
      "tests for the response checks",
    ],
    img: "/shot-logbookai.webp",
    imgClass: "object-contain bg-white p-3",
    imgFilterClass: "brightness-100",
  },
  {
    slug: "aesthura",
    title: "aesthura",
    desc: "see the rooms, then book the designer.",
    tagline: "interior design portfolio and booking platform",
    tags: ["portfolio", "client-work", "design-system"],
    problem:
      "interior designers often rely on scattered platforms like instagram or whatsapp to showcase their work and manage clients. there is no structured system to present projects or handle bookings professionally.",
    overview:
      "aesthura is a digital platform for an interior design business to showcase completed work and let clients book services directly. it combines a clean portfolio experience with a simple booking system.",
    features: [
      "project showcase gallery",
      "service presentation",
      "client booking system",
      "structured portfolio layout",
      "responsive design for mobile and desktop",
    ],
    howItWorks:
      "visitors explore completed interior projects, view design styles and services, select a service, then submit a booking request through the platform.",
    stack: ["next.js", "tailwind css", "frontend-focused architecture"],
    live: "https://aesthura.vercel.app",
    impact:
      "provides a professional digital presence for the business and replaces informal client communication with a structured booking flow.",
    challenges: [
      "designing a layout that highlights visual work effectively",
      "keeping the interface minimal while still informative",
      "building a simple but functional booking flow",
    ],
    future: [
      "calendar-based booking system",
      "admin dashboard for managing clients",
      "client communication integration",
    ],
    img: "/shot-aesthura.webp",
    imgClass: "object-cover object-left-top",
  },
  {
    slug: "shipixa",
    status: "paused",
    title: "shipixa",
    desc: "where's my parcel, answered without a call.",
    tagline: "shipment tracking for customers, with an admin dashboard behind it",
    tags: ["side-project", "logistics", "tracking"],
    problem:
      "customers want to know where a shipment is without calling to ask, and the person sending it needs one place to post updates.",
    overview:
      "shipixa is a tracking site with a separate admin dashboard. admins create shipments and post each update. customers follow them with a tracking code and their email.",
    features: [
      "tracking by code and email, with a timeline of every update",
      "customer accounts that keep linked shipments in one dashboard",
      "a map of shipment origins and destinations",
      "several packages per shipment, with images",
      "emails to the customer when an update is posted",
    ],
    howItWorks:
      "an admin posts an update with a status and location. it is saved in supabase, added to the shipment's timeline, and an email goes to the customer with a link back to the tracking page.",
    stack: ["next.js", "typescript", "supabase", "tailwind css", "leaflet", "resend"],
    impact: "a side project, built as two next.js apps: the tracking site and the admin dashboard. it is currently paused.",
    challenges: [
      "keeping the customer site and the admin dashboard separate",
      "making a shipment's history readable at a glance",
    ],
    future: ["automatic updates from carriers", "delivery exception alerts"],
    img: "/shot-shipixa.webp",
    imgClass: "object-cover",
  },
  {
    slug: "classiq-store",
    title: "classiq store",
    desc: "a shoe and bag store with a stylist built in.",
    tagline: "an online store for women's shoes and bags, with an ai shopping assistant and checkout on whatsapp",
    tags: ["e-commerce", "ai", "web"],
    problem:
      "shoppers want to find a pair of shoes or a bag that fits their budget without digging through a cluttered store or waiting for a reply in the dms.",
    overview:
      "classiq is a storefront for women's shoes and bags. shoppers browse by category, search, fill a bag and finish the order on whatsapp. if they aren't sure what to pick, nova, the ai assistant, helps them shop to a budget.",
    features: [
      "catalogue of shoes and bags with category filters and search",
      "nova, an ai assistant for budgets, styling and finding products",
      "bag and checkout that hands the order over on whatsapp",
      "a bag customiser: type, colour and quantity",
      "customer accounts",
      "a journal for style notes",
    ],
    howItWorks:
      "products live in supabase and are grouped by category. the shopper fills a bag and sends the order through whatsapp. nova runs on groq and answers questions about the pieces in the store.",
    stack: ["next.js", "typescript", "supabase", "groq api"],
    live: "https://classiqstore.pxxl.click",
    impact: "live, with the store, the assistant and the whatsapp handover working together.",
    future: ["inventory alerts", "real policy pages for shipping, returns and sizing", "the brand's own social links"],
    img: "/shot-classiq.webp",
    imgClass: "object-cover object-top",
  },
  {
    slug: "nxlstchz",
    status: "not public yet",
    title: "nxlstchz",
    desc: "a crochet streetwear brand, with a home outside social media.",
    tagline: "digital brand platform for crocheted fashion",
    tags: ["brand", "fashion", "frontend"],
    problem:
      "small fashion brands often lack a strong digital presence and rely heavily on social media, limiting how they present products and build identity.",
    overview:
      "nxlstchz is a brand-focused website that establishes a strong identity for a crocheted-wear brand. it is both a visual brand statement and a platform to showcase products.",
    features: [
      "brand identity showcase",
      "product display system",
      "minimal fashion layout",
      "visual storytelling",
      "mobile-first experience",
    ],
    howItWorks:
      "users land on the site, experience the brand visually, browse available pieces, and explore the style and identity of the brand.",
    stack: ["next.js", "tailwind css", "supabase", "react"],
    impact: "creates a strong digital identity for the brand and provides a foundation for future commerce integration.",
    challenges: [
      "building a distinct visual identity",
      "balancing minimal design with product clarity",
      "ensuring the brand feels premium and cohesive",
    ],
    future: ["full e-commerce functionality", "product ordering system", "inventory and catalog management"],
    img: "/shot-nxlstchz.webp",
    imgClass: "object-cover",
  },
];

export const PROJECTS_BY_SLUG: Record<string, Project> = Object.fromEntries(
  PROJECTS.map((p) => [p.slug, p])
);

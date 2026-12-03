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
    desc: "siwes platform for nigerian students.",
    tagline: "ai-assisted siwes platform for nigerian students",
    tags: ["ai", "saas", "education"],
    problem:
      "students in nigeria often manage siwes logbooks, reports, and internship tracking manually. the process is repetitive, difficult to validate, and spread across disconnected tools.",
    overview:
      "lynktern digitizes the siwes workflow with structured logs, ai assistance, placement matching, and reporting in one system.",
    features: [
      "ai siwes logbook generator that converts raw student activity into formal siwes entries",
      "generates professional academic logbook paragraphs and standardizes internship reporting format",
      "ocr + llm pipeline that converts handwritten/scanned logbooks into structured digital records",
      "internship matching engine connecting students with relevant companies",
      "role-based dashboards for students, companies, supervisors, and admins",
      "supervisor review and approval workflow",
      "automated report generation with docx export",
      "cac-verified company onboarding and registration",
    ],
    howItWorks:
      "students record raw activity notes about their week, or scan handwritten logs through an ocr + llm pipeline that extracts and normalizes the text. a dedicated ai siwes logbook generator service (python, fastapi, mistral ai) runs that raw input through a prompt engineering pipeline to produce formal, context-aware academic logbook paragraphs, ready to export in report-friendly format. progress is stored centrally, and full reports are generated as docx exports from the recorded work. supervisors and companies review activity through role-based dashboards.",
    stack: ["react", "typescript", "next.js", "tailwind css", "supabase", "postgresql", "python", "fastapi", "mistral ai", "groq api", "gemini api", "openai api"],
    live: "https://lynktern.pro",
    impact: "live platform actively supporting student workflows, replacing manual siwes logbook writing with ai-assisted generation and reducing time spent on academic reporting.",
    challenges: [
      "keeping ai-generated entries structured and useful",
      "normalizing ocr output into consistent, report-ready formatting",
      "designing secure rbac across four distinct roles (student, company, supervisor, admin)",
      "keeping log and report data consistent",
    ],
    future: [
      "stronger internship recommendations",
      "student performance analytics",
      "richer supervisor feedback workflows",
    ],
    img: "/shot-lynktern.png",
    video: "/motion/lynktern-whole-degree.mp4",
    videoLoop: "/motion/reel-loop.mp4",
    featured: true,
  },
  {
    slug: "ada-atelier",
    title: "ada atelier",
    client: "ada atelier",
    desc: "store back office for a fashion & bag brand.",
    tagline: "the back office behind the ada atelier store: orders, stock, customers, marketing and point of sale",
    tags: ["client-work", "e-commerce", "dashboard"],
    problem:
      "a growing fashion and bag brand was running orders, stock, discounts and in-person sales across chats, spreadsheets and memory. nobody had one view of what sold, what shipped or what was running low.",
    overview:
      "i was brought on to build the admin for the ada atelier store: one back office where staff manage orders, products, customers, campaigns, discounts, the online storefront and in-store sales, with sign-in and staff roles on supabase.",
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
    img: "/shot-adaatelier.png",
    imgClass: "object-cover object-top",
  },
  {
    slug: "ai-siwes-logbook-generator",
    title: "ai siwes logbook generator",
    desc: "ai system for generating formal siwes logbook entries.",
    tagline: "converts raw student activity into formal academic logbook entries",
    tags: ["ai", "python", "llm"],
    problem:
      "writing formal, consistent siwes logbook entries from raw daily or weekly activity is repetitive and time-consuming, and manually written entries vary wildly in structure and tone.",
    overview:
      "a dedicated ai microservice (a lynktern module) that takes raw student activity notes and generates structured, professional siwes logbook entries through a prompt engineering pipeline.",
    features: [
      "converts raw student activity into formal siwes entries",
      "generates professional academic logbook paragraphs",
      "standardizes internship reporting format",
    ],
    howItWorks:
      "raw activity notes are sent to a fastapi service, which runs them through a prompt engineering pipeline against an llm (mistral ai) to produce formal, context-aware, week-by-week logbook entries in a standardized, report-ready format.",
    stack: ["python", "fastapi", "mistral ai", "prompt engineering"],
    impact:
      "designed an ai system that transforms raw internship activities into formal academic logbook entries used for siwes documentation.",
    future: [
      "richer tone/style controls per university's reporting format",
      "batch generation for full-term logbooks",
      "direct integration with lynktern's docx export pipeline",
    ],
    img: "/shot-logbookai.png",
    imgClass: "object-contain bg-white p-3",
    imgFilterClass: "brightness-100",
  },
  {
    slug: "aesthura",
    title: "aesthura",
    desc: "interior design portfolio and booking platform.",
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
    img: "/shot-aesthura.png",
    imgClass: "object-cover object-left-top",
  },
  {
    slug: "shipixa",
    title: "shipixa",
    desc: "shipping & logistics platform.",
    tagline: "shipping and logistics operations in one workspace",
    tags: ["logistics", "saas", "operations"],
    problem:
      "small businesses lose time switching between carriers, shipment updates, labels, and customer messages. fragmented tools make delivery operations difficult to track.",
    overview:
      "shipixa brings shipment management, carrier integrations, labels, and delivery updates into one operational view.",
    features: [
      "multi-carrier integration",
      "real-time shipment tracking",
      "automated label generation",
      "delivery analytics dashboard",
      "customer notifications",
    ],
    howItWorks:
      "businesses manage shipments from a central workspace. carrier events update shipment status, while delivery data feeds notifications and operational reporting.",
    stack: ["node.js", "express", "react", "postgres sql", "Paystack api"],
    live: "https://shipixa.vercel.app",
    impact: "a single workflow for managing repetitive small-business shipping operations.",
    challenges: [
      "normalising carrier status updates",
      "keeping shipment data timely",
      "making operational data readable at a glance",
    ],
    future: ["more carrier connections", "exception-handling alerts", "deeper delivery cost analytics"],
    img: "/shot-shipixa.jpg",
    imgClass: "object-cover",
  },
  {
    slug: "classiq-store",
    title: "classiq store",
    desc: "e-commerce store experience.",
    tagline: "a considered e-commerce experience for timeless fashion",
    tags: ["e-commerce", "retail", "web"],
    problem:
      "fashion shoppers need a clear way to discover products, complete purchases, and manage orders without a cluttered storefront.",
    overview:
      "classiq combines a focused fashion storefront with product discovery, checkout, and operational tools for managing orders and inventory.",
    features: [
      "filterable product catalogue",
      "cart and checkout",
      "stripe payment integration",
      "order management",
      "customer accounts and wishlists",
    ],
    howItWorks:
      "products are organised into a browsable catalogue. shoppers filter, save, and purchase items, while order and inventory workflows support the store behind the scenes.",
    stack: ["next.js", "typescript", "prisma", "Paystack", "vercel"],
    live: "https://classiqstore.pxxl.click",
    impact: "a complete foundation for a fashion store that keeps the shopping journey simple.",
    future: ["inventory alerts", "personalised discovery", "post-purchase communication"],
    img: "/shot-classiq.png",
    imgClass: "object-cover object-top",
  },
  {
    slug: "nxlstchz",
    title: "nxlstchz",
    desc: "crocheted streetwear brand platform.",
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
    img: "/shot-nxlstchz.png",
    imgClass: "object-cover",
  },
];

export const PROJECTS_BY_SLUG: Record<string, Project> = Object.fromEntries(
  PROJECTS.map((p) => [p.slug, p])
);

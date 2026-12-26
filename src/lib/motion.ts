export type MotionPiece = {
  slug: string;
  title: string;
  client: string;
  year: string;
  duration: string;
  format: string;
  desc: string;
  role: string[];
  tools: string[];
  video: string;
  /** Short, small, silent clip that plays by itself on the card. */
  loop: string;
  poster: string;
  featured?: boolean;
};

export const MOTION: MotionPiece[] = [
  {
    slug: "whole-degree",
    title: "your whole degree, finally figured out",
    client: "lynktern",
    year: "2026",
    duration: "0:50",
    format: "16:9 · 1080p",
    desc:
      "launch film for lynktern's study side: the ai tutor, practice questions pulled from a student's own logbook weeks, and the course workspace, cut to kinetic type on the beat.",
    role: ["creative direction", "motion design", "kinetic typography", "product ui animation", "sound design"],
    tools: ["remotion", "react", "three.js", "ffmpeg"],
    video: "/motion/lynktern-whole-degree.mp4",
    loop: "/motion/reel-loop.mp4",
    poster: "/motion/lynktern-whole-degree.jpg",
    featured: true,
  },
  {
    slug: "cha-chow",
    title: "great food, right to your door",
    client: "cha chow",
    year: "2026",
    duration: "0:54",
    format: "16:9 · 1080p",
    desc:
      "promo for cha chow, a campus food delivery startup starting at rsu. it follows a hungry student from \"wanna eat?\" through the real app: browsing, customising an order, choosing pickup or delivery, live tracking to the door, then the pitch to students who want to earn by delivering.",
    role: ["creative direction", "motion design", "kinetic typography", "product ui animation", "footage edit & grade", "voiceover edit"],
    tools: ["remotion", "react", "ffmpeg"],
    video: "/motion/cha-chow-promo.mp4",
    loop: "/motion/cha-chow-loop.mp4",
    poster: "/motion/cha-chow-promo.jpg",
  },
  {
    slug: "aesthura",
    title: "quiet spaces. considered craft.",
    client: "aesthura",
    year: "2026",
    duration: "0:53",
    format: "16:9 · 1080p",
    desc:
      "brand film for aesthura, an interior design studio. it opens on an empty room, shows booking a consultation on the real site in a phone, then walks through planning, choosing materials and the finished space, with captions that highlight one word at a time.",
    role: ["creative direction", "motion design", "kinetic typography", "product ui animation", "footage edit & grade", "voiceover edit"],
    tools: ["remotion", "react", "ffmpeg"],
    video: "/motion/aesthura-promo.mp4",
    loop: "/motion/aesthura-loop.mp4",
    poster: "/motion/aesthura-promo.jpg",
  },
];

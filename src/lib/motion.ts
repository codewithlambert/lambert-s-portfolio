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
    poster: "/motion/lynktern-whole-degree.jpg",
    featured: true,
  },
  {
    slug: "future-of-university",
    title: "the future of university",
    client: "lynktern",
    year: "2026",
    duration: "0:45",
    format: "16:9 · preview cut",
    desc:
      "brand film set in \"the hall\", an original 3d world of emerald-lit arches on a black mirror floor. learn, discover, build, turn knowledge into experience, ending on the animated lynktern mark.",
    role: ["world building", "3d", "camera choreography", "logo animation", "sound design"],
    tools: ["blender", "three.js", "remotion", "ffmpeg"],
    video: "/motion/lynktern-future-of-university.mp4",
    poster: "/motion/lynktern-future-of-university.jpg",
  },
];

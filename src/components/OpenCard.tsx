import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";

const now = () => new Date().toLocaleTimeString("en-GB", { timeZone: "Africa/Lagos", hour: "2-digit", minute: "2-digit" });

/** Slanted tag that says Lambert is taking work. To stop showing it, remove <OpenCard /> from the about page and .site-cta-dot from Navigation. */
export function OpenCard({ className = "" }: { className?: string }) {
  const [time, setTime] = useState("");
  useEffect(() => {
    setTime(now());
    const id = setInterval(() => setTime(now()), 10_000);
    return () => clearInterval(id);
  }, []);
  return (
    <Link to="/contact" className={`open-card ${className}`}>
      <span className="flex items-center gap-2.5 font-semibold"><span aria-hidden="true" className="open-dot" />active for business</span>
      <span className="mt-3 block text-[2rem] font-bold leading-[0.88] tracking-[-0.06em] xl:mt-5 xl:text-[3.1rem]">open for work.</span>
      <span className="mt-3 hidden text-[1.05rem] leading-snug xl:block">a full job or one build, in nigeria or outside it.{time && ` it's ${time} in port harcourt.`}</span>
      <span className="mt-3 block font-bold xl:mt-4 underline decoration-2 underline-offset-4">hire me</span>
    </Link>
  );
}

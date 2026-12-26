import { Link, useRouterState } from "@tanstack/react-router";
import { SpiderMark } from "./SpiderMark";
import { Menu, Home, LayoutGrid, User, Mail, Clapperboard, Wrench } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const NAV_LINKS = [
  { label: "home", to: "/" },
  { label: "work", to: "/work" },
  { label: "motion", to: "/motion" },
  { label: "services", to: "/services" },
  { label: "about", to: "/about" },
  { label: "resume", to: "/resume" },
  { label: "contact", to: "/contact" },
];

export function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const bar = useRef<HTMLElement>(null);

  // Past the first few pixels the bar draws in to a pill, and the logo's spider climbs down its thread as you read.
  useEffect(() => {
    const check = () => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(window.scrollY > 40);
      bar.current?.style.setProperty("--read", String(room > 0 ? Math.min(1, window.scrollY / room) : 0));
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const isActive = (path: string) => {
    if (path === "/") return currentPath === "/";
    return currentPath.startsWith(path);
  };

  return (
    <>
      {/* Desktop: an open bar at the top of the page, a floating pill once you scroll */}
      <header ref={bar} className={`site-header site-bar hidden lg:block ${scrolled ? "is-scrolled" : ""}`}>
        <nav aria-label="main" className="site-pill">
          <Link to="/" aria-label="lambert home" className="flex items-center gap-3 text-xl font-bold tracking-[-0.04em]">
            <span aria-hidden="true" className="site-spider">
              <span className="site-spider-drop"><SpiderMark className="h-9 w-auto max-w-none" /></span>
            </span>
            lambert.
          </Link>
          <div className="flex items-center gap-1">
            {NAV_LINKS.filter((item) => item.to !== "/" && item.to !== "/contact").map((item) => (
              <Link key={item.to} to={item.to} className="site-link">
                {item.label}
              </Link>
            ))}
          </div>
          <Link to="/contact" className="site-cta"><span aria-hidden="true" className="open-dot site-cta-dot" />hire me</Link>
        </nav>
      </header>

      {/* Mobile Header */}
      <header className="site-header absolute inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-5 sm:px-8 lg:hidden">
        <Link to="/" aria-label="lambert home" className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
          <SpiderMark className="h-8 w-8 object-contain" />
          lambert.
        </Link>

        <div className="col-start-3 flex items-center justify-end gap-5">
          <button
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="p-1 text-foreground"
          >
            <Menu className="h-7 w-7" strokeWidth={1.75} />
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center"
          onClick={() => setMenuOpen(false)}
        >
          <button
            onClick={() => setMenuOpen(false)}
            className="absolute top-8 right-8 text-sm text-muted-foreground"
          >
            close
          </button>

          <div className="flex flex-col items-center gap-10 text-3xl">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className="text-foreground/80 hover:text-foreground transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Mobile Bottom Nav - iOS Style with Animated Bubble */}
      <nav className="fixed bottom-6 left-1/2 z-50 w-[calc(100%-32px)] max-w-md -translate-x-1/2 rounded-[28px] border border-white/10 bg-black/80 p-2 shadow-[0_20px_60px_rgba(0,0,0,0.5)] backdrop-blur-3xl lg:hidden">
        <div className="relative flex items-center justify-between">
          {[
            { label: "home", icon: Home, to: "/" },
            { label: "work", icon: LayoutGrid, to: "/work" },
            { label: "motion", icon: Clapperboard, to: "/motion" },
            { label: "services", icon: Wrench, to: "/services" },
            { label: "about", icon: User, to: "/about" },
            { label: "contact", icon: Mail, to: "/contact" },
          ].map(({ label, icon: Icon, to }) => {
            const active = isActive(to);
            return (
              <Link
                key={label}
                to={to}
                className="relative flex flex-1 items-center justify-center"
              >
                {active && (
                  <motion.div
                    layoutId="spider-active-bubble"
                    transition={{
                      type: "spring",
                      stiffness: 500,
                      damping: 30,
                      mass: 0.7,
                    }}
                    className="absolute inset-0 overflow-hidden rounded-[20px] bg-white/95 shadow-[0_0_20px_rgba(255,255,255,0.3),0_8px_32px_rgba(255,255,255,0.1)] backdrop-blur-md"
                  >
                    {/* Spider web SVG overlay - subtle */}
                    <img
                      src="/button.svg"
                      alt=""
                      className="pointer-events-none absolute -right-2 -top-2 h-12 w-12 opacity-20"
                    />
                  </motion.div>
                )}
                <motion.div
                  animate={{
                    y: active ? -1 : 0,
                    scale: active ? 1 : 0.95,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 500,
                    damping: 25,
                  }}
                  className={`relative z-10 flex h-12 items-center justify-center gap-1.5 text-xs font-medium ${
                    active ? "px-3 text-black" : "px-2 text-white/45"
                  }`}
                >
                  <Icon size={19} strokeWidth={active ? 2.5 : 1.8} />
                  {active && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden whitespace-nowrap"
                    >
                      {label}
                    </motion.span>
                  )}
                </motion.div>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}

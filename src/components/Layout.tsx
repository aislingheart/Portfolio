import React, { useRef, useEffect, useState, lazy, Suspense } from "react";
import { m, LazyMotion, domAnimation, AnimatePresence, MotionConfig } from "motion/react";
import { normalizeRoutePath } from "../lib/routeMeta";
import { Link, useLocation } from "react-router-dom";
import { Cpu, Server, Zap, Home as HomeIcon, Flower2, Heart, FolderGit2, FileText } from "lucide-react";
import { usePrefersReducedMotion } from "../lib/usePrefersReducedMotion";

// Lazy-load the terminal easter egg so it never inflates the initial bundle.
const TerminalMode = lazy(() => import("./TerminalMode"));

/** Lean particle budget + 30fps cap keeps CPU/GPU near idle on all devices. */
const PARTICLE_COUNT_DESKTOP = 42;
const PARTICLE_COUNT_MOBILE = 20;
const FRAME_INTERVAL_MS = 1000 / 30;

/** Pre-render a single glowing dot sprite once instead of creating 100 radial gradients per frame. */
function createParticleSprite(): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = 16;
  sprite.height = 16;
  const sctx = sprite.getContext("2d");
  if (sctx) {
    const grad = sctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    grad.addColorStop(0, "rgba(192, 57, 43, 1)");
    grad.addColorStop(0.5, "rgba(231, 76, 60, 0.45)");
    grad.addColorStop(1, "rgba(231, 76, 60, 0)");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 16, 16);
  }
  return sprite;
}

function FloatingSparkles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const sprite = createParticleSprite();
    let particles: { x: number; y: number; vx: number; vy: number; size: number; opacity: number }[] = [];
    let animationFrameId = 0;
    let resizeTimeout = 0;
    let inactivityTimeout = 0;
    let lastFrameTime = 0;
    const mouse = { x: -1000, y: -1000 };
    let isMouseActive = false;

    const MOUSE_RADIUS = 170;
    const MOUSE_RADIUS_SQ = MOUSE_RADIUS * MOUSE_RADIUS;
    const LINE_MAX_DIST = 115;
    const LINE_MAX_DIST_SQ = LINE_MAX_DIST * LINE_MAX_DIST;

    const particleBudget = () =>
      window.innerWidth < 768 || window.innerHeight < 600
        ? PARTICLE_COUNT_MOBILE
        : PARTICLE_COUNT_DESKTOP;

    const initCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      particles = Array.from({ length: particleBudget() }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() - 0.5) * 0.7,
        size: Math.random() * 4 + 3,
        opacity: Math.random() * 0.45 + 0.15,
      }));
    };

    const handleResize = () => {
      window.clearTimeout(resizeTimeout);
      resizeTimeout = window.setTimeout(initCanvas, 150);
    };

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      isMouseActive = true;
      if ("touches" in e) {
        if (e.touches.length === 0) return;
        mouse.x = e.touches[0].clientX;
        mouse.y = e.touches[0].clientY;
      } else {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      }

      window.clearTimeout(inactivityTimeout);
      inactivityTimeout = window.setTimeout(() => {
        isMouseActive = false;
      }, 2000);
    };

    const handlePointerLeave = () => {
      isMouseActive = false;
    };

    const animate = (now: number) => {
      animationFrameId = requestAnimationFrame(animate);
      if (now - lastFrameTime < FRAME_INTERVAL_MS) return;
      lastFrameTime = now;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      let activeX = mouse.x;
      let activeY = mouse.y;

      if (!isMouseActive) {
        const time = now * 0.0005;
        activeX = w * 0.5 + Math.sin(time) * (w * 0.3) * Math.cos(time * 0.7);
        activeY = h * 0.5 + Math.cos(time * 1.1) * (h * 0.4) * Math.sin(time * 0.8);
      }

      // Draw particles using cached offscreen sprite (zero gradient allocations).
      const nearParticles: { x: number; y: number; factor: number }[] = [];
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -20) p.x = w + 20;
        else if (p.x > w + 20) p.x = -20;

        if (p.y < -20) p.y = h + 20;
        else if (p.y > h + 20) p.y = -20;

        ctx.globalAlpha = p.opacity;
        const half = p.size * 0.5;
        ctx.drawImage(sprite, p.x - half, p.y - half, p.size, p.size);

        const mdx = p.x - activeX;
        const mdy = p.y - activeY;
        const mDistSq = mdx * mdx + mdy * mdy;
        if (mDistSq < MOUSE_RADIUS_SQ) {
          nearParticles.push({
            x: p.x,
            y: p.y,
            factor: 1 - Math.sqrt(mDistSq) / MOUSE_RADIUS,
          });
        }
      }

      // Only compute links among particles already inside the cursor radius.
      if (nearParticles.length > 1) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = "#e74c3c";
        for (let i = 0; i < nearParticles.length; i++) {
          const p1 = nearParticles[i];
          for (let j = i + 1; j < nearParticles.length; j++) {
            const p2 = nearParticles[j];
            const dx = p1.x - p2.x;
            const dy = p1.y - p2.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < LINE_MAX_DIST_SQ) {
              const nodeOpacity = 1 - Math.sqrt(distSq) / LINE_MAX_DIST;
              ctx.globalAlpha = Math.min(p1.factor, nodeOpacity) * 0.45;
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
          }
        }
      }

      ctx.globalAlpha = 1;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(animationFrameId);
      } else {
        cancelAnimationFrame(animationFrameId);
        lastFrameTime = 0;
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("mousemove", handlePointerMove, { passive: true });
    window.addEventListener("touchmove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    document.addEventListener("touchend", handlePointerLeave);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    initCanvas();
    animationFrameId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handlePointerMove);
      window.removeEventListener("touchmove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      document.removeEventListener("touchend", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.clearTimeout(resizeTimeout);
      window.clearTimeout(inactivityTimeout);
      cancelAnimationFrame(animationFrameId);
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 -z-5 pointer-events-none no-print"
    />
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const glowRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const normalizedPath = normalizeRoutePath(location.pathname);
  const [showTerminal, setShowTerminal] = useState(false);
  const [showMilo, setShowMilo] = useState(false);
  const [miloImg, setMiloImg] = useState<string | null>(null);
  const [xrayMode, setXrayMode] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!showMilo || miloImg) return;
    let cancelled = false;
    import("../assets/milo.webp")
      .then((mod) => {
        if (!cancelled) setMiloImg(mod.default);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [showMilo, miloImg]);

  useEffect(() => {
    if (!showMilo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowMilo(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showMilo]);

  // Desktop-only rAF-throttled cursor glow (never runs on touch devices or reduced motion).
  useEffect(() => {
    if (prefersReducedMotion) return;
    if (typeof window.matchMedia === "function" && !window.matchMedia("(pointer: fine)").matches) {
      return;
    }

    let rafId = 0;
    let nextX = -500;
    let nextY = -500;

    const flush = () => {
      rafId = 0;
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${nextX - 210}px, ${nextY - 210}px, 0)`;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      nextX = e.clientX;
      nextY = e.clientY;
      if (!rafId) {
        rafId = requestAnimationFrame(flush);
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion]);

  const navItems = [
    { path: "/", name: "home", icon: HomeIcon },
    { path: "/about", name: "about", icon: Flower2 },
    { path: "/hardware", name: "hardware", icon: Cpu },
    { path: "/support-admin", name: "support", icon: Server },
    { path: "/automation", name: "automation", icon: Zap },
    { path: "/projects", name: "projects", icon: FolderGit2 },
    { path: "/cv", name: "cv", icon: FileText },
  ];

  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen flex flex-col relative">
          {/* Interactive cursor glow (desktop fine pointers only) */}
          <div
            ref={glowRef}
            aria-hidden="true"
            className="cursor-glow no-print hidden md:block"
            style={{ transform: "translate3d(-500px, -500px, 0)" }}
          />

          {/* Optimized 30fps sprite particle canvas */}
          <FloatingSparkles />

          {/* Static zero-blur radial-gradient ambient background */}
          <div className="atmosphere no-print" aria-hidden="true" />

          {/* Responsive glass pill navigation: bottom thumb bar on mobile, fixed top header on desktop */}
          <header className="no-print fixed bottom-[max(1rem,env(safe-area-inset-bottom))] md:bottom-auto md:top-5 left-0 right-0 z-50 flex justify-center px-3 pointer-events-none">
            <m.nav
              aria-label="Primary navigation"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="glass-nav px-1.5 md:px-2 py-1.5 md:py-2 flex items-center gap-0.5 md:gap-1.5 pointer-events-auto shadow-2xl shadow-black/50 border-white/10 max-w-full"
            >
              {navItems.map((item) => {
                const isActive = normalizedPath === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    aria-label={item.name}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative flex items-center gap-2 px-2.5 sm:px-3 md:px-3.5 py-2 md:py-2.5 rounded-full text-sm font-medium transition-colors duration-200 overflow-hidden ${
                      isActive
                        ? "text-zinc-100 shadow-sm"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-white/5"
                    }`}
                  >
                    {isActive && (
                      <m.div
                        layoutId="nav-pill"
                        className="absolute inset-0 bg-white/10 rounded-full -z-10"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      />
                    )}
                    <item.icon size={16} className={isActive ? "text-zinc-100" : "text-zinc-500"} />
                    <span className="hidden md:inline relative z-10">{item.name}</span>
                  </Link>
                );
              })}
            </m.nav>
          </header>

          <main className="flex-grow max-w-5xl mx-auto w-full px-6 pt-8 sm:pt-10 md:pt-28 pb-12 md:pb-20 print:p-0 print:max-w-none">
            <m.div
              key={normalizedPath}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {children}
            </m.div>
          </main>

          <footer className="no-print pt-10 pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:py-10 px-6 border-t border-white/5 mt-auto relative z-10 bg-[#0a0a0c]/95">
            <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
              <p className="text-zinc-500 text-sm flex items-center gap-1.5">
                © {new Date().getFullYear()} aisling. built with
                <Heart size={14} className="text-[#c0392b] fill-[#c0392b]" />
                and way too many energy drinks.
              </p>
              <div className="flex gap-6 text-zinc-500 text-sm">
                <button
                  type="button"
                  onClick={() => setShowTerminal(true)}
                  className="hover:text-zinc-200 transition-colors cursor-pointer reveal-line"
                >
                  terminal-first
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = !xrayMode;
                    setXrayMode(next);
                    document.body.classList.toggle("xray-mode", next);
                  }}
                  aria-pressed={xrayMode}
                  className="hover:text-zinc-200 transition-colors cursor-pointer reveal-line"
                >
                  hardware-focused ✨
                </button>
                <button
                  type="button"
                  onClick={() => setShowMilo(true)}
                  className="hover:text-accent transition-colors cursor-pointer reveal-line"
                >
                  cat-approved 🐱
                </button>
              </div>
            </div>
          </footer>

          {/* Milo Modal Egg */}
          <AnimatePresence>
            {showMilo && (
              <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowMilo(false)}
                className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
              >
                <m.div
                  role="dialog"
                  aria-modal="true"
                  aria-label="Milo the cat approves of this portfolio"
                  initial={{ y: 40, rotate: -4, opacity: 0 }}
                  animate={{ y: 0, rotate: 2, opacity: 1 }}
                  exit={{ scale: 0.92, opacity: 0 }}
                  className="bg-[#f0f0f0] p-4 pb-16 rounded-sm shadow-2xl relative max-w-sm w-full"
                >
                  {miloImg ? (
                    <img
                      src={miloImg}
                      alt="Milo, the cat who supervises quality assurance on this site"
                      className="w-full aspect-square object-cover shadow-inner bg-zinc-800 rounded-sm"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="w-full aspect-square bg-zinc-800 rounded-sm animate-pulse"
                    />
                  )}
                  <p className="absolute bottom-5 left-0 w-full text-center text-zinc-800 font-serif italic text-lg opacity-80 decoration-inherit flex items-center justify-center gap-2">
                    I approve of this portfolio~milo 🐾
                  </p>
                </m.div>
              </m.div>
            )}
          </AnimatePresence>

          {/* Lazy-loaded Terminal Mode Egg */}
          {showTerminal && (
            <Suspense fallback={null}>
              <TerminalMode onClose={() => setShowTerminal(false)} />
            </Suspense>
          )}
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}

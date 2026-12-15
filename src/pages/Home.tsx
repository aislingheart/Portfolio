import { useState, useRef, useEffect } from "react";
import { m } from "motion/react";
import {
  ArrowRight, Cpu, Server, Zap, Mail, FileText,
  Github, Linkedin, ExternalLink, FolderGit2, Check, Copy,
} from "lucide-react";
import { Link } from "react-router-dom";
import pfp from "../assets/pfp.webp";
import { projects } from "../lib/data";

const CONTACT_EMAIL = "aislingcreed42@gmail.com";

const navCards = [
  {
    to: "/hardware",
    icon: Cpu,
    title: "hardware diagnostics 🔧",
    desc: "mobile board-level repair, kernel panic log analysis, and micro-soldering.",
    hoverRotate: -12,
  },
  {
    to: "/support-admin",
    icon: Server,
    title: "support & admin 🛡️",
    desc: "CachyOS Docker/nginx homelab, Gluetun VPN isolation, and <5-minute live incident triage.",
    hoverRotate: 12,
  },
  {
    to: "/automation",
    icon: Zap,
    title: "workflow automation ⚙️",
    desc: "Komorebi extension runtime, verified dashboard-as-code, and CachyOS ops scripting.",
    hoverRotate: 0,
  },
];

export default function Home() {
  const featuredProjects = projects.filter((p) => p.featured);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = CONTACT_EMAIL;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
    } catch {
      // Fallback gracefully even if clipboard permissions are blocked
    }
    setCopiedEmail(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedEmail(false);
    }, 2200);
  };

  return (
    <div className="space-y-10">
      {/* Main Hero Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        {/* Intro Card */}
        <m.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-8 glass-card glass-card-maroon p-7 md:p-9 flex flex-col justify-between relative overflow-hidden group"
        >
          {/* Ambient radial gradient (zero GPU blur filter pass) */}
          <div
            className="absolute -right-24 -top-24 w-72 h-72 rounded-full pointer-events-none transition-opacity duration-500 opacity-60 group-hover:opacity-100"
            style={{ background: "radial-gradient(circle, rgba(192,57,43,0.16) 0%, transparent 70%)" }}
          />

          <div className="space-y-5 relative z-10">
            <m.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1, duration: 0.3 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-medium text-zinc-400"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)] animate-pulse" />
              <span>open to IT support, sysadmin &amp; junior dev roles · Limerick, IE</span>
            </m.div>

            <h1 className="text-4xl md:text-5xl lg:text-[3.4rem] font-semibold tracking-tight leading-[1.08] text-gradient">
              hey, i'm aisling.
              <span className="block text-base sm:text-lg md:text-xl font-normal text-zinc-300 tracking-normal mt-3 leading-snug">
                IT Support · Linux &amp; Docker Sysadmin · Android Developer
              </span>
            </h1>

            <p className="text-zinc-400 text-sm sm:text-base md:text-[1.05rem] max-w-xl leading-relaxed">
              i diagnose faulty hardware down to the kernel panic log, self-host 10+ containerized Linux services behind nginx and VPN isolation, and ship open-source Android tools like{" "}
              <Link to="/komorebi" className="text-zinc-200 underline decoration-accent/50 underline-offset-4 hover:text-white hover:decoration-accent transition-colors">
                Komorebi
              </Link>{" "}
              and{" "}
              <Link to="/projects" className="text-zinc-200 underline decoration-accent/50 underline-offset-4 hover:text-white hover:decoration-accent transition-colors">
                MyHRT
              </Link>.
            </p>
          </div>

          <div className="flex flex-wrap lg:flex-nowrap items-center gap-2.5 pt-7 relative z-10">
            <Link
              to="/projects"
              className="magnetic-btn px-4 py-2.5 bg-white text-zinc-950 rounded-full font-medium text-xs sm:text-sm inline-flex items-center gap-2 hover:bg-zinc-200 group/btn whitespace-nowrap shrink-0"
            >
              <FolderGit2 size={15} />
              <span>view projects</span>
              <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
            </Link>

            <Link
              to="/cv"
              className="magnetic-btn px-4 py-2.5 bg-accent/15 hover:bg-accent/25 text-zinc-100 rounded-full font-medium text-xs sm:text-sm border border-accent/30 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <FileText size={15} className="text-accent-soft" />
              <span>cv / resume</span>
            </Link>

            <div className="inline-flex items-center rounded-full bg-white/[0.04] border border-white/[0.08] overflow-hidden shrink-0">
              <button
                type="button"
                onClick={handleCopyEmail}
                title={`Copy ${CONTACT_EMAIL}`}
                aria-label={copiedEmail ? `Copied ${CONTACT_EMAIL} to clipboard` : `Copy ${CONTACT_EMAIL} to clipboard`}
                className={`px-3.5 py-2.5 font-medium text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  copiedEmail
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "text-zinc-200 hover:bg-white/[0.08]"
                }`}
              >
                {copiedEmail ? (
                  <Check size={14} className="text-emerald-400" />
                ) : (
                  <Copy size={14} className="text-zinc-400" />
                )}
                <span aria-live="polite">{copiedEmail ? "copied!" : "contact"}</span>
              </button>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                title={`Open email app (${CONTACT_EMAIL})`}
                aria-label={`Open email app to message ${CONTACT_EMAIL}`}
                className="px-3 py-2.5 border-l border-white/[0.08] text-zinc-400 hover:text-white hover:bg-white/[0.08] transition-colors inline-flex items-center justify-center"
              >
                <Mail size={14} />
              </a>
            </div>

            <div className="flex items-center gap-2 sm:ml-auto shrink-0">
              <a
                href="https://github.com/aislingheart"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                title="GitHub"
                className="p-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-400 hover:text-white transition-colors"
              >
                <Github size={16} />
              </a>
              <a
                href="https://www.linkedin.com/in/aislingheart/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                title="LinkedIn"
                className="p-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-400 hover:text-white transition-colors"
              >
                <Linkedin size={16} />
              </a>
            </div>
          </div>
        </m.div>

        {/* Avatar Card */}
        <m.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-4 glass-card glass-card-maroon p-6 flex flex-col items-center justify-center relative group"
        >
          <div className="relative w-full aspect-square max-w-[240px] rounded-[1.25rem] overflow-hidden border border-white/[0.08]">
            <img
              src={pfp}
              alt="Aisling Creed"
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0c]/70 via-transparent to-transparent" />
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
              style={{ background: "radial-gradient(circle at 50% 100%, rgba(192,57,43,0.18) 0%, transparent 60%)" }}
            />
          </div>
          <div className="mt-4 text-center">
            <p className="text-sm font-medium text-zinc-200">aisling creed</p>
            <p className="text-xs text-zinc-500 mt-0.5">hardware · linux · android</p>
          </div>
        </m.div>
      </div>

      {/* Featured Shipped Work */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4 px-1">
          <div>
            <h2 className="text-xl md:text-2xl font-semibold tracking-tight">featured work</h2>
            <p className="text-xs md:text-sm text-zinc-500 mt-0.5">
              real projects shipped in the open: code, infrastructure, and diagnostics.
            </p>
          </div>
          <Link
            to="/projects"
            className="text-xs font-medium text-zinc-400 hover:text-accent transition-colors inline-flex items-center gap-1 shrink-0"
          >
            <span>all projects</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredProjects.map((project, i) => (
            <m.article
              key={project.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.12 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4 }}
              className="glass-card glass-card-maroon p-6 flex flex-col justify-between gap-5 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-accent/10 border border-accent/20 text-accent-soft">
                    {project.category}
                  </span>
                  {project.status && (
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400 font-mono">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      {project.status}
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-semibold text-zinc-100 group-hover:text-white transition-colors">
                  {project.title}
                </h3>

                <p className="text-sm text-zinc-400 leading-relaxed">
                  {project.featuredSummary ?? project.summary}
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {project.tech.slice(0, 4).map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.07] text-[11px] font-mono text-zinc-400"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-4 pt-3 border-t border-white/[0.06] text-xs font-medium">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-accent transition-colors"
                    >
                      <Github size={13} />
                      <span>source</span>
                      <ExternalLink size={11} />
                    </a>
                  )}
                  <Link
                    to={project.caseStudyPath ?? "/projects"}
                    className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-100 transition-colors ml-auto"
                  >
                    <span>
                      {project.caseStudyPath === "/komorebi"
                        ? "demos & download"
                        : project.caseStudyPath
                        ? "architecture"
                        : "details"}
                    </span>
                    <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            </m.article>
          ))}
        </div>
      </section>

      {/* Core Domain Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {navCards.map((card, i) => (
          <Link key={card.to} to={card.to} className="group block">
            <m.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.28 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4 }}
              className="glass-card glass-card-maroon p-7 h-full flex flex-col justify-between"
            >
              <div className="space-y-3.5">
                <m.div
                  whileHover={{ rotate: card.hoverRotate, scale: 1.1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 15 }}
                  className="w-11 h-11 rounded-2xl bg-white/[0.04] flex items-center justify-center text-zinc-400 group-hover:bg-accent/15 group-hover:text-accent transition-all duration-300"
                >
                  <card.icon size={20} />
                </m.div>
                <h2 className="text-lg font-semibold group-hover:text-white transition-colors">
                  {card.title}
                </h2>
                <p className="text-sm text-zinc-400 leading-relaxed group-hover:text-zinc-300 transition-colors">
                  {card.desc}
                </p>
              </div>
              <div className="pt-5 flex items-center text-xs font-medium text-zinc-500 group-hover:text-accent transition-colors">
                <span>explore</span>
                <ArrowRight size={14} className="ml-1.5 group-hover:translate-x-1.5 transition-transform duration-300" />
              </div>
            </m.div>
          </Link>
        ))}
      </div>
    </div>
  );
}

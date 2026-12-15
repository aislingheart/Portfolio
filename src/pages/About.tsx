import { useState } from "react";
import { m, AnimatePresence } from "motion/react";
import { Link } from "react-router-dom";
import {
  Briefcase, GraduationCap, Heart, Wrench, Sparkles, Quote,
  ArrowUpRight, FileText, CheckCircle2,
} from "lucide-react";
import { usePrefersReducedMotion } from "../lib/usePrefersReducedMotion";
import pfp from "../assets/pfp.webp";
import { fadeInUp } from "../lib/theme";
import {
  socialLinks, quickFacts, coreSkills, technicalCapabilities, jobs, education,
} from "../lib/data";
import type { CapabilityTier, SocialLink } from "../lib/data";

const tierBadge: Record<CapabilityTier, string> = {
  daily: "bg-accent/15 text-accent-soft border-accent/25",
  production: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  "hands-on": "bg-white/[0.05] text-zinc-400 border-white/[0.1]",
};

function getSocialName(link: SocialLink): string {
  if (link.url.startsWith("mailto:")) return "Email";
  if (link.url.includes("linkedin.com")) return "LinkedIn";
  if (link.url.includes("github.com")) return "GitHub";
  if (link.url.includes("bsky.app")) return "Bluesky";
  if (link.url.includes("twitter.com")) return "Twitter";
  if (link.label === "@imageworm") return "Photography Instagram";
  if (link.url.includes("instagram.com")) return "Instagram";
  return link.label;
}

export default function About() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [activeLink, setActiveLink] = useState<SocialLink>(socialLinks[0]);

  const renderLabel = () => {
    const label = activeLink.label;
    if (label.includes("@") && !label.startsWith("@")) {
      const [prefix, suffix] = label.split("@");
      return (
        <>
          <span className="text-zinc-500">{prefix}@</span>
          <span className="text-accent">{suffix}</span>
        </>
      );
    }
    if (label.startsWith("@")) {
      return (
        <>
          <span className="text-zinc-500">@</span>
          <span className="text-accent">{label.slice(1)}</span>
        </>
      );
    }
    if (activeLink.url.includes("linkedin.com")) {
      return (
        <>
          <span className="text-zinc-500">linkedin.com/in/</span>
          <span className="text-accent">{label}</span>
        </>
      );
    }
    if (activeLink.url.includes("github.com")) {
      return (
        <>
          <span className="text-zinc-500">github.com/</span>
          <span className="text-accent">{label}</span>
        </>
      );
    }
    if (label.includes(".")) {
      return (
        <>
          <span className="text-zinc-500">bsky.app/</span>
          <span className="text-accent">{label}</span>
        </>
      );
    }
    return <span className="text-accent">{label}</span>;
  };

  return (
    <div className="space-y-16">
      {/* Top Profile Banner */}
      <m.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="glass-card glass-card-maroon p-8 md:p-10 relative overflow-hidden"
      >
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full pointer-events-none opacity-65 bg-[radial-gradient(circle,rgba(192,57,43,0.15)_0%,transparent_70%)]" />

        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 relative z-10">
          <div className="relative group shrink-0">
            <div className="w-28 h-28 md:w-32 md:h-32 rounded-[1.5rem] overflow-hidden border border-white/10 shadow-xl">
              <img
                src={pfp}
                alt="Aisling Creed"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div
              className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-[#0a0a0c] border border-white/10 flex items-center justify-center text-xs shadow-lg"
            >
              ✨
            </div>
          </div>

          <div className="space-y-4 text-center md:text-left flex-1">
            <div>
              <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-gradient">
                aisling creed
              </h1>
              <p className="text-zinc-500 text-sm mt-1">
                IT support · Linux sysadmin · hardware diagnostics · Android &amp; automation
              </p>
            </div>
            <p className="text-zinc-400 leading-relaxed max-w-2xl text-sm md:text-base">
              i work across the full practical stack, from reading iOS kernel panic logs and micro-soldering flex cables to running a containerized CachyOS/nginx/Gluetun homelab and shipping open-source Kotlin Android tools. whether it's a walk-in customer with a dead phone or a stubborn reverse-proxy routing bug, i care about tracing the real root cause and leaving things cleaner than i found them.
            </p>
            <div className="pt-1 flex flex-wrap justify-center md:justify-start gap-3">
              <Link
                to="/cv"
                className="magnetic-btn px-4 py-2 rounded-full bg-accent/15 hover:bg-accent/25 border border-accent/30 text-xs font-medium text-zinc-100 inline-flex items-center gap-2"
              >
                <FileText size={14} className="text-accent-soft" />
                <span>view printable cv</span>
              </Link>
              <Link
                to="/projects"
                className="magnetic-btn px-4 py-2 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-zinc-300 inline-flex items-center gap-1.5"
              >
                <span>shipped projects</span>
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </m.section>

      {/* Interactive Social Selector + Quick Facts */}
      <m.section {...fadeInUp} className="space-y-6">
        {/* Restored Interactive Social Selector */}
        <div className="glass-card glass-card-maroon p-6 sm:p-8 md:p-10 flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-[radial-gradient(circle,rgba(192,57,43,0.12)_0%,transparent_70%)] rounded-full pointer-events-none" />

          <div className="inline-flex items-center gap-2 text-xs font-mono text-zinc-400 mb-4 relative z-10">
            <Heart size={14} className="text-accent" />
            <span>connect</span>
          </div>

          <a
            href={activeLink.url}
            target={activeLink.url.startsWith("mailto:") ? undefined : "_blank"}
            rel={activeLink.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
            className="group flex flex-col items-center relative z-10 w-full max-w-full"
          >
            <p className="text-zinc-500 text-xs sm:text-sm mb-2.5 group-hover:text-zinc-300 transition-colors">
              tap here to visit &gt;
            </p>
            <div className="h-10 sm:h-11 mb-6 relative flex justify-center items-center w-full overflow-hidden">
              <AnimatePresence mode="popLayout">
                <m.h2
                  key={activeLink.url}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 14, filter: "blur(4px)" }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 1, y: 0, filter: "blur(0px)" }
                  }
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -14, filter: "blur(4px)" }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : { duration: 0.24, ease: "easeInOut" }
                  }
                  className="text-base sm:text-2xl md:text-3xl font-semibold absolute max-w-full truncate px-2"
                >
                  {renderLabel()}
                </m.h2>
              </AnimatePresence>
            </div>
          </a>

          <div
            role="group"
            aria-label="Social links selector"
            className="flex items-center rounded-full border border-white/10 bg-black/30 backdrop-blur-md overflow-hidden relative z-10 shadow-xl max-w-full"
          >
            {socialLinks.map((link, i) => {
              const isSelected = activeLink.url === link.url;
              return (
                <m.button
                  key={link.url}
                  type="button"
                  onClick={() => setActiveLink(link)}
                  onMouseEnter={() => setActiveLink(link)}
                  onFocus={() => setActiveLink(link)}
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                  aria-pressed={isSelected}
                  aria-label={`Select ${getSocialName(link)} (${link.label})`}
                  title={`${getSocialName(link)}: ${link.label}`}
                  className={`w-10 h-11 sm:w-14 sm:h-14 md:w-16 md:h-16 flex items-center justify-center transition-colors duration-200 cursor-pointer shrink-0 ${
                    isSelected
                      ? "bg-accent text-white"
                      : "text-zinc-400 hover:bg-white/10 hover:text-zinc-200"
                  } ${i !== socialLinks.length - 1 ? "border-r border-white/10" : ""}`}
                >
                  <link.icon className="w-[18px] h-[18px] sm:w-[22px] sm:h-[22px]" />
                </m.button>
              );
            })}
          </div>
        </div>

        {/* Quick Facts */}
        <div className="glass-card p-6 md:p-8 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
              <Sparkles size={18} className="text-accent" />
              quick facts
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-x-8 gap-y-2.5 text-sm">
              {quickFacts.map((fact) => (
                <div
                  key={fact.label}
                  className="flex justify-between items-baseline border-b border-white/[0.04] pb-2 gap-3"
                >
                  <span className="text-zinc-500 text-xs shrink-0">{fact.label}</span>
                  <span className="text-zinc-300 text-right text-xs font-medium">{fact.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-white/[0.05] flex items-center gap-3">
            <Quote size={16} className="text-accent/60 shrink-0" />
            <p className="text-xs italic text-zinc-400">
              "if it's broken, trace the root cause and fix it properly."
            </p>
          </div>
        </div>
      </m.section>

      {/* Proof-Backed Technical Capabilities */}
      <m.section {...fadeInUp} className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight flex items-center gap-2.5">
              <Wrench size={20} className="text-accent" />
              technical capabilities
            </h2>
            <p className="text-sm text-zinc-500 mt-1">
              grouped by how i actually use them, backed by shipped projects and bench work rather than arbitrary percentages.
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono">
            <span className={`px-2 py-0.5 rounded-full border ${tierBadge.daily}`}>daily</span>
            <span className={`px-2 py-0.5 rounded-full border ${tierBadge.production}`}>production</span>
            <span className={`px-2 py-0.5 rounded-full border ${tierBadge["hands-on"]}`}>hands-on</span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {technicalCapabilities.map((group) => (
            <div key={group.category} className="glass-card p-6 md:p-7 space-y-5">
              <h3 className="text-base font-semibold text-zinc-100 border-b border-white/[0.06] pb-3">
                {group.category}
              </h3>
              <div className="space-y-4">
                {group.items.map((item) => (
                  <div key={item.name} className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-zinc-200">{item.name}</span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-full border shrink-0 ${tierBadge[item.tier]}`}
                      >
                        {item.tier}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 leading-relaxed">{item.proof}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Core soft & workflow skills */}
        <div className="glass-card p-6 md:p-7">
          <h3 className="text-sm font-semibold text-zinc-300 mb-4">core strengths</h3>
          <div className="flex flex-wrap gap-2">
            {coreSkills.map((skill) => (
              <span key={skill} className="skill-tag">
                {skill}
              </span>
            ))}
          </div>
        </div>
      </m.section>

      {/* Work Experience */}
      <m.section {...fadeInUp} className="space-y-6">
        <h2 className="text-2xl font-semibold tracking-tight flex items-center gap-2.5">
          <Briefcase size={20} className="text-accent" />
          work experience
        </h2>

        <div className="space-y-6 relative before:absolute before:left-[15px] before:top-3 before:bottom-3 before:w-px before:bg-white/10">
          {jobs.map((job) => (
            <div key={`${job.company}-${job.dates}`} className="pl-10 relative">
              <div
                className={`absolute left-[11px] top-6 w-2.5 h-2.5 rounded-full ${
                  job.isCurrent ? "timeline-dot-active" : "bg-zinc-600 ring-4 ring-[#0a0a0c]"
                }`}
              />

              <div className="glass-card glass-card-maroon p-6 md:p-7 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-semibold text-zinc-100">{job.title}</h3>
                    <p className="text-sm text-accent-soft font-medium">{job.company}</p>
                  </div>
                  <span className="text-xs font-mono text-zinc-500 bg-white/[0.04] px-3 py-1 rounded-full w-fit border border-white/[0.06]">
                    {job.dates}
                  </span>
                </div>

                <p className="text-sm text-zinc-400 leading-relaxed">{job.description}</p>

                <ul className="space-y-2 pt-3 border-t border-white/[0.06]">
                  {job.highlights.map((item, idx) => (
                    <li key={idx} className="flex gap-2.5 text-sm text-zinc-400">
                      <CheckCircle2 size={15} className="text-accent/70 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </m.section>

      {/* Education */}
      <m.section {...fadeInUp} className="space-y-6">
        <h2 className="text-2xl font-semibold tracking-tight flex items-center gap-2.5">
          <GraduationCap size={20} className="text-accent" />
          education
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          {education.map((edu) => (
            <div key={edu.title} className="glass-card p-6 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-zinc-100">{edu.title}</h3>
                <p className="text-sm text-zinc-400 mt-0.5">{edu.institution}</p>
              </div>
              <span className="text-xs font-mono text-zinc-500 bg-white/[0.04] px-3 py-1 rounded-full border border-white/[0.06] shrink-0">
                {edu.dates}
              </span>
            </div>
          ))}
        </div>
      </m.section>
    </div>
  );
}

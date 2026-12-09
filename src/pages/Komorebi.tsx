import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { LazyMotion, domAnimation, MotionConfig, m } from "motion/react";
import {
  Download, Github, ExternalLink, ArrowLeft, Sparkles, Search, Puzzle,
  Calculator, Image as ImageIcon, Sliders, CheckCircle2,
  Sun, Moon, Palette, Smartphone, ShieldCheck, ArrowDown, Layers,
  FileText, Music, Zap,
} from "lucide-react";

import { KomorebiIcon } from "../components/komorebi/KomorebiIcon";
import type { KomorebiThemeMode } from "../components/komorebi/KomorebiIcon";
import KomorebiInteractiveDemo from "../components/komorebi/KomorebiInteractiveDemo";
import {
  ExtensionRuntimeDemo,
  OnDeviceAssistantDemo,
  BuildFromSourceSnippet,
} from "../components/komorebi/KomorebiLabsDemos";
import KomorebiArchitecture from "../components/komorebi/KomorebiArchitecture";
import KomorebiScreenshots from "../components/komorebi/KomorebiScreenshots";
import {
  useKomorebiRelease,
  formatBytes,
  formatReleaseDate,
  extractReleaseHighlights,
  KOMOREBI_REPO_URL,
  KOMOREBI_LATEST_RELEASE_URL,
} from "../lib/useKomorebiRelease";

/** Subtle botanical foliage silhouettes inspired by the Komorebi GitHub banner. */
function BotanicalLeaves({ position }: { position: "top-left" | "bottom-right" }) {
  const isTopLeft = position === "top-left";
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 260"
      className={`pointer-events-none select-none absolute w-56 md:w-80 opacity-20 ${
        isTopLeft ? "-top-6 -left-6" : "-bottom-8 -right-6 rotate-180"
      }`}
      fill="none"
    >
      <path
        d="M10,10 C60,55 120,95 210,125"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="kom-text-primary"
      />
      <path
        d="M52,42 C32,20 62,2 86,20 C96,36 74,52 52,42 Z"
        fill="currentColor"
        className="kom-text-primary"
      />
      <path
        d="M95,70 C95,38 135,28 152,54 C146,78 112,86 95,70 Z"
        fill="currentColor"
        className="kom-text-primary"
      />
      <path
        d="M78,80 C44,82 34,116 62,130 C86,126 96,98 78,80 Z"
        fill="currentColor"
        className="kom-text-primary"
      />
      <path
        d="M148,98 C154,66 196,62 208,90 C196,112 162,116 148,98 Z"
        fill="currentColor"
        className="kom-text-primary"
      />
      <path
        d="M132,112 C98,122 96,158 128,166 C152,158 154,126 132,112 Z"
        fill="currentColor"
        className="kom-text-primary"
      />
      <path
        d="M22,120 C50,152 88,184 148,212"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.65"
        className="kom-text-primary"
      />
      <path
        d="M42,148 C14,154 10,186 38,196 C58,188 60,160 42,148 Z"
        fill="currentColor"
        opacity="0.7"
        className="kom-text-primary"
      />
      <path
        d="M92,182 C70,202 82,236 112,234 C128,218 116,188 92,182 Z"
        fill="currentColor"
        opacity="0.7"
        className="kom-text-primary"
      />
    </svg>
  );
}

const FEATURE_PILLARS = [
  {
    icon: Search,
    badge: "Universal Palette",
    title: "Search Everything, Control Inline",
    summary:
      "One bottom-anchored overlay for apps, shortcuts, contacts, system toggles, files, web engines, and third-party providers — with context-aware ranking that learns your habits.",
    bullets: [
      "Sectioned cards, Flat Results with source chips (App, Doc, Setting, Web…), or zero-query Now Mode",
      "Adjust brightness, volume, Wi-Fi, Bluetooth, and check/install Komorebi updates inline",
      "Highlighted Enter-key target always pinned at index 0 for effortless speed",
    ],
  },
  {
    icon: Puzzle,
    badge: "QuickJS + Compose",
    title: "Native Raycast & Vicinae Extensions",
    summary:
      "Browse and install extensions from both the Raycast Store and Vicinae Store directly on Android — rendered in native Jetpack Compose, never a sluggish WebView.",
    bullets: [
      "Automated static compatibility audit (Full / Partial / Desktop-only) before installation",
      "Runs @raycast/api, @vicinae/api, @raycast/utils & @komorebi/health with 35+ Node polyfills",
      "Supports List, Grid, Detail, Form, ActionPanel, Toasts, HUD, plus komorebi:// & raycast:// OAuth",
    ],
  },
  {
    icon: ImageIcon,
    badge: "Offline Vision & Docs",
    title: "ML Kit Neural Photo & Document Search",
    summary:
      "Search your photos by what's inside them and your documents by their text — indexed completely offline on-device with live determinate progress bars.",
    bullets: [
      "ML Kit Image Labeling (400+ neural classes) + Latin OCR + EXIF date/season in 256-dim vectors",
      "Whole-device /storage/emulated/0 document indexer: PDF (3-page OCR), DOCX, ODT, PPTX, XLSX, MD, code",
      "Customizable photo index limit (or All photos) with 1-tap Sync and zero cloud uploads",
    ],
  },
  {
    icon: Calculator,
    badge: "Everyday Utilities",
    title: "Live Calculator, Converters & Core Tools",
    summary:
      "Type math, units, world clocks, or live currencies and get instant copyable answers alongside built-in productivity tools.",
    bullets: [
      "Math expressions, unit & timezone conversions, and 12h-cached live currency rates with offline fallback",
      "Pinned clipboard history, dynamic text snippets, parameterized Quicklinks, and emoji/kaomoji picker",
      "Native internet speed test, nearby bus times, QR generator, UUID / password / ISO-8601 generators",
    ],
  },
  {
    icon: Music,
    badge: "Assistant & Health",
    title: "Direct Media, Routines & Health Connect",
    summary:
      "Trigger deterministic local assistant actions, play music directly inside your favorite player, and query Health Connect privately on-device.",
    bullets: [
      "Smart `play <song> by <artist> on <app>` uses MediaController.playFromSearch to play immediately",
      "16 local tool families: timers, alarms, notification digests, calendar, tasks, screen OCR & multi-step routines",
      "Private Health Connect queries for steps, sleep, heart rate, weight, and workouts without servers",
    ],
  },
  {
    icon: Sliders,
    badge: "Material 3 Expressive",
    title: "Launch Anywhere, Styled Like Pixel",
    summary:
      "Summon Komorebi from any app with an origin-aware AGSL liquid-light wave reveal, dynamic color theming, haptics, and optional Shizuku/Root power.",
    bullets: [
      "Default Assistant (ACTION_ASSIST), Universal Search Gesture (Accessibility), and Glance home widget",
      "Material 3 Expressive dynamic color, optional window blur, custom app icons & per-app language",
      "Optional Shizuku / Root system commands, full JSON config backup/restore & GitHub auto-updater",
    ],
  },
];

export default function Komorebi() {
  const release = useKomorebiRelease();
  const [themeMode, setThemeMode] = useState<KomorebiThemeMode>("forest");

  const highlights = useMemo(
    () => extractReleaseHighlights(release.body),
    [release.body],
  );

  // Set page title while viewing Komorebi so sharing the URL feels like a true product page
  useEffect(() => {
    const prevTitle = document.title;
    document.title = `Komorebi ${release.tagName} — Command Palette & Raycast Extension Runtime for Android`;
    return () => {
      document.title = prevTitle;
    };
  }, [release.tagName]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <div
          data-kom-theme={themeMode}
          className="komorebi-theme min-h-screen relative overflow-x-clip transition-colors duration-300"
        >
          {/* Ambient diagonal Komorebi sunbeams across the top viewport */}
          <div
            aria-hidden="true"
            className="kom-sunbeams pointer-events-none fixed inset-x-0 top-0 h-[560px] z-0"
          />

          {/* ── Sticky Komorebi Top Navigation ───────────────────────── */}
          <header className="sticky top-0 z-50 px-3 sm:px-6 pt-3 sm:pt-4">
            <nav
              aria-label="Komorebi landing page navigation"
              className="max-w-6xl mx-auto rounded-full px-2.5 sm:px-4 py-1.5 sm:py-2 kom-nav-blur border kom-border shadow-lg flex items-center justify-between gap-2 min-w-0"
            >
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  className="inline-flex items-center gap-2 cursor-pointer group shrink-0"
                >
                  <KomorebiIcon
                    size={28}
                    className="sm:w-8 sm:h-8 rounded-lg shadow-sm transition-transform group-hover:scale-105"
                  />
                  <span className="font-bold text-sm sm:text-base tracking-tight kom-text">
                    Komorebi
                  </span>
                </button>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[11px] font-mono kom-chip-primary shrink-0">
                  {release.tagName}
                </span>
              </div>

              {/* Section Anchor Links */}
              <div className="hidden md:flex items-center gap-1 text-xs font-medium kom-text-muted">
                {[
                  { id: "demos", label: "Demos" },
                  { id: "features", label: "Features" },
                  { id: "architecture", label: "How It Works" },
                  { id: "screenshots", label: "Screenshots" },
                  { id: "download", label: "Download" },
                ].map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => scrollToSection(link.id)}
                    className="px-3 py-1.5 rounded-full hover:bg-white/[0.06] hover:kom-text transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                ))}
              </div>

              {/* Right Controls: Theme switcher, Portfolio return, Download CTA */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {/* Material 3 Expressive Theme Switcher */}
                <div
                  className="hidden sm:inline-flex items-center p-0.5 rounded-full kom-surface-high border kom-border"
                  role="group"
                  aria-label="Switch Komorebi color palette"
                >
                  {(
                    [
                      { id: "forest", label: "Forest", icon: Moon },
                      { id: "pixel", label: "Pixel", icon: Palette },
                      { id: "daylight", label: "Light", icon: Sun },
                    ] as const
                  ).map((t) => {
                    const active = themeMode === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setThemeMode(t.id)}
                        title={`Komorebi ${t.label} theme`}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                          active ? "kom-pill-active" : "kom-text-muted hover:kom-text"
                        }`}
                      >
                        <t.icon size={11} />
                        <span className="hidden lg:inline">{t.label}</span>
                      </button>
                    );
                  })}
                </div>

                <Link
                  to="/projects"
                  aria-label="Back to Aisling's Portfolio"
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium kom-surface-high border kom-border kom-text-muted hover:kom-text transition-colors"
                  title="Back to Aisling's Portfolio"
                >
                  <ArrowLeft size={13} />
                  <span className="hidden sm:inline">Portfolio</span>
                </Link>

                <a
                  href={release.arm64Asset.downloadUrl}
                  className="kom-btn-sun inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap"
                >
                  <Download size={13} />
                  <span>Download</span>
                </a>
              </div>
            </nav>
          </header>

          {/* ── Main Content Container ───────────────────────────────── */}
          <main className="relative z-10 max-w-6xl mx-auto px-3 sm:px-6 pt-6 sm:pt-10 md:pt-14 pb-20 sm:pb-24 space-y-16 sm:space-y-24">
            {/* ── HERO SECTION (Banner-Inspired Forest + Sunlit Glass) ── */}
            <section className="relative rounded-[26px] sm:rounded-[32px] p-4 sm:p-9 lg:p-12 kom-glass-sunlit overflow-hidden">
              <BotanicalLeaves position="top-left" />
              <BotanicalLeaves position="bottom-right" />

              {/* Subtle golden sunbeam glow across hero (pure radial gradient, zero blur pass) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full opacity-35"
                style={{
                  background:
                    "radial-gradient(circle, rgba(251,214,114,0.42) 0%, transparent 70%)",
                }}
              />

              <div className="relative z-10 grid lg:grid-cols-12 gap-8 lg:gap-8 items-center">
                {/* Left: Identity, Value Prop, CTAs */}
                <div className="lg:col-span-6 min-w-0 space-y-5 sm:space-y-6">
                  {/* Live GitHub Release Pill */}
                  <m.a
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                    href={release.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 max-w-full px-3 py-1.5 rounded-2xl sm:rounded-full kom-surface-high border kom-border text-xs font-medium kom-text hover:border-[var(--kom-amber)] transition-colors"
                  >
                    <span className="w-2 h-2 rounded-full bg-[var(--kom-amber)] shadow-[0_0_10px_rgba(246,196,83,0.8)] shrink-0" />
                    <span>
                      Latest: <strong>{release.tagName}</strong>
                    </span>
                    <span className="kom-text-muted">·</span>
                    <span className="kom-text-muted">
                      {formatReleaseDate(release.publishedAt)}
                    </span>
                    <ExternalLink size={11} className="kom-text-primary shrink-0" />
                  </m.a>

                  {/* Brand lockup matching the GitHub banner */}
                  <m.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.05 }}
                    className="flex items-center gap-3.5 sm:gap-5 min-w-0"
                  >
                    <KomorebiIcon
                      size={74}
                      className="w-14 h-14 sm:w-[74px] sm:h-[74px] shrink-0 drop-shadow-[0_10px_28px_rgba(246,196,83,0.25)]"
                    />
                    <div className="min-w-0">
                      <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-none kom-text break-words">
                        Komorebi
                      </h1>
                      <p className="text-xs sm:text-base kom-text-muted mt-1.5 sm:mt-2 font-medium leading-snug">
                        Command Palette &amp; Extension Runtime for Android
                      </p>
                    </div>
                  </m.div>

                  {/* Banner-matching pill trio */}
                  <m.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                    className="flex flex-wrap gap-1.5 sm:gap-2"
                  >
                    {[
                      "Universal Search",
                      "Raycast & Vicinae",
                      "On-Device AI",
                      "Material 3 Expressive",
                    ].map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-medium kom-surface-high border kom-border kom-text"
                      >
                        {tag}
                      </span>
                    ))}
                  </m.div>

                  <m.p
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.15 }}
                    className="text-sm sm:text-base kom-text-muted leading-relaxed max-w-xl"
                  >
                    Bring desktop-grade speed to Android. Summon Komorebi from any app to search
                    apps, whole-device documents, and offline ML Kit neural photos, run{" "}
                    <strong className="kom-text font-semibold">Raycast &amp; Vicinae</strong>{" "}
                    extensions natively in Jetpack Compose, calculate &amp; convert live, play
                    music directly, and query Health Connect — all completely on-device.
                  </m.p>

                  {/* Primary Action Buttons */}
                  <m.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.2 }}
                    className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1"
                  >
                    <a
                      href={release.arm64Asset.downloadUrl}
                      className="kom-btn-sun w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-full text-sm font-bold text-center"
                    >
                      <Download size={16} className="shrink-0" />
                      <span>Download {release.tagName} APK</span>
                      {release.arm64Asset.size > 0 && (
                        <span className="text-[11px] opacity-80 font-mono shrink-0">
                          ({formatBytes(release.arm64Asset.size)})
                        </span>
                      )}
                    </a>

                    <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => scrollToSection("download")}
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-semibold kom-surface-high border kom-border kom-text hover:border-[var(--kom-primary)] transition-colors cursor-pointer"
                      >
                        <ArrowDown size={15} className="kom-text-primary shrink-0" />
                        <span>All APKs</span>
                      </button>

                      <a
                        href={KOMOREBI_REPO_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-semibold kom-surface-high border kom-border kom-text hover:border-[var(--kom-primary)] transition-colors"
                      >
                        <Github size={16} className="shrink-0" />
                        <span>GitHub</span>
                      </a>
                    </div>
                  </m.div>

                  {/* Compact Spec Strip */}
                  <m.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.45, delay: 0.28 }}
                    className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 pt-2"
                  >
                    {[
                      { label: "Platform", value: "Android 8.0+" },
                      { label: "Runtime", value: "QuickJS + Compose" },
                      { label: "Vision AI", value: "400+ Offline Classes" },
                      { label: "License", value: "MIT Open Source" },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-2xl px-3 py-2.5 kom-surface border kom-border min-w-0"
                      >
                        <div className="text-[10px] font-mono uppercase tracking-wider kom-text-muted">
                          {stat.label}
                        </div>
                        <div className="text-xs font-bold kom-text mt-0.5 leading-snug break-words">
                          {stat.value}
                        </div>
                      </div>
                    ))}
                  </m.div>
                </div>

                {/* Right: Interactive Live Android Command Palette Simulator */}
                <m.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.12 }}
                  className="lg:col-span-6 min-w-0"
                >
                  <KomorebiInteractiveDemo />
                </m.div>
              </div>
            </section>

            {/* ── INTERACTIVE DEMOS LAB ────────────────────────────────── */}
            <section id="demos" className="scroll-mt-24 space-y-8 kom-defer-section">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono kom-chip-amber">
                  <Sparkles size={13} />
                  <span>INTERACTIVE DEMOS</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight kom-text">
                  Experience Komorebi Before You Install
                </h2>
                <p className="text-sm md:text-base kom-text-muted leading-relaxed">
                  Explore how Komorebi audits and runs desktop Raycast &amp; Vicinae extensions
                  natively in Jetpack Compose, and test its zero-cloud local assistant &amp; Health
                  Connect tools.
                </p>
              </div>

              <div className="space-y-6">
                <ExtensionRuntimeDemo />
                <OnDeviceAssistantDemo />
              </div>
            </section>

            {/* ── DEEP-DIVE FEATURES GRID ──────────────────────────────── */}
            <section id="features" className="scroll-mt-24 space-y-8 kom-defer-section">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono kom-chip-primary">
                    <Layers size={13} />
                    <span>WHAT KOMOREBI CAN DO</span>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight kom-text">
                    Built for Power Users, Crafted Like Material You
                  </h2>
                  <p className="text-sm md:text-base kom-text-muted leading-relaxed">
                    Every subsystem is designed for instant response, local privacy, and rich
                    extensibility without turning your phone into a battery hog.
                  </p>
                </div>

                {/* Quick mobile theme switcher for small viewports */}
                <div className="flex sm:hidden items-center gap-1.5">
                  {(["forest", "pixel", "daylight"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setThemeMode(mode)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize border cursor-pointer ${
                        themeMode === mode
                          ? "kom-pill-active border-transparent"
                          : "kom-surface kom-border kom-text-muted"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {FEATURE_PILLARS.map((pillar) => (
                  <article
                    key={pillar.title}
                    className="rounded-[24px] sm:rounded-[26px] p-5 sm:p-6 kom-surface border kom-border flex flex-col justify-between gap-5 min-w-0 hover:border-[var(--kom-primary)] transition-colors"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="w-11 h-11 rounded-2xl kom-icon-badge flex items-center justify-center">
                          <pillar.icon size={20} />
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-mono kom-surface-high border kom-border kom-text-muted">
                          {pillar.badge}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-lg font-bold kom-text leading-snug">
                          {pillar.title}
                        </h3>
                        <p className="text-xs sm:text-sm kom-text-muted leading-relaxed">
                          {pillar.summary}
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-2 pt-4 border-t kom-border">
                      {pillar.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2 text-xs kom-text leading-relaxed">
                          <CheckCircle2
                            size={14}
                            className="kom-text-primary shrink-0 mt-0.5"
                          />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </section>

            {/* ── HOW IT WORKS — ARCHITECTURE & PERMISSIONS ────────────── */}
            <section id="architecture" className="scroll-mt-24 space-y-8 kom-defer-section">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono kom-chip-primary">
                  <Zap size={13} />
                  <span>HOW IT WORKS</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight kom-text">
                  Engineered for Native Speed &amp; Local Privacy
                </h2>
                <p className="text-sm md:text-base kom-text-muted leading-relaxed">
                  Step through the real Kotlin, QuickJS, Jetpack Compose, and ML Kit pipelines
                  powering Komorebi — plus every optional Android permission it uses.
                </p>
              </div>

              <KomorebiArchitecture />
            </section>

            {/* ── REAL SCREENSHOTS GALLERY ─────────────────────────────── */}
            <section id="screenshots" className="scroll-mt-24 space-y-8 kom-defer-section">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono kom-chip-amber">
                    <Smartphone size={13} />
                    <span>REAL ANDROID SCREENSHOTS</span>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight kom-text">
                    Pixel-Inspired Material 3 in Action
                  </h2>
                  <p className="text-sm md:text-base kom-text-muted leading-relaxed">
                    Captured directly from Komorebi on Android. Click any screen to inspect it full
                    size.
                  </p>
                </div>
              </div>

              <KomorebiScreenshots />
            </section>

            {/* ── DOWNLOAD LATEST RELEASE ON GITHUB ────────────────────── */}
            <section id="download" className="scroll-mt-24 space-y-8 kom-defer-section">
              <div className="relative rounded-[26px] sm:rounded-[32px] p-4 sm:p-8 lg:p-10 kom-glass-sunlit overflow-hidden space-y-6 sm:space-y-8">
                <BotanicalLeaves position="bottom-right" />

                <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
                  <div className="space-y-3 max-w-2xl min-w-0">
                    <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1 rounded-full text-[11px] sm:text-xs font-mono kom-chip-amber">
                      <Download size={13} className="shrink-0" />
                      <span>
                        LATEST GITHUB RELEASE · {release.tagName}
                        {release.isLive ? " (LIVE)" : ""}
                      </span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight kom-text break-words">
                      Get {release.name} for Android
                    </h2>
                    <p className="text-sm md:text-base kom-text-muted leading-relaxed break-words">
                      Download links always point directly to the newest release published on{" "}
                      <a
                        href={KOMOREBI_LATEST_RELEASE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="kom-text-primary underline underline-offset-4 hover:opacity-80 break-all sm:break-normal"
                      >
                        github.com/aislingheart/komorebi/releases/latest
                      </a>
                      . Compatible with Android 8.0 (API 26) and newer.
                    </p>
                  </div>

                  <a
                    href={release.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-xs font-semibold kom-surface-high border kom-border kom-text hover:border-[var(--kom-amber)] transition-colors self-start lg:self-end shrink-0"
                  >
                    <Github size={15} className="shrink-0" />
                    <span>View {release.tagName} Release Notes</span>
                    <ExternalLink size={12} className="shrink-0" />
                  </a>
                </div>

                {/* Two APK download cards */}
                <div className="relative z-10 grid md:grid-cols-2 gap-4 sm:gap-5">
                  {/* Recommended arm64-v8a APK */}
                  <div className="rounded-[22px] sm:rounded-[24px] p-5 sm:p-6 kom-card-tonal border border-[var(--kom-amber)]/40 flex flex-col justify-between gap-5 min-w-0">
                    <div className="space-y-2.5 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="px-3 py-0.5 rounded-full text-[11px] font-bold kom-chip-amber">
                          Recommended · 64-bit ARM
                        </span>
                        <span className="text-xs font-mono kom-text-muted">
                          {formatBytes(release.arm64Asset.size)}
                        </span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold kom-text break-all sm:break-words">
                        {release.arm64Asset.name}
                      </h3>
                      <p className="text-xs sm:text-sm kom-text-muted leading-relaxed">
                        Smaller, optimized APK for virtually all modern Android phones (Pixel,
                        Samsung Galaxy, OnePlus, Nothing, Xiaomi, Motorola).
                      </p>
                    </div>

                    <a
                      href={release.arm64Asset.downloadUrl}
                      className="kom-btn-sun w-full inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-bold text-center"
                    >
                      <Download size={16} className="shrink-0" />
                      <span>Download ARM64 APK ({release.tagName})</span>
                    </a>
                  </div>

                  {/* Universal APK */}
                  <div className="rounded-[22px] sm:rounded-[24px] p-5 sm:p-6 kom-card border kom-border flex flex-col justify-between gap-5 min-w-0">
                    <div className="space-y-2.5 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="px-3 py-0.5 rounded-full text-[11px] font-medium kom-chip-primary">
                          Universal · All ABIs
                        </span>
                        <span className="text-xs font-mono kom-text-muted">
                          {formatBytes(release.universalAsset.size)}
                        </span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold kom-text break-all sm:break-words">
                        {release.universalAsset.name}
                      </h3>
                      <p className="text-xs sm:text-sm kom-text-muted leading-relaxed">
                        Includes <code className="font-mono text-xs">arm64-v8a</code>,{" "}
                        <code className="font-mono text-xs">armeabi-v7a</code>, and{" "}
                        <code className="font-mono text-xs">x86_64</code> binaries for older phones,
                        tablets, and Android emulators.
                      </p>
                    </div>

                    <a
                      href={release.universalAsset.downloadUrl}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-semibold kom-pill-active hover:brightness-110 transition-all text-center"
                    >
                      <Download size={16} className="shrink-0" />
                      <span>Download Universal APK ({release.tagName})</span>
                    </a>
                  </div>
                </div>

                {/* Live Release Highlights */}
                {highlights.length > 0 && (
                  <div className="relative z-10 rounded-[22px] sm:rounded-[24px] p-4 sm:p-6 kom-card border kom-border space-y-4 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-bold kom-text">
                        <FileText size={16} className="kom-text-amber shrink-0" />
                        <span>What&apos;s New in {release.tagName}</span>
                      </div>
                      <span className="text-xs font-mono kom-text-muted">
                        Published {formatReleaseDate(release.publishedAt)}
                      </span>
                    </div>

                    <div className="grid md:grid-cols-2 gap-3">
                      {highlights.map((h, i) => (
                        <div
                          key={i}
                          className="rounded-2xl p-3.5 kom-surface-high border kom-border space-y-1 min-w-0"
                        >
                          {h.title && (
                            <div className="text-xs font-bold kom-text-primary break-words">
                              {h.title}
                            </div>
                          )}
                          <p className="text-xs kom-text-muted leading-relaxed break-words">
                            {h.summary}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Install Steps + Build from source */}
                <div className="relative z-10 grid lg:grid-cols-12 gap-4 sm:gap-5 items-start">
                  <div className="lg:col-span-6 min-w-0 rounded-[22px] sm:rounded-[24px] p-4 sm:p-5 kom-card border kom-border space-y-3">
                    <div className="text-xs font-mono kom-text-primary flex items-center gap-2">
                      <ShieldCheck size={14} className="shrink-0" />
                      <span>3-STEP INSTALLATION</span>
                    </div>
                    <ol className="space-y-2.5 text-xs sm:text-sm kom-text">
                      <li className="flex gap-2.5">
                        <span className="font-mono font-bold kom-text-amber shrink-0">1.</span>
                        <span>
                          Download the <strong>ARM64 APK</strong> (or Universal APK) above on any
                          Android 8.0+ device.
                        </span>
                      </li>
                      <li className="flex gap-2.5">
                        <span className="font-mono font-bold kom-text-amber shrink-0">2.</span>
                        <span>
                          Tap the APK to install. Once installed, Komorebi&apos;s built-in updater
                          can notify and update you straight from search results.
                        </span>
                      </li>
                      <li className="flex gap-2.5">
                        <span className="font-mono font-bold kom-text-amber shrink-0">3.</span>
                        <span>
                          Optional: set Komorebi as your <strong>Default Assistant</strong> or
                          enable the <strong>Universal Search Gesture</strong> in Settings.
                        </span>
                      </li>
                    </ol>
                  </div>

                  <div className="lg:col-span-6 min-w-0">
                    <BuildFromSourceSnippet />
                  </div>
                </div>
              </div>
            </section>
          </main>

          {/* ── Dedicated Komorebi Footer ────────────────────────────── */}
          <footer className="relative z-10 border-t kom-border kom-surface py-12 px-4 sm:px-6">
            <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <KomorebiIcon size={30} />
                  <span className="font-bold text-base kom-text">Komorebi</span>
                  <span className="text-xs font-mono kom-text-muted">· 木漏れ日</span>
                </div>
                <p className="text-xs kom-text-muted max-w-md leading-relaxed">
                  Built by{" "}
                  <Link to="/" className="kom-text-primary hover:underline">
                    Aisling Creed
                  </Link>{" "}
                  under the MIT License. Inspired by{" "}
                  <a
                    href="https://github.com/sameerasw/essentials"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:kom-text underline underline-offset-2"
                  >
                    Essentials
                  </a>
                  ,{" "}
                  <a
                    href="https://github.com/vicinaehq/vicinae"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:kom-text underline underline-offset-2"
                  >
                    Vicinae
                  </a>
                  , and{" "}
                  <a
                    href="https://github.com/raycast/extensions"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:kom-text underline underline-offset-2"
                  >
                    Raycast Extensions
                  </a>
                  .
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs font-medium kom-text-muted">
                <a
                  href={KOMOREBI_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:kom-text transition-colors"
                >
                  <Github size={14} />
                  <span>Source Code</span>
                </a>
                <a
                  href={KOMOREBI_LATEST_RELEASE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:kom-text transition-colors"
                >
                  <Download size={14} />
                  <span>Latest Release</span>
                </a>
                <a
                  href={`${KOMOREBI_REPO_URL}/blob/main/LICENSE`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:kom-text transition-colors"
                >
                  MIT License
                </a>
                <Link
                  to="/"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full kom-surface-high border kom-border kom-text hover:border-[var(--kom-primary)] transition-colors"
                >
                  <ArrowLeft size={12} />
                  <span>Aisling&apos;s Portfolio</span>
                </Link>
              </div>
            </div>
          </footer>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}

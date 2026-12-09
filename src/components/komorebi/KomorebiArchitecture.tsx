import { useState } from "react";
import { m, AnimatePresence } from "motion/react";
import {
  Cpu, Search, Image as ImageIcon, Shield, ArrowRight,
  Layers, Database, Lock, Smartphone, Sparkles, Terminal,
} from "lucide-react";

type PipelineKey = "runtime" | "search" | "vision";

interface Stage {
  step: string;
  title: string;
  file: string;
  detail: string;
}

const PIPELINES: Record<
  PipelineKey,
  {
    label: string;
    icon: typeof Cpu;
    headline: string;
    intro: string;
    stages: Stage[];
    specs: { label: string; value: string }[];
  }
> = {
  runtime: {
    label: "QuickJS → Compose Runtime",
    icon: Cpu,
    headline: "How Raycast & Vicinae JS/TS extensions run natively on Android",
    intro:
      "Instead of wrapping a slow WebView, Komorebi embeds QuickJS and reconciles React JSX trees directly into native Jetpack Compose Material 3 components.",
    stages: [
      {
        step: "01",
        title: "Store Fetch & Compatibility Audit",
        file: "RaycastStoreClient.kt · RaycastCompatibilityAnalyzer.kt",
        detail:
          "Downloads extension bundles from Raycast Store, Vicinae Store, or Komorebi feeds and statically scans up to 250 files against Komorebi's exact QuickJS module table to grade Full / Partial / Incompatible before install.",
      },
      {
        step: "02",
        title: "Sandboxed QuickJS Execution",
        file: "RaycastRuntimeEngine.kt · assets/raycast/runtime.js",
        detail:
          "Boots QuickJS with React, @raycast/api, @vicinae/api, @raycast/utils, @komorebi/health, and 35+ Node.js polyfills (crypto, fs, buffer, http/https, stream, timers, url) bridged asynchronously to OkHttp, ClipboardManager, and SecureRandom.",
      },
      {
        step: "03",
        title: "Virtual Node Tree Diffing",
        file: "RaycastNodeTree.kt · RaycastOAuthManager.kt",
        detail:
          "The React reconciler inside runtime.js serializes component state (List, Grid, Detail, Form, ActionPanel, Toast, HUD) over a lightweight coroutine channel; OAuth flows resolve via komorebi://oauth and raycast://oauth deep links.",
      },
      {
        step: "04",
        title: "Native Jetpack Compose UI",
        file: "RaycastComposeRenderer.kt",
        detail:
          "Maps every virtual node straight to Material 3 Expressive Compose widgets with dynamic color, haptics, inline overlays, or full-screen views — running at full native refresh rates.",
      },
    ],
    specs: [
      { label: "JS Engine", value: "QuickJS (dokar.quickjs)" },
      { label: "Node Polyfills", value: "35+ node:* modules" },
      { label: "UI Renderer", value: "100% Jetpack Compose" },
      { label: "Auth Flows", value: "komorebi:// & raycast:// OAuth" },
    ],
  },
  search: {
    label: "Parallel Search & Ranking",
    icon: Search,
    headline: "How every keystroke fans out across 12+ local providers in milliseconds",
    intro:
      "Every character typed triggers parallel coroutine queries across apps, whole-device documents, contacts, live math/currency, settings, routines, and assistant tools — then pins the highest-confidence Enter target at index 0.",
    stages: [
      {
        step: "01",
        title: "Instant Evaluators & Parsers",
        file: "LauncherCalculator.kt · LauncherAssistantCommands.kt",
        detail:
          "Evaluates math, unit conversions, timezones, and 12h-cached live currency rates (open.er-api.com with offline fallback), plus parses `play <song> by <artist> on <app>` for direct MediaController playback.",
      },
      {
        step: "02",
        title: "Whole-Device Local & Document Fan-Out",
        file: "UniversalLocalSearch.kt · DocumentContentIndexer.kt",
        detail:
          "Searches installed apps, shortcuts, contacts, system toggles, clipboard, snippets, quicklinks, and full-text document contents (.pdf 3-page OCR, .docx, .odt, .pptx, .xlsx, .md, code/config across /storage/emulated/0).",
      },
      {
        step: "03",
        title: "Fuzzy Scoring & Context Ranking",
        file: "FuzzySearchUtil.kt · SearchContextRanker.kt",
        detail:
          "Combines multi-field fuzzy match scores with recency and launch-frequency signals from SearchUsageTracker, adapting rankings to your habits while resolving the top Enter target cleanly.",
      },
      {
        step: "04",
        title: "Sectioned, Flat Chips, or Now Mode",
        file: "PixelSearchActivity.kt · ZeroQueryNowProvider.kt",
        detail:
          "Renders results either in grouped Material 3 cards, in Flat Mode with source chips (App, File, Doc, Setting, Command, Web…), or launches straight into zero-query Now Mode with media controls, frequent apps, and 1-tap routines.",
      },
    ],
    specs: [
      { label: "Document Formats", value: "PDF (OCR), DOCX, ODT, PPTX, XLSX, MD+" },
      { label: "Top-Target Lock", value: "Pinned at index 0 for Enter" },
      { label: "Currency Cache", value: "12h TTL + offline fallback" },
      { label: "Blank Modes", value: "Results / Blank / Now Mode" },
    ],
  },
  vision: {
    label: "Offline 256-Dim Photo AI",
    icon: ImageIcon,
    headline: "How offline neural photo search works with zero cloud uploads",
    intro:
      "Komorebi turns your gallery into a searchable semantic index directly on your device using bundled ML Kit vision models — no cloud storage, no API keys, and no telemetry.",
    stages: [
      {
        step: "01",
        title: "Background WorkManager Sync",
        file: "PhotoIndexWorker.kt · IndexProgressBus.kt",
        detail:
          "Scans MediaStore in batches of 20 with a customizable photo limit (or All photos) and publishes live determinate progress bars directly to Settings.",
      },
      {
        step: "02",
        title: "Dual ML Kit On-Device Inference",
        file: "PhotoSemanticEngine.kt",
        detail:
          "Runs bundled ML Kit Image Labeling (400+ neural visual classes at ≥0.45 confidence) alongside ML Kit Latin OCR to extract both visual concepts (sunset, cat, beach) and text inside receipts or screenshots.",
      },
      {
        step: "03",
        title: "256-Dimensional Semantic Vectors",
        file: "PhotoSemanticEngine.kt · PhotoIndexDatabase.kt",
        detail:
          "Encodes synonym-expanded labels, OCR tokens, EXIF month/season, and album names into a compact 256-dim vector (192 concept slots + 60 hash slots + 4 visual slots) stored locally in Room.",
      },
      {
        step: "04",
        title: "Instant Offline Retrieval",
        file: "UniversalLocalSearch.kt",
        detail:
          "Natural queries like 'beach sunset', 'august receipt', or 'cat' vector-match against your local database in milliseconds inside the same command palette.",
      },
    ],
    specs: [
      { label: "Vision Model", value: "ML Kit Neural Vision (400+ classes)" },
      { label: "Text Engine", value: "ML Kit Latin OCR (offline)" },
      { label: "Vector Layout", value: "256-dim (192 concept / 60 hash / 4 visual)" },
      { label: "Cloud Dependency", value: "None — 100% local Room DB" },
    ],
  },
};

const PERMISSIONS = [
  {
    feature: "Universal Search Gesture & Screen Actions",
    permission: "Accessibility Service",
    optional: true,
    purpose: "Open Komorebi from any app via edge/swipe gesture, extract screen text, lock screen, or capture screenshots.",
  },
  {
    feature: "Notification Digest & Media Controls",
    permission: "Notification Listener",
    optional: true,
    purpose: "Summarize unread notifications on-device and dispatch direct MediaController playback controls.",
  },
  {
    feature: "Default Assistant Launch",
    permission: "Voice Interaction / ACTION_ASSIST",
    optional: true,
    purpose: "Replace your system assistant hold/corner gesture with Komorebi's origin-aware wave overlay.",
  },
  {
    feature: "Whole-Device Document Search",
    permission: "All Files Access (MANAGE_EXTERNAL_STORAGE)",
    optional: true,
    purpose: "Traverse /storage/emulated/0 so PDFs, Office docs, and code files skipped by Android 11+ MediaStore are indexed.",
  },
  {
    feature: "Private Health Queries",
    permission: "Health Connect",
    optional: true,
    purpose: "Read steps, sleep, heart rate, weight, and exercise sessions locally without external servers.",
  },
  {
    feature: "Privileged System Toggles",
    permission: "Shizuku or Root",
    optional: true,
    purpose: "Toggle restricted Android system settings and run shell commands inline without needing a PC.",
  },
];

export default function KomorebiArchitecture() {
  const [active, setActive] = useState<PipelineKey>("runtime");
  const current = PIPELINES[active];

  return (
    <div className="space-y-8 sm:space-y-12 min-w-0">
      {/* Interactive Architecture Switcher */}
      <div className="rounded-[24px] sm:rounded-[28px] p-4 sm:p-6 md:p-8 kom-surface border kom-border space-y-6 sm:space-y-7 min-w-0">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 min-w-0">
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-mono kom-text-primary">
              <Layers size={14} className="shrink-0" />
              <span>UNDER THE HOOD · REAL KOTLIN &amp; COMPOSE ARCHITECTURE</span>
            </div>
            <h3 className="text-lg sm:text-xl md:text-2xl font-bold kom-text">
              How Komorebi Works Internally
            </h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {(Object.keys(PIPELINES) as PipelineKey[]).map((key) => {
              const p = PIPELINES[key];
              const Icon = p.icon;
              const isSelected = active === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActive(key)}
                  className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-full text-[11px] sm:text-xs font-semibold border transition-all cursor-pointer ${
                    isSelected
                      ? "kom-pill-active border-transparent shadow-sm"
                      : "kom-card kom-border kom-text-muted hover:kom-text hover:border-[var(--kom-primary)]"
                  }`}
                >
                  <Icon size={13} className="shrink-0" />
                  <span>{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <m.div
            key={active}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24 }}
            className="space-y-5 sm:space-y-6 min-w-0"
          >
            <div className="space-y-2">
              <h4 className="text-base sm:text-lg font-semibold kom-text leading-snug">{current.headline}</h4>
              <p className="text-xs sm:text-sm kom-text-muted max-w-3xl leading-relaxed">{current.intro}</p>
            </div>

            {/* 4-stage pipeline flow */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
              {current.stages.map((stage, idx) => (
                <div
                  key={stage.step}
                  className="rounded-[20px] sm:rounded-[22px] p-4 sm:p-5 kom-card border kom-border flex flex-col justify-between gap-3 relative min-w-0"
                >
                  <div className="space-y-2.5 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold kom-chip-amber">
                        {stage.step}
                      </span>
                      {idx < current.stages.length - 1 && (
                        <ArrowRight size={14} className="hidden lg:block kom-text-muted opacity-50" />
                      )}
                    </div>
                    <div className="text-sm font-bold kom-text leading-snug">{stage.title}</div>
                    <p className="text-xs kom-text-muted leading-relaxed break-words">{stage.detail}</p>
                  </div>
                  <div className="pt-2.5 border-t kom-border text-[10px] font-mono kom-text-primary break-words [overflow-wrap:anywhere]">
                    {stage.file}
                  </div>
                </div>
              ))}
            </div>

            {/* Technical spec bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 pt-1">
              {current.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-2xl px-3.5 sm:px-4 py-3 kom-surface-high border kom-border min-w-0"
                >
                  <div className="text-[10px] font-mono uppercase tracking-wider kom-text-muted">
                    {spec.label}
                  </div>
                  <div className="text-xs font-semibold kom-text mt-1 break-words">{spec.value}</div>
                </div>
              ))}
            </div>
          </m.div>
        </AnimatePresence>
      </div>

      {/* Modular Permissions & Privacy Table */}
      <div className="rounded-[24px] sm:rounded-[28px] p-4 sm:p-6 md:p-8 kom-surface border kom-border space-y-5 min-w-0">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 min-w-0">
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-mono kom-text-primary">
              <Shield size={14} className="shrink-0" />
              <span>PRIVACY &amp; MODULAR PERMISSIONS</span>
            </div>
            <h3 className="text-lg sm:text-xl md:text-2xl font-bold kom-text">
              Opt-In Only — Zero Telemetry, Zero Mandatory Accounts
            </h3>
            <p className="text-xs sm:text-sm kom-text-muted max-w-2xl leading-relaxed">
              Komorebi only asks for permissions when you enable the specific capability that needs them. Everything runs locally on Android 8.0+ (API 26+).
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium kom-chip-primary self-start shrink-0">
            <Lock size={13} />
            <span>MIT Open Source · Auditable</span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {PERMISSIONS.map((perm) => (
            <div
              key={perm.feature}
              className="rounded-[20px] p-4 kom-card border kom-border space-y-2 flex flex-col justify-between min-w-0"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-xs font-mono kom-text-amber break-words [overflow-wrap:anywhere]">
                    {perm.permission}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full kom-surface-high kom-text-muted shrink-0">
                    Optional
                  </span>
                </div>
                <div className="text-sm font-semibold kom-text">{perm.feature}</div>
                <p className="text-xs kom-text-muted leading-relaxed break-words">{perm.purpose}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Android 13+ restricted settings note */}
        <div className="rounded-2xl p-3.5 sm:p-4 kom-card-tonal border kom-border flex flex-col sm:flex-row sm:items-center gap-3 text-xs min-w-0">
          <div className="w-9 h-9 rounded-xl kom-chip-amber flex items-center justify-center shrink-0">
            <Smartphone size={16} />
          </div>
          <div className="kom-text leading-relaxed break-words min-w-0">
            <strong className="font-semibold">Android 13+ sideload tip:</strong> If Android blocks enabling{" "}
            <span className="kom-text-primary font-medium">Universal Search Gesture</span> (Accessibility) or{" "}
            <span className="kom-text-primary font-medium">Notification Listener</span>, open{" "}
            <span className="font-mono text-[11px] break-words">Settings → Apps → Komorebi → ⋮ → Allow restricted settings</span>, then toggle it on.
          </div>
        </div>

        {/* Compact tech stack strip */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono kom-text-muted">
          <span className="inline-flex items-center gap-1.5 mr-1 kom-text-primary">
            <Database size={12} />
            Stack:
          </span>
          {[
            "Kotlin", "Jetpack Compose", "Material 3 Expressive", "QuickJS",
            "AGSL RuntimeShader", "ML Kit Vision & OCR", "Room", "WorkManager",
            "OkHttp", "Health Connect", "Shizuku", "Glance Widgets",
          ].map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-1 rounded-full kom-surface-high border kom-border"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Trigger highlight callout */}
      <div className="grid md:grid-cols-3 gap-4">
        {[
          {
            icon: Sparkles,
            title: "Origin-Based AGSL Wave Reveal",
            desc: "GestureRippleReveal.kt drives a 560ms primary liquid-light wave + 460ms whisper wave with AGSL glass refraction radiating from your exact gesture origin.",
          },
          {
            icon: Terminal,
            title: "Built-In GitHub Releases Updater",
            desc: "Check for updates and install the latest GitHub Release APK directly inside search results, plus export/import your full JSON configuration anytime.",
          },
          {
            icon: Smartphone,
            title: "Open From Anywhere on Android",
            desc: "Bind Komorebi as your Default Assistant (ACTION_ASSIST), trigger via the Universal Search Gesture over any app, or tap the Material You home-screen widget.",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-[22px] p-5 kom-card border kom-border space-y-2.5"
          >
            <div className="w-10 h-10 rounded-2xl kom-icon-badge flex items-center justify-center">
              <item.icon size={18} />
            </div>
            <h4 className="text-sm font-bold kom-text">{item.title}</h4>
            <p className="text-xs kom-text-muted leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

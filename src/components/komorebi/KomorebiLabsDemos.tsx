import { useState } from "react";
import { m, AnimatePresence } from "motion/react";
import {
  Puzzle, CheckCircle2, AlertTriangle, XCircle, Play, ArrowLeft,
  HeartPulse, Bell, Timer, ScanText, Sparkles, Terminal, ShieldCheck,
  Copy, Check, ExternalLink, Layers, Cpu,
} from "lucide-react";

type StoreSource = "raycast" | "vicinae" | "komorebi";
type CompatLevel = "COMPATIBLE" | "PARTIAL" | "INCOMPATIBLE";

interface DemoExtension {
  id: string;
  store: StoreSource;
  name: string;
  author: string;
  description: string;
  compat: CompatLevel;
  detectedApis: string[];
  issues: string[];
  sampleComponent: {
    viewTitle: string;
    searchPlaceholder: string;
    items: { title: string; subtitle: string; accessory: string; actionMsg: string }[];
  };
}

const DEMO_EXTENSIONS: DemoExtension[] = [
  {
    id: "github-issues",
    store: "raycast",
    name: "GitHub Issues & PRs",
    author: "@raycast",
    description: "Search repositories, open issues, and review pull requests via OAuth.",
    compat: "COMPATIBLE",
    detectedApis: ["@raycast/api", "@raycast/utils", "OAuth (raycast://oauth)", "fetch"],
    issues: ["All Node & React primitives resolved natively inside QuickJS runtime.js"],
    sampleComponent: {
      viewTitle: "GitHub · aislingheart/komorebi",
      searchPlaceholder: "Filter issues & releases...",
      items: [
        { title: "v0.13.1 — Direct Media Playback & Now Mode", subtitle: "Release · 2 APK assets", accessory: "Latest", actionMsg: "Opened release v0.13.1 via Intent" },
        { title: "ML Kit Neural Vision 256-dim semantic vectors", subtitle: "PhotoSemanticEngine.kt", accessory: "Merged", actionMsg: "Copied commit hash to clipboard" },
        { title: "Whole-device /storage/emulated/0 document indexer", subtitle: "DocumentContentIndexer.kt", accessory: "Shipped", actionMsg: "Opened file detail view" },
      ],
    },
  },
  {
    id: "spotify-player",
    store: "raycast",
    name: "Spotify Player",
    author: "@mattisssa",
    description: "Control Spotify playback, search tracks, and queue songs via Web API.",
    compat: "PARTIAL",
    detectedApis: ["@raycast/api", "OAuth", "node:crypto", "AppleScript (fallback)"],
    issues: [
      "macOS AppleScript desktop bridge unavailable — Web API & OAuth commands run natively on Android.",
    ],
    sampleComponent: {
      viewTitle: "Spotify Player · Compose List",
      searchPlaceholder: "Search tracks or playlists...",
      items: [
        { title: "NIGHT DANCER", subtitle: "imase · Web API + OAuth", accessory: "3:30", actionMsg: "Queued NIGHT DANCER on active device" },
        { title: "Mesmerizer", subtitle: "32ki feat. Hatsune Miku & Kasane Teto", accessory: "2:37", actionMsg: "Playing Mesmerizer via Spotify API" },
        { title: "Lagtrain", subtitle: "inabakumori · Liked Songs", accessory: "4:12", actionMsg: "Copied Spotify track URI" },
      ],
    },
  },
  {
    id: "vicinae-clipboard-pro",
    store: "vicinae",
    name: "Vicinae Snippet & JSON Tools",
    author: "@vicinaehq",
    description: "Format JSON, decode JWTs, hash strings, and test regexes inside @vicinae/api.",
    compat: "COMPATIBLE",
    detectedApis: ["@vicinae/api", "node:crypto", "node:buffer", "Clipboard"],
    issues: ["100% offline execution inside QuickJS with native Android ClipboardManager bridge."],
    sampleComponent: {
      viewTitle: "JSON & Crypto Utilities · @vicinae/api",
      searchPlaceholder: "Select transform...",
      items: [
        { title: "SHA-256 Hash Clipboard", subtitle: "node:crypto createHash('sha256')", accessory: "64 hex", actionMsg: "Copied SHA-256 digest (HUD)" },
        { title: "Decode JWT Header & Payload", subtitle: "node:buffer base64url decode", accessory: "Offline", actionMsg: "Rendered JWT payload in <Detail>" },
        { title: "Pretty-Print JSON", subtitle: "Indent 2 spaces + validate syntax", accessory: "Format", actionMsg: "Formatted JSON copied to clipboard" },
      ],
    },
  },
  {
    id: "komorebi-health-insights",
    store: "komorebi",
    name: "Health Insights",
    author: "@aislingheart",
    description: "Uses Komorebi's exclusive @komorebi/health module to chart local Health Connect data.",
    compat: "COMPATIBLE",
    detectedApis: ["@komorebi/health", "@raycast/api", "HealthConnectManager"],
    issues: ["Native Android Health Connect bridge — data never leaves the device."],
    sampleComponent: {
      viewTitle: "Health Insights · @komorebi/health",
      searchPlaceholder: "Filter metrics...",
      items: [
        { title: "Daily Steps · 8,420", subtitle: "Goal 84% · 7-day avg 7,910", accessory: "Today", actionMsg: "Opened 7-day step breakdown" },
        { title: "Sleep Session · 7h 24m", subtitle: "Deep 1h 42m · REM 1h 58m", accessory: "Last night", actionMsg: "Copied sleep summary" },
        { title: "Resting Heart Rate · 61 bpm", subtitle: "Range 54–118 bpm · Health Connect", accessory: "Local", actionMsg: "Refreshed Health Connect records" },
      ],
    },
  },
  {
    id: "macos-window-manager",
    store: "raycast",
    name: "macOS Window Snapper",
    author: "@desktop",
    description: "Tile macOS desktop windows using Cocoa Accessibility APIs.",
    compat: "INCOMPATIBLE",
    detectedApis: ["osascript", "child_process (macOS binary)"],
    issues: [
      "Flagged by RaycastCompatibilityAnalyzer: requires macOS Accessibility / AppleScript window server.",
    ],
    sampleComponent: {
      viewTitle: "Blocked by Compatibility Analyzer",
      searchPlaceholder: "",
      items: [],
    },
  },
];

const ASSISTANT_DEMOS = [
  {
    id: "steps",
    prompt: "how many steps did i walk today?",
    tool: "HealthTools.kt",
    engine: "HealthConnectManager (On-Device)",
    badge: "Zero Cloud",
    icon: HeartPulse,
    headline: "8,420 steps · 6.3 km",
    details: [
      "Read directly from Android Health Connect SQLite store",
      "7-day average: 7,910 steps (+6.4% vs last week)",
      "Active calories: 342 kcal · No external API calls",
    ],
  },
  {
    id: "timer",
    prompt: "set a 15 minute timer for pasta",
    tool: "AlarmTimerTool.kt + AssistantTimeParser.kt",
    engine: "ClockIntentLauncher",
    badge: "Deterministic",
    icon: Timer,
    headline: "Timer set · 15m 00s (Pasta)",
    details: [
      "Parsed duration: 900,000 ms via AssistantTimeParser",
      "Dispatched AlarmClock.ACTION_SET_TIMER with EXTRA_SKIP_UI",
      "Executes in <12ms offline without LLM latency",
    ],
  },
  {
    id: "digest",
    prompt: "summarize my notifications",
    tool: "NotificationDigestTool.kt",
    engine: "ActiveNotificationStore (NotificationListener)",
    badge: "On-Device",
    icon: Bell,
    headline: "4 unread across 3 apps",
    details: [
      "Signal (2): Milo vet appointment confirmed for Friday 14:30",
      "GitHub (1): CI workflow passed on aislingheart/komorebi#main",
      "Calendar (1): Homelab backup check starts in 45 minutes",
    ],
  },
  {
    id: "screen",
    prompt: "grab text from my screen",
    tool: "ScreenTools.kt + ScreenEntityExtractor.kt",
    engine: "AccessibilityNodeInfo + ML Kit OCR",
    badge: "Context-Aware",
    icon: ScanText,
    headline: "Extracted 2 entities & 1 tracking number",
    details: [
      "URL detected: https://github.com/aislingheart/komorebi/releases/latest",
      "Tracking ID: IE482910442GB → 1-tap copy or track quicklink",
      "Processed locally in memory; immediately discarded on close",
    ],
  },
  {
    id: "routine",
    prompt: "run focus routine",
    tool: "RoutinesEngine.kt",
    engine: "Multi-step deterministic chain",
    badge: "4 Actions",
    icon: Sparkles,
    headline: "Focus Routine completed (4/4 steps)",
    details: [
      "1. Enabled Do Not Disturb (NotificationManager)",
      "2. Set display brightness to 45% (AudioDisplayTool)",
      "3. Launched Spotify focus playlist (MediaSessionTool)",
      "4. Started 25m Pomodoro timer (AlarmTimerTool)",
    ],
  },
];

function CompatBadge({ level }: { level: CompatLevel }) {
  if (level === "COMPATIBLE") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium kom-chip-primary">
        <CheckCircle2 size={12} />
        Full Support
      </span>
    );
  }
  if (level === "PARTIAL") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium kom-chip-amber">
        <AlertTriangle size={12} />
        Partial Support
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-red-500/15 text-red-300 border border-red-400/25">
      <XCircle size={12} />
      Desktop Only
    </span>
  );
}

export function ExtensionRuntimeDemo() {
  const [store, setStore] = useState<StoreSource>("raycast");
  const [selectedId, setSelectedId] = useState<string>("github-issues");
  const [runningExt, setRunningExt] = useState<DemoExtension | null>(null);
  const [extFilter, setExtFilter] = useState("");
  const [hudMsg, setHudMsg] = useState<string | null>(null);

  const filtered = DEMO_EXTENSIONS.filter((e) => e.store === store);
  const activeExt =
    filtered.find((e) => e.id === selectedId) ?? filtered[0] ?? DEMO_EXTENSIONS[0];

  const triggerHud = (msg: string) => {
    setHudMsg(msg);
    window.setTimeout(() => setHudMsg((p) => (p === msg ? null : p)), 2200);
  };

  return (
    <div className="rounded-[24px] sm:rounded-[28px] p-4 sm:p-6 md:p-8 kom-surface border kom-border space-y-5 sm:space-y-6 min-w-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 min-w-0">
        <div className="space-y-1 min-w-0">
          <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-mono kom-text-primary">
            <Puzzle size={14} className="shrink-0" />
            <span>INTERACTIVE DEMO · QUICKJS + COMPOSE RUNTIME</span>
          </div>
          <h3 className="text-lg sm:text-xl md:text-2xl font-bold kom-text">
            Raycast &amp; Vicinae Store + Compatibility Analyzer
          </h3>
          <p className="text-xs sm:text-sm kom-text-muted max-w-2xl leading-relaxed break-words">
            Browse extensions, see how <code className="font-mono text-[11px] sm:text-xs kom-text-primary break-all sm:break-normal">RaycastCompatibilityAnalyzer</code> audits their imports against Komorebi&apos;s QuickJS runtime, then launch one natively in Jetpack Compose.
          </p>
        </div>

        <div className="inline-flex flex-wrap gap-1 p-1 rounded-2xl sm:rounded-full kom-surface-high border kom-border self-start max-w-full">
          {(
            [
              { id: "raycast", label: "Raycast Store" },
              { id: "vicinae", label: "Vicinae Store" },
              { id: "komorebi", label: "Komorebi" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setStore(tab.id);
                setRunningExt(null);
                const first = DEMO_EXTENSIONS.find((e) => e.store === tab.id);
                if (first) setSelectedId(first.id);
              }}
              className={`px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                store === tab.id ? "kom-pill-active" : "kom-text-muted hover:kom-text"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Left: Store List */}
        <div className="lg:col-span-5 min-w-0 space-y-3">
          {filtered.map((ext) => {
            const isSelected = activeExt.id === ext.id;
            return (
              <button
                key={ext.id}
                type="button"
                onClick={() => {
                  setSelectedId(ext.id);
                  setRunningExt(null);
                }}
                className={`w-full text-left rounded-[20px] p-3.5 sm:p-4 border transition-all cursor-pointer min-w-0 ${
                  isSelected
                    ? "kom-card-tonal border-[var(--kom-primary)]"
                    : "kom-card kom-border hover:border-[var(--kom-primary)]/50"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold kom-text break-words">{ext.name}</div>
                    <div className="text-xs font-mono kom-text-primary mt-0.5">{ext.author}</div>
                  </div>
                  <CompatBadge level={ext.compat} />
                </div>
                <p className="text-xs kom-text-muted mt-2 leading-relaxed">{ext.description}</p>
              </button>
            );
          })}
        </div>

        {/* Right: Compatibility Inspector OR Live Running Compose Runtime */}
        <div className="lg:col-span-7 min-w-0 rounded-[22px] sm:rounded-[24px] p-4 sm:p-5 kom-card border kom-border min-h-[300px] sm:min-h-[320px] flex flex-col justify-between relative overflow-hidden">
          <AnimatePresence mode="wait">
            {runningExt ? (
              <m.div
                key="runtime"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-4 flex-1 flex flex-col"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b kom-border">
                  <button
                    type="button"
                    onClick={() => {
                      setRunningExt(null);
                      setExtFilter("");
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium kom-text-muted hover:kom-text cursor-pointer"
                  >
                    <ArrowLeft size={14} />
                    <span>Back to Analyzer</span>
                  </button>
                  <span className="text-[10px] sm:text-[11px] font-mono kom-chip-primary px-2.5 py-0.5 rounded-full break-all sm:break-normal">
                    RaycastComposeRenderer.kt · Live NodeTree
                  </span>
                </div>

                <div className="space-y-3 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-bold kom-text break-words">
                      {runningExt.sampleComponent.viewTitle}
                    </div>
                    <span className="text-[10px] font-mono kom-text-muted">QuickJS · Compose</span>
                  </div>

                  <input
                    type="text"
                    value={extFilter}
                    onChange={(e) => setExtFilter(e.target.value)}
                    placeholder={runningExt.sampleComponent.searchPlaceholder}
                    className="w-full rounded-full px-3.5 py-2 text-xs kom-surface-high border kom-border kom-text placeholder:opacity-50 focus:outline-none focus:border-[var(--kom-primary)]"
                  />

                  <div className="rounded-[18px] overflow-hidden border kom-border divide-y kom-divide">
                    {runningExt.sampleComponent.items
                      .filter(
                        (item) =>
                          !extFilter.trim() ||
                          item.title.toLowerCase().includes(extFilter.toLowerCase()) ||
                          item.subtitle.toLowerCase().includes(extFilter.toLowerCase()),
                      )
                      .map((item) => (
                        <button
                          key={item.title}
                          type="button"
                          onClick={() => triggerHud(item.actionMsg)}
                          className="w-full px-3 sm:px-3.5 py-2.5 flex items-start sm:items-center justify-between gap-2.5 text-left hover:bg-white/[0.04] transition-colors cursor-pointer"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold kom-text break-words">{item.title}</div>
                            <div className="text-[11px] kom-text-muted break-words mt-0.5">{item.subtitle}</div>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono kom-surface-high kom-text-muted shrink-0">
                            {item.accessory}
                          </span>
                        </button>
                      ))}
                  </div>
                </div>

                <AnimatePresence>
                  {hudMsg && (
                    <m.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="self-center px-3.5 py-1.5 rounded-full text-xs font-medium kom-pill-active shadow-md"
                    >
                      HUD · {hudMsg}
                    </m.div>
                  )}
                </AnimatePresence>
              </m.div>
            ) : (
              <m.div
                key={activeExt.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-5 flex-1 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b kom-border">
                    <div>
                      <div className="text-base font-bold kom-text">{activeExt.name}</div>
                      <div className="text-xs font-mono kom-text-muted">
                        Static scan · RaycastCompatibilityAnalyzer.kt
                      </div>
                    </div>
                    <CompatBadge level={activeExt.compat} />
                  </div>

                  {/* Detected runtime APIs */}
                  <div className="space-y-2">
                    <div className="text-[11px] font-mono uppercase tracking-wider kom-text-muted">
                      Detected Runtime Modules &amp; Bridges
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {activeExt.detectedApis.map((api) => (
                        <span
                          key={api}
                          className="px-2.5 py-1 rounded-lg text-xs font-mono kom-surface-high border kom-border kom-text"
                        >
                          {api}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Compatibility Report */}
                  <div className="space-y-2">
                    <div className="text-[11px] font-mono uppercase tracking-wider kom-text-muted">
                      Android Compatibility Verdict
                    </div>
                    <div className="rounded-2xl p-3.5 kom-surface-high border kom-border space-y-1.5">
                      {activeExt.issues.map((issue) => (
                        <p key={issue} className="text-xs kom-text leading-relaxed">
                          {issue}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t kom-border">
                  <div className="flex items-center gap-2 text-[11px] font-mono kom-text-muted">
                    <Cpu size={13} className="kom-text-primary" />
                    <span>QuickJS · 35+ Node polyfills · OkHttp async</span>
                  </div>
                  {activeExt.compat !== "INCOMPATIBLE" ? (
                    <button
                      type="button"
                      onClick={() => setRunningExt(activeExt)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold kom-pill-active cursor-pointer hover:brightness-110 transition-all"
                    >
                      <Play size={13} />
                      <span>Run in Compose Simulator</span>
                    </button>
                  ) : (
                    <span className="text-xs font-mono text-red-300">
                      Prevented before install — saves broken extensions
                    </span>
                  )}
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export function OnDeviceAssistantDemo() {
  const [activeId, setActiveId] = useState(ASSISTANT_DEMOS[0].id);
  const [copied, setCopied] = useState(false);

  const current = ASSISTANT_DEMOS.find((d) => d.id === activeId) ?? ASSISTANT_DEMOS[0];
  const Icon = current.icon;

  return (
    <div className="rounded-[24px] sm:rounded-[28px] p-4 sm:p-6 md:p-8 kom-surface border kom-border space-y-5 sm:space-y-6 min-w-0">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 min-w-0">
        <div className="space-y-1 min-w-0">
          <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-mono kom-text-amber">
            <ShieldCheck size={14} className="shrink-0" />
            <span>INTERACTIVE DEMO · 100% LOCAL ASSISTANT &amp; HEALTH CONNECT</span>
          </div>
          <h3 className="text-lg sm:text-xl md:text-2xl font-bold kom-text">
            Deterministic Tools, Routines &amp; Private Health Queries
          </h3>
          <p className="text-xs sm:text-sm kom-text-muted max-w-2xl leading-relaxed break-words">
            Komorebi&apos;s <code className="font-mono text-[11px] sm:text-xs kom-text-primary break-all sm:break-normal">AssistantToolRegistry</code> matches 16 native tool families in milliseconds — no cloud LLM required, and Health Connect data stays strictly on your phone.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Command buttons */}
        <div className="lg:col-span-5 min-w-0 flex flex-col gap-2">
          {ASSISTANT_DEMOS.map((item) => {
            const active = item.id === current.id;
            const ItemIcon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={`w-full text-left rounded-2xl px-3.5 sm:px-4 py-3 border flex items-center gap-3 transition-all cursor-pointer min-w-0 ${
                  active
                    ? "kom-card-tonal border-[var(--kom-primary)]"
                    : "kom-card kom-border hover:border-[var(--kom-primary)]/50"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    active ? "kom-pill-active" : "kom-icon-badge"
                  }`}
                >
                  <ItemIcon size={15} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-mono kom-text break-words">&quot;{item.prompt}&quot;</div>
                  <div className="text-[11px] kom-text-muted break-words mt-0.5">{item.tool}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Live execution trace + result card */}
        <div className="lg:col-span-7 min-w-0 rounded-[22px] sm:rounded-[24px] p-4 sm:p-5 md:p-6 kom-card border kom-border flex flex-col justify-between gap-5">
          <AnimatePresence mode="wait">
            <m.div
              key={current.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-4 min-w-0"
            >
              <div className="flex flex-wrap items-start justify-between gap-2.5">
                <div className="inline-flex items-start gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-2xl kom-icon-badge flex items-center justify-center shrink-0">
                    <Icon size={20} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-base sm:text-lg font-bold kom-text leading-snug break-words">
                      {current.headline}
                    </div>
                    <div className="text-xs font-mono kom-text-muted break-words mt-0.5">
                      {current.engine}
                    </div>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-medium kom-chip-primary shrink-0">
                  {current.badge}
                </span>
              </div>

              <div className="rounded-2xl p-3.5 sm:p-4 kom-surface-high border kom-border space-y-2 min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-mono kom-text-primary break-words">
                  <Terminal size={12} className="shrink-0" />
                  <span className="break-all sm:break-words">Execution Trace · {current.tool}</span>
                </div>
                <ul className="space-y-1.5">
                  {current.details.map((line) => (
                    <li key={line} className="text-xs kom-text leading-relaxed flex gap-2 min-w-0">
                      <span className="kom-text-amber font-mono shrink-0">→</span>
                      <span className="break-words [overflow-wrap:anywhere]">{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </m.div>
          </AnimatePresence>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t kom-border text-xs kom-text-muted">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
              <Layers size={12} className="kom-text-primary" />
              FuzzySearchUtil score · 0 network requests
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(current.headline).catch(() => {});
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1400);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full kom-surface-high border kom-border hover:kom-text cursor-pointer"
            >
              {copied ? <Check size={12} className="kom-text-primary" /> : <Copy size={12} />}
              <span>{copied ? "Copied result" : "Copy output"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BuildFromSourceSnippet() {
  const [copied, setCopied] = useState(false);
  const cmd = `git clone https://github.com/aislingheart/komorebi.git
cd komorebi
./gradlew :app:assembleDebug
./gradlew :app:testDebugUnitTest`;

  return (
    <div className="rounded-[22px] sm:rounded-[24px] p-4 sm:p-5 kom-card border kom-border space-y-3 min-w-0 max-w-full">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-mono kom-text-muted flex items-center gap-2 min-w-0">
          <Terminal size={14} className="kom-text-primary shrink-0" />
          <span className="break-words">Build from source (JDK 21 + Android SDK)</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(cmd).catch(() => {});
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1600);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium kom-surface-high border kom-border kom-text hover:border-[var(--kom-primary)] cursor-pointer"
          >
            {copied ? <Check size={12} className="kom-text-primary" /> : <Copy size={12} />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
          <a
            href="https://github.com/aislingheart/komorebi"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium kom-chip-primary"
          >
            <span>Repo</span>
            <ExternalLink size={11} />
          </a>
        </div>
      </div>
      <pre className="p-3.5 sm:p-4 rounded-2xl kom-surface-high border kom-border text-[11px] sm:text-xs font-mono kom-text overflow-x-auto max-w-full leading-relaxed">
        <code>{cmd}</code>
      </pre>
    </div>
  );
}

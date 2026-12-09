import React, { useMemo, useState, useRef } from "react";
import { m, AnimatePresence } from "motion/react";
import {
  Search, Mic, X, Calculator, Copy, Check, Wifi, Bluetooth, Sun, Volume2,
  Music, Play, Pause, SkipForward, Image as ImageIcon, FileText, Terminal,
  Clipboard, Sparkles, Globe, Clock, KeyRound, Sliders, Layers, LayoutGrid,
  Zap, HeartPulse, Smartphone, FolderOpen,
} from "lucide-react";

type DisplayMode = "sectioned" | "flat" | "now";

interface SimResult {
  id: string;
  section: string;
  chip: string;
  title: string;
  subtitle: string;
  badge?: string;
  copyValue?: string;
  accent?: "primary" | "amber" | "media" | "health";
  kind: "calc" | "media" | "toggle" | "slider" | "photo" | "doc" | "tool" | "app" | "health" | "web";
  toggleKey?: "wifi" | "bluetooth" | "dnd";
  sliderKey?: "brightness" | "volume";
  actionLabel?: string;
}

const CURRENCY_RATES_FROM_USD: Record<string, { rate: number; symbol: string }> = {
  USD: { rate: 1, symbol: "$" },
  EUR: { rate: 0.9107, symbol: "€" },
  GBP: { rate: 0.784, symbol: "£" },
  JPY: { rate: 151.4, symbol: "¥" },
  CAD: { rate: 1.385, symbol: "CA$" },
  AUD: { rate: 1.525, symbol: "A$" },
  CHF: { rate: 0.878, symbol: "CHF " },
};

const TIMEZONES: Record<string, { label: string; tz: string }> = {
  tokyo: { label: "Tokyo, Japan", tz: "Asia/Tokyo" },
  dublin: { label: "Dublin, Ireland", tz: "Europe/Dublin" },
  limerick: { label: "Limerick, Ireland", tz: "Europe/Dublin" },
  london: { label: "London, UK", tz: "Europe/London" },
  "new york": { label: "New York, USA", tz: "America/New_York" },
  nyc: { label: "New York, USA", tz: "America/New_York" },
  sf: { label: "San Francisco, USA", tz: "America/Los_Angeles" },
  sydney: { label: "Sydney, Australia", tz: "Australia/Sydney" },
  utc: { label: "UTC", tz: "UTC" },
};

function safeEvalMath(expr: string): number | null {
  const cleaned = expr
    .toLowerCase()
    .replace(/\bpi\b/g, String(Math.PI))
    .replace(/\be\b/g, String(Math.E))
    .replace(/\bsqrt\s*\(/g, "Math.sqrt(")
    .replace(/\bsin\s*\(/g, "Math.sin(")
    .replace(/\bcos\s*\(/g, "Math.cos(")
    .replace(/\btan\s*\(/g, "Math.tan(")
    .replace(/\blog\s*\(/g, "Math.log10(")
    .replace(/\bln\s*\(/g, "Math.log(")
    .replace(/\babs\s*\(/g, "Math.abs(")
    .replace(/\^/g, "**");

  // Strict whitelist before evaluation
  if (!/^[0-9+\-*/().,\sMathsqrtcinoablg**]+$/.test(cleaned)) return null;
  if (!/[+\-*/()]|Math\./.test(cleaned)) return null;
  try {
    // eslint-disable-next-line no-new-func
    const val = Function(`"use strict"; return (${cleaned});`)();
    if (typeof val === "number" && Number.isFinite(val)) return val;
  } catch {
    return null;
  }
  return null;
}

function evaluateQuery(raw: string): SimResult | null {
  const q = raw.trim();
  if (!q) return null;

  // 1. Currency conversion: e.g. "250 usd to eur"
  const currMatch = q.match(/^(\d+(?:\.\d+)?)\s*([a-z]{3})\s+(?:to|in)\s+([a-z]{3})$/i);
  if (currMatch) {
    const amount = parseFloat(currMatch[1]);
    const from = currMatch[2].toUpperCase();
    const to = currMatch[3].toUpperCase();
    if (CURRENCY_RATES_FROM_USD[from] && CURRENCY_RATES_FROM_USD[to]) {
      const inUsd = amount / CURRENCY_RATES_FROM_USD[from].rate;
      const converted = inUsd * CURRENCY_RATES_FROM_USD[to].rate;
      const unitRate = CURRENCY_RATES_FROM_USD[to].rate / CURRENCY_RATES_FROM_USD[from].rate;
      const sym = CURRENCY_RATES_FROM_USD[to].symbol;
      const formatted = `${sym}${converted.toLocaleString("en-US", {
        minimumFractionDigits: to === "JPY" ? 0 : 2,
        maximumFractionDigits: to === "JPY" ? 0 : 2,
      })} ${to}`;
      return {
        id: "calc-currency",
        section: "Currency",
        chip: "Calc",
        title: formatted,
        subtitle: `${amount} ${from} to ${to} · 1 ${from} = ${unitRate.toFixed(4)} ${to} · Cached live rate`,
        copyValue: converted.toFixed(2),
        actionLabel: "Copy",
        accent: "primary",
        kind: "calc",
      };
    }
  }

  // 2. Unit conversion: km/mi, c/f, kg/lb, gb/mb
  const unitMatch = q.match(/^(-?\d+(?:\.\d+)?)\s*(km|mi|miles|c|f|kg|lb|lbs|gb|mb)\s+(?:to|in)\s+(km|mi|miles|c|f|kg|lb|lbs|gb|mb)$/i);
  if (unitMatch) {
    const v = parseFloat(unitMatch[1]);
    const from = unitMatch[2].toLowerCase();
    const to = unitMatch[3].toLowerCase();
    let out: number | null = null;
    let unitLabel = to;
    if (from === "km" && (to === "mi" || to === "miles")) { out = v * 0.621371; unitLabel = "mi"; }
    else if ((from === "mi" || from === "miles") && to === "km") { out = v / 0.621371; unitLabel = "km"; }
    else if (from === "c" && to === "f") { out = v * 9 / 5 + 32; unitLabel = "°F"; }
    else if (from === "f" && to === "c") { out = (v - 32) * 5 / 9; unitLabel = "°C"; }
    else if (from === "kg" && (to === "lb" || to === "lbs")) { out = v * 2.20462; unitLabel = "lbs"; }
    else if ((from === "lb" || from === "lbs") && to === "kg") { out = v / 2.20462; unitLabel = "kg"; }
    else if (from === "gb" && to === "mb") { out = v * 1024; unitLabel = "MB"; }
    else if (from === "mb" && to === "gb") { out = v / 1024; unitLabel = "GB"; }
    if (out !== null) {
      const formatted = `${Number(out.toFixed(2)).toLocaleString()} ${unitLabel}`;
      return {
        id: "calc-unit",
        section: "Unit Converter",
        chip: "Calc",
        title: formatted,
        subtitle: `${v} ${from} → ${formatted} · On-device LauncherCalculator`,
        copyValue: formatted,
        actionLabel: "Copy",
        accent: "primary",
        kind: "calc",
      };
    }
  }

  // 3. Timezone query
  const tzMatch = q.match(/^(?:time in\s+)?(tokyo|dublin|limerick|london|new york|nyc|sf|sydney|utc)(?:\s+time)?$/i);
  if (tzMatch) {
    const entry = TIMEZONES[tzMatch[1].toLowerCase()];
    if (entry) {
      const now = new Date();
      const timeStr = new Intl.DateTimeFormat("en-GB", {
        timeZone: entry.tz,
        hour: "2-digit",
        minute: "2-digit",
        weekday: "short",
        day: "numeric",
        month: "short",
      }).format(now);
      return {
        id: "calc-tz",
        section: "World Clock",
        chip: "Calc",
        title: timeStr,
        subtitle: `${entry.label} (${entry.tz})`,
        copyValue: timeStr,
        actionLabel: "Copy",
        accent: "amber",
        kind: "calc",
      };
    }
  }

  // 4. Math expression
  const mathVal = safeEvalMath(q);
  if (mathVal !== null) {
    const formatted = Number.isInteger(mathVal)
      ? mathVal.toLocaleString("en-US")
      : Number(mathVal.toFixed(6)).toLocaleString("en-US", { maximumFractionDigits: 6 });
    return {
      id: "calc-math",
      section: "Calculator",
      chip: "Calc",
      title: `= ${formatted}`,
      subtitle: `${q} · Evaluated live on-device`,
      copyValue: String(mathVal),
      actionLabel: "Copy",
      accent: "primary",
      kind: "calc",
    };
  }

  return null;
}

const PRESET_QUERIES = [
  { label: "250 usd to eur", query: "250 usd to eur" },
  { label: "play night dancer on spotify", query: "play night dancer on spotify" },
  { label: "sqrt(144) * pi", query: "sqrt(144) * pi" },
  { label: "sunset beach", query: "sunset beach" },
  { label: "invoice pdf", query: "invoice pdf" },
  { label: "wifi & brightness", query: "wifi brightness" },
  { label: "health steps", query: "health steps" },
  { label: "uuid", query: "uuid" },
  { label: "tokyo time", query: "tokyo time" },
];

const CORE_TOOLS: SimResult[] = [
  {
    id: "tool-clipboard",
    section: "Core Tools & Commands",
    chip: "Tool",
    title: "Clipboard History",
    subtitle: "Browse, pin, and paste recent copied items",
    badge: "Tool",
    kind: "tool",
  },
  {
    id: "tool-quicklinks",
    section: "Core Tools & Commands",
    chip: "Tool",
    title: "Quicklinks",
    subtitle: "Search, launch, and manage parameterized web shortcuts",
    badge: "Tool",
    kind: "tool",
  },
  {
    id: "tool-snippets",
    section: "Core Tools & Commands",
    chip: "Tool",
    title: "Dynamic Snippets",
    subtitle: "Expand reusable text templates with {date} & {clipboard}",
    badge: "Tool",
    kind: "tool",
  },
  {
    id: "tool-speedtest",
    section: "Core Tools & Commands",
    chip: "Tool",
    title: "Internet Speed Test",
    subtitle: "Measure latency, download & upload right in the overlay",
    badge: "Tool",
    kind: "tool",
  },
];

interface WaveOrigin {
  id: number;
  x: number;
  y: number;
}

export default function KomorebiInteractiveDemo() {
  const [query, setQuery] = useState("250 usd to eur");
  const [displayMode, setDisplayMode] = useState<DisplayMode>("sectioned");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [toggles, setToggles] = useState({ wifi: true, bluetooth: true, dnd: false });
  const [sliders, setSliders] = useState({ brightness: 74, volume: 60 });
  const [generatedUuid, setGeneratedUuid] = useState("9f4c2a7e-6b1d-4e8a-9c3f-5a1e0b8d7421");
  const [waves, setWaves] = useState<WaveOrigin[]>([]);
  const phoneRef = useRef<HTMLDivElement>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const triggerRipple = (e?: React.MouseEvent<HTMLElement>) => {
    const rect = phoneRef.current?.getBoundingClientRect();
    let x = 170;
    let y = 520;
    if (e && rect) {
      x = Math.max(24, Math.min(rect.width - 24, e.clientX - rect.left));
      y = Math.max(24, Math.min(rect.height - 24, e.clientY - rect.top));
    }
    const id = Date.now();
    setWaves((prev) => [...prev.slice(-2), { id, x, y }]);
    window.setTimeout(() => {
      setWaves((prev) => prev.filter((w) => w.id !== id));
    }, 700);
  };

  const handleCopy = (id: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedId(id);
    showToast(`Copied "${value}" to clipboard`);
    window.setTimeout(() => setCopiedId((p) => (p === id ? null : p)), 1500);
  };

  const results = useMemo<SimResult[]>(() => {
    const q = query.trim();
    if (!q) return CORE_TOOLS;

    const out: SimResult[] = [];
    const lower = q.toLowerCase();

    // Calculator / Currency / Unit / Timezone
    const calc = evaluateQuery(q);
    if (calc) out.push(calc);

    // Direct Media Playback parser (v0.13.1!)
    const playMatch = q.match(/^play\s+(.+?)(?:\s+on\s+([a-z0-9 ]+))?$/i);
    if (playMatch) {
      const track = playMatch[1].trim();
      const player = playMatch[2]?.trim() || "Spotify";
      out.push({
        id: "media-play",
        section: "Direct Media Playback",
        chip: "Command",
        title: `Play "${track}" on ${player}`,
        subtitle: `Dispatches MediaController.playFromSearch + EXTRA_MEDIA_TITLE directly`,
        actionLabel: "Play now",
        accent: "media",
        kind: "media",
      });
    }

    // Inline Controls: Wi-Fi / Bluetooth / Brightness / Volume
    if (/(wifi|wi-fi|bluetooth|dnd|setting|toggle|brightness|volume)/i.test(lower)) {
      if (/(wifi|wi-fi|setting|toggle)/i.test(lower)) {
        out.push({
          id: "setting-wifi",
          section: "System Settings",
          chip: "Setting",
          title: "Wi-Fi",
          subtitle: toggles.wifi ? "Connected · HomeLab-5GHz (Shizuku inline toggle)" : "Off · Tap to enable",
          kind: "toggle",
          toggleKey: "wifi",
        });
      }
      if (/(bluetooth|setting|toggle)/i.test(lower)) {
        out.push({
          id: "setting-bt",
          section: "System Settings",
          chip: "Setting",
          title: "Bluetooth",
          subtitle: toggles.bluetooth ? "On · Pixel Buds Pro connected" : "Off",
          kind: "toggle",
          toggleKey: "bluetooth",
        });
      }
      if (/(brightness|wifi|setting)/i.test(lower)) {
        out.push({
          id: "setting-bright",
          section: "System Settings",
          chip: "Setting",
          title: "Display Brightness",
          subtitle: `${sliders.brightness}% · Inline AudioDisplayTool slider`,
          kind: "slider",
          sliderKey: "brightness",
        });
      }
      if (/(volume|audio|setting)/i.test(lower)) {
        out.push({
          id: "setting-vol",
          section: "System Settings",
          chip: "Setting",
          title: "Media Volume",
          subtitle: `${sliders.volume}% · Stream MUSIC`,
          kind: "slider",
          sliderKey: "volume",
        });
      }
    }

    // Offline ML Kit Neural Photo Search
    if (/(sunset|beach|cat|photo|receipt|milo|dog|ocean|sky)/i.test(lower)) {
      out.push({
        id: "photo-1",
        section: "Photos · ML Kit Neural Vision (Offline)",
        chip: "Photo",
        title: "IMG_20260814_2041.jpg · Lahinch Beach",
        subtitle: "Labels: Sunset (0.94), Beach (0.91), Sky (0.88) · 256-dim vector match",
        badge: "94% match",
        accent: "amber",
        kind: "photo",
      });
      out.push({
        id: "photo-2",
        section: "Photos · ML Kit Neural Vision (Offline)",
        chip: "Photo",
        title: "PXL_20260729_2103.jpg · Doolin Pier",
        subtitle: "Labels: Coast (0.87), Golden hour (0.82) · Indexed on-device",
        badge: "87% match",
        accent: "amber",
        kind: "photo",
      });
    }

    // Whole-Device Document Content Search (v0.13.1!)
    if (/(invoice|pdf|doc|notes|resume|cv|contract|nginx|config|md)/i.test(lower)) {
      out.push({
        id: "doc-1",
        section: "Documents · Whole-Device Index",
        chip: "Doc",
        title: "2026-Q4-hosting-invoice.pdf",
        subtitle: "/Documents/Finance · Matched via 3-page ML Kit PDF OCR",
        badge: "PDF",
        kind: "doc",
      });
      out.push({
        id: "doc-2",
        section: "Documents · Whole-Device Index",
        chip: "Doc",
        title: "homelab-nginx-subpath.md",
        subtitle: "/Documents/Notes · Full-text match in /storage/emulated/0",
        badge: "MD",
        kind: "doc",
      });
    }

    // Private Health Connect queries
    if (/(health|step|sleep|heart|weight|workout)/i.test(lower)) {
      out.push({
        id: "health-steps",
        section: "Health Connect · On-Device Only",
        chip: "Health",
        title: "8,420 steps today",
        subtitle: "6.3 km · 7h 24m sleep last night · Resting HR 61 bpm · Zero cloud sync",
        badge: "Local",
        accent: "health",
        kind: "health",
      });
    }

    // Generators: UUID / Password / ISO-8601
    if (/(uuid|guid|pass|token|iso)/i.test(lower)) {
      out.push({
        id: "gen-uuid",
        section: "Quick Utilities",
        chip: "Tool",
        title: generatedUuid,
        subtitle: "UUID v4 · Tap Copy or regenerate via SecureRandom",
        copyValue: generatedUuid,
        actionLabel: "Copy",
        accent: "primary",
        kind: "tool",
      });
    }

    // Core tool fuzzy match
    CORE_TOOLS.forEach((tool) => {
      if (
        tool.title.toLowerCase().includes(lower) ||
        tool.subtitle.toLowerCase().includes(lower)
      ) {
        out.push(tool);
      }
    });

    // Always append web search fallback like Komorebi does
    out.push({
      id: "web-fallback",
      section: "Web",
      chip: "Web",
      title: `Search web for "${q}"`,
      subtitle: "Open in configured search engine or Quicklink",
      kind: "web",
    });

    return out;
  }, [query, toggles, sliders, generatedUuid]);

  // Group results by section when in sectioned mode
  const groupedSections = useMemo(() => {
    const map = new Map<string, SimResult[]>();
    results.forEach((r) => {
      const list = map.get(r.section) ?? [];
      list.push(r);
      map.set(r.section, list);
    });
    return Array.from(map.entries());
  }, [results]);

  return (
    <div className="space-y-3.5 sm:space-y-4 min-w-0">
      {/* Mode & Preset Controls above phone */}
      <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
        <div
          className="inline-flex flex-wrap justify-center p-1 rounded-2xl sm:rounded-full border kom-border kom-surface-high text-[11px] sm:text-xs font-medium max-w-full"
          role="tablist"
          aria-label="Komorebi layout mode"
        >
          {([
            { id: "sectioned", label: "Sectioned", icon: Layers },
            { id: "flat", label: "Flat Chips", icon: Sliders },
            { id: "now", label: "Now Mode", icon: LayoutGrid },
          ] as const).map((tab) => {
            const active = displayMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setDisplayMode(tab.id);
                  if (tab.id === "now") setQuery("");
                }}
                className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                  active ? "kom-pill-active shadow-sm" : "kom-text-muted hover:kom-text"
                }`}
              >
                <tab.icon size={12} className="shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={(e) => {
            triggerRipple(e);
            showToast("AGSL liquid-light wave reveal triggered (560ms)");
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-medium kom-chip-amber transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
        >
          <Sparkles size={12} className="shrink-0" />
          <span>Trigger AGSL Wave</span>
        </button>
      </div>

      {/* Pixel-style interactive Android Phone Frame */}
      <div
        ref={phoneRef}
        onClick={(e) => {
          // Clicking the frame background triggers an origin wave pulse
          if ((e.target as HTMLElement).dataset.waveBackdrop === "true") {
            triggerRipple(e);
          }
        }}
        data-wave-backdrop="true"
        className="relative mx-auto w-full max-w-full sm:max-w-[390px] rounded-[1.75rem] sm:rounded-[2.25rem] p-2 sm:p-3 border-2 kom-phone-shell shadow-2xl overflow-hidden select-none"
      >
        {/* Origin-aware AGSL-inspired liquid light wave overlay */}
        <AnimatePresence>
          {waves.map((w) => (
            <React.Fragment key={w.id}>
              <m.span
                initial={{ scale: 0, opacity: 0.55 }}
                animate={{ scale: 14, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
                style={{ left: w.x - 24, top: w.y - 24 }}
                className="pointer-events-none absolute z-30 w-12 h-12 rounded-full border-2 border-[var(--kom-primary)] bg-[radial-gradient(circle,var(--kom-primary-soft)_0%,transparent_70%)]"
              />
              <m.span
                initial={{ scale: 0, opacity: 0.4 }}
                animate={{ scale: 12, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.46, delay: 0.055, ease: [0.22, 1, 0.36, 1] }}
                style={{ left: w.x - 24, top: w.y - 24 }}
                className="pointer-events-none absolute z-30 w-12 h-12 rounded-full border border-[var(--kom-amber)]"
              />
            </React.Fragment>
          ))}
        </AnimatePresence>

        {/* Blurred wallpaper ambiance inside overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            background:
              "radial-gradient(circle at 22% 18%, var(--kom-wave-a) 0%, transparent 52%), radial-gradient(circle at 82% 76%, var(--kom-wave-b) 0%, transparent 50%)",
          }}
        />

        {/* Android Status Bar */}
        <div className="relative z-10 flex items-center justify-between px-4 pt-1 pb-3 text-[11px] font-medium kom-text-muted">
          <span>10:00</span>
          <div className="w-16 h-4 rounded-full bg-black/50 border border-white/10" aria-hidden="true" />
          <div className="flex items-center gap-1.5">
            <Wifi size={11} />
            <span>5G</span>
            <span className="inline-block w-4 h-2.5 rounded-[3px] border border-current relative">
              <span className="absolute inset-0.5 right-1 bg-current rounded-[1px]" />
            </span>
          </div>
        </div>

        {/* Overlay Content Area */}
        <div className="relative z-10 h-[430px] flex flex-col justify-between gap-3 px-1">
          <div className="flex-1 overflow-y-auto space-y-3 pr-0.5 kom-scroll">
            {displayMode === "now" && !query.trim() ? (
              /* Full-takeover Now Mode (v0.13.1) */
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-semibold kom-text-muted tracking-wide">
                    Now Mode · Zero-Query Hub
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full kom-chip-primary">
                    v0.13.1
                  </span>
                </div>

                {/* Full-width Now Playing card */}
                <div className="rounded-[20px] p-3.5 kom-card-tonal border kom-border space-y-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl kom-icon-badge flex items-center justify-center shrink-0">
                      <Music size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold kom-text truncate">
                        NIGHT DANCER
                      </div>
                      <div className="text-[11px] kom-text-muted truncate">
                        imase · Spotify · MediaController
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsPlaying((p) => !p);
                          showToast(isPlaying ? "Paused media session" : "Resumed playback");
                        }}
                        aria-label={isPlaying ? "Pause" : "Play"}
                        className="w-8 h-8 rounded-full kom-pill-active flex items-center justify-center cursor-pointer"
                      >
                        {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => showToast("Skipped to next track")}
                        aria-label="Next track"
                        className="w-8 h-8 rounded-full kom-surface-high flex items-center justify-center kom-text-muted hover:kom-text cursor-pointer"
                      >
                        <SkipForward size={13} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* On-Screen & Clipboard Smart Action Card */}
                <div className="rounded-[20px] p-3 kom-card border kom-border flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl kom-chip-amber flex items-center justify-center shrink-0">
                      <Clipboard size={14} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold kom-text truncate">
                        Clipboard · €227.69 EUR
                      </div>
                      <div className="text-[10px] kom-text-muted truncate">
                        Tap to pin or convert again
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy("now-clip", "€227.69 EUR")}
                    className="px-2.5 py-1 rounded-full text-[11px] font-medium kom-chip-primary cursor-pointer"
                  >
                    Pin
                  </button>
                </div>

                {/* 4-column Frequent Apps Grid */}
                <div className="space-y-1.5">
                  <div className="px-1 text-[11px] font-medium kom-text-muted">Frequent Apps</div>
                  <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                    {[
                      { name: "Spotify", icon: Music },
                      { name: "Files", icon: FolderOpen },
                      { name: "Photos", icon: ImageIcon },
                      { name: "Termux", icon: Terminal },
                    ].map((app) => (
                      <button
                        key={app.name}
                        type="button"
                        onClick={() => showToast(`Launched ${app.name} (context-ranked)`)}
                        className="rounded-2xl p-2 sm:p-2.5 kom-card border kom-border flex flex-col items-center gap-1.5 min-w-0 hover:border-[var(--kom-primary)] transition-colors cursor-pointer"
                      >
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl kom-icon-badge flex items-center justify-center shrink-0">
                          <app.icon size={15} />
                        </div>
                        <span className="text-[10px] kom-text-muted truncate w-full text-center">
                          {app.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 1-Tap Quick Routines */}
                <div className="space-y-1.5">
                  <div className="px-1 text-[11px] font-medium kom-text-muted">Quick Routines</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { label: "Focus Mode", detail: "DND + 40% bright" },
                      { label: "Morning Brief", detail: "Digest + Steps" },
                    ].map((routine) => (
                      <button
                        key={routine.label}
                        type="button"
                        onClick={() => showToast(`Executed routine: ${routine.label}`)}
                        className="rounded-2xl px-3 py-2.5 kom-card border kom-border text-left min-w-0 hover:border-[var(--kom-primary)] transition-colors cursor-pointer"
                      >
                        <div className="text-xs font-semibold kom-text flex items-center gap-1.5">
                          <Zap size={12} className="kom-text-amber shrink-0" />
                          <span>{routine.label}</span>
                        </div>
                        <div className="text-[10px] kom-text-muted mt-0.5">{routine.detail}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : displayMode === "flat" ? (
              /* Flat Results Mode with Source Chips (v0.13.1!) */
              <div className="space-y-1.5 pt-1">
                {results.map((item, idx) => (
                  <ResultRow
                    key={item.id}
                    item={item}
                    isTopTarget={idx === 0}
                    showSourceChip
                    copiedId={copiedId}
                    toggles={toggles}
                    sliders={sliders}
                    onCopy={handleCopy}
                    onToggle={(k) => {
                      setToggles((prev) => {
                        const next = !prev[k];
                        showToast(`${k.toUpperCase()} turned ${next ? "ON" : "OFF"}`);
                        return { ...prev, [k]: next };
                      });
                    }}
                    onSlide={(k, val) => setSliders((prev) => ({ ...prev, [k]: val }))}
                    onAction={(msg) => showToast(msg)}
                    onRegenerateUuid={() => {
                      const next = crypto.randomUUID ? crypto.randomUUID() : "e41f8c2a-3a90-4f7c-b190-88f4c102e9a2";
                      setGeneratedUuid(next);
                      showToast("Generated new UUID v4");
                    }}
                  />
                ))}
              </div>
            ) : (
              /* Sectioned Material 3 Expressive Grouped Cards */
              <div className="space-y-3 pt-1">
                {groupedSections.map(([sectionName, sectionItems], sIdx) => (
                  <div key={sectionName} className="space-y-1.5">
                    <div className="px-1.5 text-xs font-semibold kom-text-muted">
                      {sectionName}
                    </div>
                    <div className="rounded-[20px] overflow-hidden border kom-border divide-y kom-divide kom-card">
                      {sectionItems.map((item, iIdx) => (
                        <ResultRow
                          key={item.id}
                          item={item}
                          isTopTarget={sIdx === 0 && iIdx === 0 && Boolean(query.trim())}
                          showSourceChip={false}
                          grouped
                          copiedId={copiedId}
                          toggles={toggles}
                          sliders={sliders}
                          onCopy={handleCopy}
                          onToggle={(k) => {
                            setToggles((prev) => {
                              const next = !prev[k];
                              showToast(`${k.toUpperCase()} turned ${next ? "ON" : "OFF"}`);
                              return { ...prev, [k]: next };
                            });
                          }}
                          onSlide={(k, val) => setSliders((prev) => ({ ...prev, [k]: val }))}
                          onAction={(msg) => showToast(msg)}
                          onRegenerateUuid={() => {
                            const next = crypto.randomUUID ? crypto.randomUUID() : "e41f8c2a-3a90-4f7c-b190-88f4c102e9a2";
                            setGeneratedUuid(next);
                            showToast("Generated new UUID v4");
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Toast HUD inside phone */}
          <AnimatePresence>
            {toast && (
              <m.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                className="mx-auto px-3 py-1.5 rounded-2xl text-[11px] font-medium kom-pill-active shadow-lg text-center max-w-[94%] leading-snug break-words"
              >
                {toast}
              </m.div>
            )}
          </AnimatePresence>

          {/* Bottom Material 3 Search Pill (exact Komorebi bottom-anchored ergonomics) */}
          <div className="rounded-full px-4 py-2.5 kom-search-pill border kom-border flex items-center gap-2.5 shadow-lg">
            <Search size={16} className="kom-text-primary shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (displayMode === "now" && e.target.value.trim()) {
                  setDisplayMode("sectioned");
                }
              }}
              placeholder="Search anything..."
              aria-label="Komorebi interactive command palette input"
              className="flex-1 bg-transparent text-sm kom-text placeholder:opacity-50 focus:outline-none min-w-0"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="p-1 rounded-full kom-text-muted hover:kom-text cursor-pointer"
              >
                <X size={15} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setQuery("play night dancer on spotify");
                  showToast("On-device SpeechRecognizer active");
                }}
                aria-label="Voice search demo"
                className="p-1 rounded-full kom-text-muted hover:kom-text cursor-pointer"
              >
                <Mic size={15} />
              </button>
            )}
          </div>
        </div>

        {/* Android Gesture Pill */}
        <div className="relative z-10 flex justify-center pt-3 pb-0.5">
          <div className="w-28 h-1 rounded-full bg-current opacity-25" />
        </div>
      </div>

      {/* Quick-try preset chips below phone */}
      <div className="space-y-2">
        <div className="text-[11px] font-mono kom-text-muted text-center">
          try typing math, currency, units, or tap a preset:
        </div>
        <div className="flex flex-wrap justify-center gap-1.5">
          {PRESET_QUERIES.map((preset) => {
            const active = query.toLowerCase() === preset.query.toLowerCase();
            return (
              <button
                key={preset.query}
                type="button"
                onClick={(e) => {
                  setQuery(preset.query);
                  if (displayMode === "now") setDisplayMode("sectioned");
                  triggerRipple(e);
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-mono border transition-all cursor-pointer ${
                  active
                    ? "kom-pill-active border-transparent"
                    : "kom-surface border kom-border kom-text-muted hover:border-[var(--kom-primary)] hover:kom-text"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ResultIcon({ kind }: { kind: SimResult["kind"] }) {
  switch (kind) {
    case "calc": return <Calculator size={16} />;
    case "media": return <Music size={16} />;
    case "toggle": return <Wifi size={16} />;
    case "slider": return <Sun size={16} />;
    case "photo": return <ImageIcon size={16} />;
    case "doc": return <FileText size={16} />;
    case "health": return <HeartPulse size={16} />;
    case "web": return <Globe size={16} />;
    case "app": return <Smartphone size={16} />;
    default: return <KeyRound size={16} />;
  }
}

function ResultRow({
  item,
  isTopTarget,
  showSourceChip,
  grouped = false,
  copiedId,
  toggles,
  sliders,
  onCopy,
  onToggle,
  onSlide,
  onAction,
  onRegenerateUuid,
}: {
  item: SimResult;
  isTopTarget: boolean;
  showSourceChip: boolean;
  grouped?: boolean;
  copiedId: string | null;
  toggles: { wifi: boolean; bluetooth: boolean; dnd: boolean };
  sliders: { brightness: number; volume: number };
  onCopy: (id: string, val: string) => void;
  onToggle: (key: "wifi" | "bluetooth" | "dnd") => void;
  onSlide: (key: "brightness" | "volume", val: number) => void;
  onAction: (msg: string) => void;
  onRegenerateUuid: () => void;
}) {
  const isCopied = copiedId === item.id;

  return (
    <div
      className={`px-3 sm:px-3.5 py-2.5 sm:py-3 transition-colors ${
        grouped
          ? isTopTarget
            ? "kom-row-highlight"
            : ""
          : `rounded-[18px] border kom-border ${isTopTarget ? "kom-row-highlight" : "kom-card"}`
      }`}
    >
      <div className="flex items-start sm:items-center gap-2.5 sm:gap-3">
        <div
          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 ${
            item.accent === "amber"
              ? "kom-chip-amber"
              : item.accent === "health"
              ? "kom-chip-primary"
              : "kom-icon-badge"
          }`}
        >
          {item.toggleKey === "bluetooth" ? (
            <Bluetooth size={15} />
          ) : item.sliderKey === "volume" ? (
            <Volume2 size={15} />
          ) : item.id === "calc-tz" ? (
            <Clock size={15} />
          ) : (
            <ResultIcon kind={item.kind} />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`break-words leading-snug ${
                item.kind === "calc" ? "text-sm font-bold kom-text" : "text-xs font-semibold kom-text"
              }`}
            >
              {item.title}
            </span>
            {showSourceChip && (
              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono kom-chip-primary shrink-0">
                {item.chip}
              </span>
            )}
          </div>
          <div className="text-[11px] kom-text-muted leading-snug line-clamp-2 break-words mt-0.5">
            {item.subtitle}
          </div>
        </div>

        {/* Right-side interactive controls */}
        {item.copyValue && (
          <div className="flex items-center gap-1 shrink-0">
            {item.id === "gen-uuid" && (
              <button
                type="button"
                onClick={onRegenerateUuid}
                className="px-2 py-1 rounded-full text-[10px] font-medium kom-surface-high kom-text-muted hover:kom-text cursor-pointer"
              >
                New
              </button>
            )}
            <button
              type="button"
              onClick={() => onCopy(item.id, item.copyValue!)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium kom-pill-active cursor-pointer"
            >
              {isCopied ? <Check size={11} /> : <Copy size={11} />}
              <span>{isCopied ? "Copied" : item.actionLabel ?? "Copy"}</span>
            </button>
          </div>
        )}

        {item.kind === "media" && (
          <button
            type="button"
            onClick={() => onAction(`Playing via MediaController.playFromSearch`)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium kom-pill-active shrink-0 cursor-pointer"
          >
            <Play size={11} />
            <span>Play</span>
          </button>
        )}

        {item.toggleKey && (
          <button
            type="button"
            role="switch"
            aria-checked={toggles[item.toggleKey]}
            onClick={() => onToggle(item.toggleKey!)}
            className={`w-10 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
              toggles[item.toggleKey] ? "bg-[var(--kom-primary)]" : "kom-surface-high border kom-border"
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full transition-transform ${
                toggles[item.toggleKey]
                  ? "translate-x-4 bg-[var(--kom-on-primary)]"
                  : "translate-x-0 bg-current opacity-50"
              }`}
            />
          </button>
        )}

        {!item.copyValue && item.kind !== "media" && !item.toggleKey && !item.sliderKey && item.badge && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium kom-surface-high kom-text-muted shrink-0">
            {item.badge}
          </span>
        )}
      </div>

      {/* Inline Material 3 Slider */}
      {item.sliderKey && (
        <div className="mt-2.5 flex items-center gap-2.5 pl-1 sm:pl-12">
          <input
            type="range"
            min={5}
            max={100}
            value={sliders[item.sliderKey]}
            onChange={(e) => onSlide(item.sliderKey!, Number(e.target.value))}
            aria-label={item.title}
            className="w-full accent-[var(--kom-primary)] h-1.5 cursor-pointer"
          />
          <span className="text-[11px] font-mono kom-text-muted w-8 text-right shrink-0">
            {sliders[item.sliderKey]}%
          </span>
        </div>
      )}
    </div>
  );
}

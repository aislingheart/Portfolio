import { useEffect, useState } from "react";
import { m, AnimatePresence } from "motion/react";
import { X, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";

import searchOverlayImg from "../../assets/komorebi/search-overlay.webp";
import searchCalculatorImg from "../../assets/komorebi/search-calculator.webp";
import extensionsStoreImg from "../../assets/komorebi/extensions-store.webp";
import settingsImg from "../../assets/komorebi/settings.webp";
import searchSettingsImg from "../../assets/komorebi/search-settings.webp";

export interface KomorebiScreenshot {
  src: string;
  title: string;
  tag: string;
  caption: string;
  alt: string;
}

const SCREENSHOTS: KomorebiScreenshot[] = [
  {
    src: searchOverlayImg,
    title: "Universal Command Palette",
    tag: "Overlay",
    caption:
      "Floating bottom-anchored search bar over your current app with core tools, clipboard history, quicklinks, snippets, emoji picker, and internet speed test.",
    alt: "Komorebi universal command palette overlay showing core tools and bottom search bar",
  },
  {
    src: searchCalculatorImg,
    title: "Live Calculator & Currency",
    tag: "Calculator",
    caption:
      "Instant currency conversion (`250 usd to eur`), math expressions, units, and world clocks with cached live exchange rates and 1-tap Copy.",
    alt: "Komorebi live calculator and currency converter showing 250 USD converted to 227.69 EUR",
  },
  {
    src: extensionsStoreImg,
    title: "Raycast & Vicinae Store",
    tag: "Extensions",
    caption:
      "Browse Raycast Store, Vicinae Store, and Komorebi extensions directly on Android with automated Full / Partial Support compatibility badges.",
    alt: "Komorebi Extensions and Store screen showing Raycast Store, Vicinae Store, and compatibility badges",
  },
  {
    src: settingsImg,
    title: "Material 3 Expressive Settings",
    tag: "Design",
    caption:
      "Clean Pixel-inspired workspace with quick status pills, quicklinks manager, extensions hub, semantic photo index counter, and built-in GitHub updater.",
    alt: "Komorebi Settings screen styled in Material 3 Expressive with workspace and update sections",
  },
  {
    src: searchSettingsImg,
    title: "Activation, Gestures & Voice",
    tag: "Triggers",
    caption:
      "Configure the home-screen widget, Universal Search Gesture (Accessibility), overlay blur mode, and on-device speech recognizer.",
    alt: "Komorebi Search and Launcher Settings screen showing widget, universal search gesture, overlay, and voice options",
  },
];

export default function KomorebiScreenshots() {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  useEffect(() => {
    if (selectedIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedIdx(null);
      else if (e.key === "ArrowRight")
        setSelectedIdx((i) => (i === null ? null : (i + 1) % SCREENSHOTS.length));
      else if (e.key === "ArrowLeft")
        setSelectedIdx((i) =>
          i === null ? null : (i - 1 + SCREENSHOTS.length) % SCREENSHOTS.length,
        );
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedIdx]);

  const activeShot = selectedIdx !== null ? SCREENSHOTS[selectedIdx] : null;

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
        {SCREENSHOTS.map((shot, idx) => (
          <m.figure
            key={shot.title}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.25 }}
            className="rounded-[22px] sm:rounded-[24px] p-3 kom-card border kom-border flex flex-col gap-3 group max-w-[300px] mx-auto w-full sm:max-w-none min-w-0"
          >
            <button
              type="button"
              onClick={() => setSelectedIdx(idx)}
              aria-label={`Inspect screenshot: ${shot.title}`}
              className="relative rounded-[18px] overflow-hidden w-full block cursor-pointer focus-visible:outline-2 pt-1"
            >
              <img
                src={shot.src}
                alt={shot.alt}
                loading="lazy"
                decoding="async"
                className="w-full h-auto aspect-[720/1389] object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <span className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 size={13} />
              </span>
            </button>

            <figcaption className="px-1 space-y-1 flex-1 flex flex-col">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold kom-text leading-snug">{shot.title}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono kom-chip-primary shrink-0">
                  {shot.tag}
                </span>
              </div>
              <p className="text-xs kom-text-muted leading-relaxed">{shot.caption}</p>
            </figcaption>
          </m.figure>
        ))}
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {activeShot && selectedIdx !== null && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIdx(null)}
            className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 md:p-8"
          >
            <m.div
              role="dialog"
              aria-modal="true"
              aria-label={activeShot.title}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full max-h-[90dvh] overflow-y-auto rounded-[24px] sm:rounded-[28px] p-4 sm:p-6 kom-surface border kom-border grid md:grid-cols-12 gap-5 sm:gap-6 items-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedIdx(null)}
                aria-label="Close screenshot preview"
                className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-10 w-9 h-9 rounded-full kom-surface-high border kom-border kom-text flex items-center justify-center hover:border-[var(--kom-primary)] cursor-pointer"
              >
                <X size={16} />
              </button>

              <div className="md:col-span-6 flex items-center justify-center pt-2 md:pt-0">
                <img
                  src={activeShot.src}
                  alt={activeShot.alt}
                  decoding="async"
                  className="max-h-[50dvh] md:max-h-[76vh] w-auto object-contain"
                />
              </div>

              <div className="md:col-span-6 space-y-3 sm:space-y-4 md:pr-2 min-w-0">
                <span className="inline-flex px-3 py-1 rounded-full text-xs font-mono kom-chip-primary">
                  {selectedIdx + 1} / {SCREENSHOTS.length} · {activeShot.tag}
                </span>
                <h3 className="text-xl sm:text-2xl font-bold kom-text break-words">{activeShot.title}</h3>
                <p className="text-xs sm:text-sm kom-text-muted leading-relaxed">{activeShot.caption}</p>

                <div className="flex items-center gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIdx(
                        (selectedIdx - 1 + SCREENSHOTS.length) % SCREENSHOTS.length,
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold kom-surface-high border kom-border kom-text hover:border-[var(--kom-primary)] cursor-pointer"
                  >
                    <ChevronLeft size={14} />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIdx((selectedIdx + 1) % SCREENSHOTS.length)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold kom-pill-active cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}

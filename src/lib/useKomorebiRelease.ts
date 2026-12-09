import { useEffect, useState } from "react";

export interface KomorebiReleaseAsset {
  name: string;
  size: number;
  downloadCount: number;
  downloadUrl: string;
}

export interface KomorebiRelease {
  tagName: string;
  name: string;
  publishedAt: string;
  htmlUrl: string;
  body: string;
  arm64Asset: KomorebiReleaseAsset;
  universalAsset: KomorebiReleaseAsset;
  isLive: boolean;
}

const REPO = "aislingheart/komorebi";
export const KOMOREBI_REPO_URL = `https://github.com/${REPO}`;
export const KOMOREBI_LATEST_RELEASE_URL = `https://github.com/${REPO}/releases/latest`;
const LATEST_RELEASE_API = `https://api.github.com/repos/${REPO}/releases/latest`;

/**
 * Fallback metadata seeded from the current GitHub release so the page renders
 * immediately without layout shift and remains useful if GitHub's API is rate-limited
 * or unreachable. Notice that direct asset links still resolve via GitHub's latest release.
 */
const FALLBACK_RELEASE: KomorebiRelease = {
  tagName: "v0.13.1",
  name: "Komorebi v0.13.1",
  publishedAt: "2026-12-09T12:13:49Z",
  htmlUrl: KOMOREBI_LATEST_RELEASE_URL,
  body: [
    "Direct Media Playback (`play <song>`) with structured media intents and active MediaController playback",
    "Optional full-takeover Now Mode with Now Playing controls, smart on-screen/clipboard actions, frequent apps grid, and 1-tap routines",
    "Flat Results Mode with source chips (`App`, `File`, `Doc`, `Contact`, `Task`, `Memory`, `Clipboard`, `Routine`, `Alias`, `Command`, `Setting`, `Web`)",
    "Whole-device document content search across `/storage/emulated/0` (`.pdf` 3-page OCR, `.docx`, `.odt`, `.pptx`, `.xlsx`, `.md`, source & config files)",
    "Upgraded ML Kit Neural Photo Semantic Search (400+ visual classes + Latin OCR + 256-dim semantic vectors) with live progress bars",
  ].join("\n"),
  arm64Asset: {
    name: "app-arm64-v8a-release.apk",
    size: 19_617_243,
    downloadCount: 0,
    downloadUrl: `https://github.com/${REPO}/releases/latest/download/app-arm64-v8a-release.apk`,
  },
  universalAsset: {
    name: "app-release.apk",
    size: 34_167_620,
    downloadCount: 0,
    downloadUrl: `https://github.com/${REPO}/releases/latest/download/app-release.apk`,
  },
  isLive: false,
};

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

export function formatReleaseDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-IE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/** Extracts concise bullet highlights from a GitHub Release markdown body. */
export function extractReleaseHighlights(body: string): { title: string; summary: string }[] {
  const lines = body.split(/\r?\n/);
  const highlights: { title: string; summary: string }[] = [];

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed.startsWith("- ")) continue;
    // Skip download asset bullets
    if (/\.apk/i.test(trimmed)) continue;

    const clean = trimmed.slice(2).trim();
    const boldMatch = clean.match(/^\*\*(.+?)\*\*\s*(?:[:—–-]\s*)?(.*)$/);
    if (boldMatch) {
      highlights.push({
        title: boldMatch[1].replace(/[:]+$/, "").replace(/`/g, ""),
        summary: boldMatch[2].replace(/\*\*/g, "").replace(/`/g, ""),
      });
    } else {
      highlights.push({
        title: "",
        summary: clean.replace(/\*\*/g, "").replace(/`/g, ""),
      });
    }
    if (highlights.length >= 6) break;
  }

  return highlights;
}

export function useKomorebiRelease(): KomorebiRelease {
  const [release, setRelease] = useState<KomorebiRelease>(FALLBACK_RELEASE);

  useEffect(() => {
    const controller = new AbortController();

    fetch(LATEST_RELEASE_API, {
      signal: controller.signal,
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`GitHub API ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!data || typeof data.tag_name !== "string") return;
        const assets: Array<{
          name: string;
          size: number;
          download_count: number;
          browser_download_url: string;
        }> = Array.isArray(data.assets) ? data.assets : [];

        const arm64 = assets.find((a) => /arm64/i.test(a.name) && a.name.endsWith(".apk"));
        const universal =
          assets.find((a) => a.name === "app-release.apk") ??
          assets.find((a) => !/arm64|armeabi|x86/i.test(a.name) && a.name.endsWith(".apk"));

        setRelease({
          tagName: data.tag_name,
          name: data.name || `Komorebi ${data.tag_name}`,
          publishedAt: data.published_at || FALLBACK_RELEASE.publishedAt,
          htmlUrl: data.html_url || KOMOREBI_LATEST_RELEASE_URL,
          body: typeof data.body === "string" && data.body.trim() ? data.body : FALLBACK_RELEASE.body,
          arm64Asset: arm64
            ? {
                name: arm64.name,
                size: arm64.size,
                downloadCount: arm64.download_count ?? 0,
                downloadUrl: arm64.browser_download_url,
              }
            : {
                ...FALLBACK_RELEASE.arm64Asset,
                downloadUrl: `https://github.com/${REPO}/releases/latest/download/app-arm64-v8a-release.apk`,
              },
          universalAsset: universal
            ? {
                name: universal.name,
                size: universal.size,
                downloadCount: universal.download_count ?? 0,
                downloadUrl: universal.browser_download_url,
              }
            : {
                ...FALLBACK_RELEASE.universalAsset,
                downloadUrl: `https://github.com/${REPO}/releases/latest/download/app-release.apk`,
              },
          isLive: true,
        });
      })
      .catch(() => {
        // Silently keep fallback pointing to /releases/latest/download/...
      });

    return () => controller.abort();
  }, []);

  return release;
}

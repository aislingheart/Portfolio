export interface RouteMeta {
  /** Route path relative to site base (e.g. "", "komorebi", "projects"). */
  slug: string;
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
  imageAlt?: string;
  noindex?: boolean;
}

export const SITE_ORIGIN = "https://aislingheart.github.io";
export const SITE_BASE = "/Portfolio/";
export const SITE_URL = `${SITE_ORIGIN}${SITE_BASE}`;

export const defaultRouteMeta: RouteMeta = {
  slug: "",
  title: "Aisling Creed | IT Support, Linux Sysadmin & Android Developer",
  description:
    "Aisling Creed: IT support, Linux & Docker systems administration, hardware diagnostics (kernel panic logs & micro-soldering), and open-source Android tools like Komorebi and MyHRT.",
  ogDescription:
    "IT support, Linux & Docker infrastructure, hardware diagnostics, and open-source Android builds including Komorebi and MyHRT.",
  imageAlt:
    "Aisling Creed: IT support, Linux sysadmin, hardware diagnostics, and Android developer.",
};

export const staticRoutesMeta: RouteMeta[] = [
  {
    slug: "komorebi",
    title: "Komorebi | Command Palette & Raycast Extension Runtime for Android",
    description:
      "Komorebi is an open-source Android 8.0+ command palette, universal launcher, and native Raycast & Vicinae extension runtime in Jetpack Compose with 400+ offline ML Kit photo classes and a built-in GitHub Releases auto-updater.",
    ogDescription:
      "Open-source Android 8.0+ command palette and native Raycast / Vicinae extension runtime with interactive web demos, offline ML Kit search, and direct GitHub Release APKs.",
    imageAlt:
      "Komorebi command palette and Raycast extension runtime for Android.",
  },
  {
    slug: "projects",
    title: "Projects & Builds | Aisling Creed",
    description:
      "Open-source Android apps (Komorebi, MyHRT), self-hosted CachyOS Docker & nginx infrastructure, and mobile board-level repair work by Aisling Creed.",
    ogDescription:
      "Open-source Android tools, 10+ containerized homelab services, and practical hardware diagnostic builds.",
  },
  {
    slug: "cv",
    title: "CV & Resume | Aisling Creed",
    description:
      "Downloadable PDF CV and printable web resume for Aisling Creed: IT support, Linux & Docker sysadmin, hardware diagnostics, and Android developer based in Limerick, Ireland.",
    ogDescription:
      "Downloadable PDF CV and printable resume covering IT support, Linux/Docker administration, mobile hardware repair, and Android development.",
  },
  {
    slug: "about",
    title: "About | Aisling Creed",
    description:
      "Background, proof-backed technical capabilities, work experience, and social links for Aisling Creed, based in Limerick, Ireland.",
    ogDescription:
      "IT support, Linux sysadmin, hardware diagnostics, and Android tooling background plus direct social links.",
  },
  {
    slug: "hardware",
    title: "Hardware Diagnostics & Micro-Soldering | Aisling Creed",
    description:
      "Mobile board-level diagnostics, iOS kernel panic log analysis (SMC & thermal sensor isolation), and micro-soldering case studies by Aisling Creed.",
    ogDescription:
      "Board-level iOS & Android repair, annotated kernel panic log traces, and micro-soldering diagnostics.",
  },
  {
    slug: "support-admin",
    title: "IT Support & Linux Sysadmin | Aisling Creed",
    description:
      "CachyOS + Limine EFI + Btrfs/Snapper homelab, 10+ Docker Compose services behind nginx subpath routing and Gluetun VPN isolation, and a <5-minute live exam SSD rescue.",
    ogDescription:
      "Self-hosted CachyOS/Docker/nginx infrastructure, Gluetun VPN killswitch isolation, and real incident triage case studies.",
  },
  {
    slug: "automation",
    title: "Workflow Automation & Ops Tooling | Aisling Creed",
    description:
      "Verification-first Linux & cross-OS automation: Komorebi extension runtime, Homarr dashboard-as-code verified via homarr_verify.py, Btrfs/Snapper & immutable mountpoint guards.",
    ogDescription:
      "Dashboard-as-code over tRPC, read-only verification scripts, CachyOS rollback-safe ops, and cross-OS launcher automation.",
  },
];

export const notFoundRouteMeta: RouteMeta = {
  slug: "404",
  title: "Page Not Found | Aisling Creed",
  description:
    "The page you requested could not be found on Aisling Creed's portfolio.",
  noindex: true,
};

export function normalizeRoutePath(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/+$/, "") || "/" : "/";
}

export function getRouteMetaByPath(pathname: string): RouteMeta {
  const clean = normalizeRoutePath(pathname).replace(/^\/+/, "");
  if (!clean) return defaultRouteMeta;
  return staticRoutesMeta.find((route) => route.slug === clean) ?? defaultRouteMeta;
}

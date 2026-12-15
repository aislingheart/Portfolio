import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import {
  SITE_URL,
  defaultRouteMeta,
  staticRoutesMeta,
  notFoundRouteMeta,
} from './src/lib/routeMeta';
import type { RouteMeta } from './src/lib/routeMeta';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectRouteMeta(templateHtml: string, route: RouteMeta): string {
  const titleText = escapeHtmlText(route.title);
  const ogTitleAttr = escapeHtmlAttr(route.ogTitle ?? route.title);
  const descAttr = escapeHtmlAttr(route.description);
  const ogDescAttr = escapeHtmlAttr(route.ogDescription ?? route.description);
  const imageAltAttr = escapeHtmlAttr(
    route.imageAlt ?? defaultRouteMeta.imageAlt ?? route.title,
  );
  const canonicalUrl =
    route.slug && route.slug !== '404'
      ? `${SITE_URL}${route.slug}`
      : SITE_URL;

  let html = templateHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${titleText}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${descAttr}" />`,
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${canonicalUrl}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${ogTitleAttr}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${ogDescAttr}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${canonicalUrl}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:alt" content="${imageAltAttr}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${ogTitleAttr}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${ogDescAttr}" />`,
  );

  if (route.noindex) {
    html = html.replace(
      /<\/head>/i,
      '    <meta name="robots" content="noindex" />\n  </head>',
    );
  }

  return html;
}

function generateStaticRoutesPlugin(): Plugin {
  let outDir = 'dist';
  return {
    name: 'portfolio-static-routes',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const indexPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;
      const baseHtml = fs.readFileSync(indexPath, 'utf-8');

      for (const route of staticRoutesMeta) {
        const routeDir = path.join(outDir, route.slug);
        fs.mkdirSync(routeDir, { recursive: true });
        fs.writeFileSync(
          path.join(routeDir, 'index.html'),
          injectRouteMeta(baseHtml, route),
          'utf-8',
        );
      }

      fs.writeFileSync(
        path.join(outDir, '404.html'),
        injectRouteMeta(baseHtml, notFoundRouteMeta),
        'utf-8',
      );
    },
  };
}

export default defineConfig(() => {
  return {
    base: '/Portfolio/',
    plugins: [react(), tailwindcss(), generateStaticRoutesPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            "react-vendor": ["react", "react-dom", "react-router-dom"],
            "motion-vendor": ["motion"],
          },
        },
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});

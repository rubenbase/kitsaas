import { defineConfig } from "cf/config";

/** kitsaas.com: the Vite build in dist/ served as static assets, no Worker code. */
export default defineConfig({
  worker: {
    name: "kitsaas",
    compatibilityDate: "2026-11-26",
    assets: {
      // Client-side routes (/charts/area, /components/button) fall back to index.html.
      notFoundHandling: "single-page-application",
    },
    // www gets DNS and a certificate here; a zone redirect rule sends it to the apex.
    domains: ["kitsaas.com", "www.kitsaas.com"],
    workersDev: false,
    previewUrls: false,
  },
});

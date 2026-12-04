import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Absolute site URL for Open Graph tags (link previews in Telegram, WhatsApp etc.).
// On Vercel it is taken from the production domain automatically; elsewhere set SITE_URL.
const siteUrl = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "")
).replace(/\/$/, "");

const siteUrlPlugin = {
  name: "site-url",
  transformIndexHtml: (html) => html.replaceAll("%SITE_URL%", siteUrl),
};

export default defineConfig({
  plugins: [react(), tailwindcss(), siteUrlPlugin],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        privacy: resolve(import.meta.dirname, "privacy.html"),
        consent: resolve(import.meta.dirname, "consent.html"),
      },
    },
  },
});

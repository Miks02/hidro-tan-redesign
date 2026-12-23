// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { loadEnv } from "vite";

const env = loadEnv("production", ".", ["SITE_URL", "CF_PAGES_URL"]);

// https://astro.build/config
export default defineConfig({
  site: env.SITE_URL ?? env.CF_PAGES_URL ?? "http://localhost:4321",
  i18n: {
    defaultLocale: "sr",
    locales: ["sr", "en"],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [sitemap({ filter: (page) => !page.includes("/404") })],
  vite: {
    plugins: [tailwindcss()],
  },
});

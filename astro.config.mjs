// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import { loadEnv } from "vite";

const env = loadEnv("production", ".", "URL");

// https://astro.build/config
export default defineConfig({
  site: env.URL ?? "http://localhost:4321",
  i18n: {
    defaultLocale: "sr",
    locales: ["sr", "en"],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});

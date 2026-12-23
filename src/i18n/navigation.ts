import type { Locale, RouteKey } from "./routes";

export const navigation = {
  sr: {
    home: "Početna",
    about: "O nama",
    references: "Reference",

    projects: "Projekti",
    contact: "Kontakt",
  },
  en: {
    home: "Home",
    about: "About us",
    references: "References",

    projects: "Projects",
    contact: "Contact",
  },
} satisfies Record<Locale, Record<RouteKey, string>>;

import type { Locale, RouteKey } from "./routes";

export const navigation = {
    sr: {
        home: "Početna",
        about: "O nama",
        projects: "Projekti",
        references: "Reference",
        contact: "Kontakt",
    },
    en: {
        home: "Home",
        about: "About us",
        projects: "Projects",
        references: "References",
        contact: "Contact",
    },
} satisfies Record<Locale, Record<RouteKey, string>>;
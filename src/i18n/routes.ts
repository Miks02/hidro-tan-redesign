export const originalSite = "https://www.hidrotan.rs";

export const routes = {
  sr: {
    home: "/",
    about: "/o-nama/",
    projects: "/projekti/",
    references: "/reference/",
    contact: "/kontakt/",
  },
  en: {
    home: "/en/",
    about: "/en/about/",
    projects: "/en/projects/",
    references: "/en/references/",
    contact: "/en/contact/",
  },
} as const;

export type Locale = keyof typeof routes;
export type RouteKey = keyof typeof routes.sr;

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

export const featuredLinks = {
  sr: {
    kolubara: `${routes.sr.references}rudarski-bazen-kolubara/`,
    kostolac: `${routes.sr.projects}kostolac-b-otpadne-vode/`,
  },
  en: {
    kolubara: `${routes.en.references}rudarski-bazen-kolubara/`,
    kostolac: `${routes.en.projects}kostolac-b-otpadne-vode/`,
  },
} as const;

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

const kostolac = `${originalSite}/otpadne-vode/`;

export const featuredLinks = {
  sr: {
    references: `${originalSite}${routes.sr.references}`,
    kolubara: `${originalSite}/rudarski-bazen-kolubara/`,
    projects: `${originalSite}${routes.sr.projects}`,
    kostolac,
  },
  en: {
    references: `${originalSite}/en/reference-2/`,
    kolubara: `${originalSite}/en/mining-pool-kolubara/`,
    projects: `${originalSite}${routes.en.projects}`,
    kostolac,
  },
} as const;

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

export function getTranslatedPath(path: string, from: Locale, to: Locale) {
  const keys = Object.keys(routes[from]) as RouteKey[];
  const key = keys.find((key) => key !== "home" && path.startsWith(routes[from][key]));
  return key ? path.replace(routes[from][key], routes[to][key]) : routes[to].home;
}

import { getCollection, type CollectionEntry } from "astro:content";
import { routes, type Locale } from "../i18n/routes";

export type ProjectCollection = "projects" | "references";
export type Project = CollectionEntry<ProjectCollection>;

export async function getProjects(collection: ProjectCollection): Promise<Project[]> {
    const projects: Project[] = await getCollection(collection);
    return projects.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getProjectPaths(collection: ProjectCollection) {
    const projects = await getProjects(collection);

    return projects.map((project, index) => ({
        params: { slug: project.id },
        props: {
            project,
            related: [1, 2].map((step) => projects[(index + step) % projects.length]),
        },
    }));
}

export function getProjectUrl({ collection, id }: Project, locale: Locale) {
    return `${routes[locale][collection]}${id}/`;
}

export function getSpec(spec: string | Record<Locale, string> | undefined, locale: Locale) {
    return typeof spec === "object" ? spec[locale] : spec;
}

export function getYears({ construction }: Project["data"]) {
    if (!construction) return undefined;
    const { start, end } = construction;
    return end && end !== start ? `${start}–${end}` : String(start);
}

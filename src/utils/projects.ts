import { getCollection, type CollectionEntry } from "astro:content";
import { meta } from "../i18n/meta";
import { projectDetails } from "../i18n/project-details";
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

export function getMetaDescription({ data }: Project, locale: Locale) {
    const content = projectDetails[locale];
    const { river, municipality, power } = data.specs;
    const years = getYears(data);

    const facts = [
        river && `${content.specs.river}: ${getSpec(river, locale)}`,
        municipality && `${content.specs.municipality}: ${getSpec(municipality, locale)}`,
        power && `${content.specs.power}: ${getSpec(power, locale)}`,
        years && `${data.construction?.end ? content.construction : content.constructionStart}: ${years}`,
    ].filter(Boolean);

    const facilities = data.facilities && `${content.plant}: ${data.facilities.map(({ name }) => name).join(", ")}.`;
    const intro = facilities ?? data.description?.[locale] ?? `${data.title[locale]}.`;

    return [intro, facts.length > 0 && `${facts.join(" · ")}.`, meta[locale].company].filter(Boolean).join(" ");
}

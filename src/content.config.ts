import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const translated = z.strictObject({ sr: z.string().min(1), en: z.string().min(1) });
const spec = z.union([z.string().min(1), translated]).optional();

const construction = (folder: string) =>
    defineCollection({
        loader: glob({
            pattern: "*/index.json",
            base: `./src/content/${folder}`,
            generateId: ({ entry }) => entry.split("/")[0],
        }),
        schema: ({ image }) =>
            z.strictObject({
                title: translated,
                description: translated.optional(),
                date: z.coerce.date(),
                construction: z.strictObject({ start: z.number().int(), end: z.number().int().optional() }).optional(),
                coordinates: z.strictObject({ lat: z.number(), lng: z.number() }).optional(),
                images: z.array(image()).min(1),
                facilities: z.array(z.strictObject({ name: z.string(), municipality: z.string(), power: z.string().optional() })).optional(),
                specs: z.strictObject({
                    river: spec,
                    municipality: spec,
                    upperWaterLevel: spec,
                    lowerWaterLevel: spec,
                    netHead: spec,
                    penstockDiameter: spec,
                    penstockLength: spec,
                    length: spec,
                    flow: spec,
                    power: spec,
                    turbines: spec,
                    transformer: spec,
                    line: spec,
                    firstSync: spec,
                    investor: spec,
                    contractors: spec,
                }),
                legacyUrls: z.strictObject({ sr: z.string(), en: z.string().optional() }),
            }),
    });

export const collections = {
    projects: construction("projects"),
    references: construction("references"),
};

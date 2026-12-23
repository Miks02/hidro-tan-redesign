import type { ImageMetadata } from "astro";
import sharp from "sharp";

export async function getPlaceholder(image: ImageMetadata) {
    const { fsPath } = image as ImageMetadata & { fsPath: string };
    const data = await sharp(fsPath).resize(24).webp({ quality: 40 }).toBuffer();
    return `data:image/webp;base64,${data.toString("base64")}`;
}

import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";

const ratio = 1200 / 630;

export async function getShareImage(image: ImageMetadata) {
    const width = Math.min(1200, image.width, Math.floor(image.height * ratio));
    const height = Math.floor(width / ratio);
    const { src } = await getImage({ src: image, width, height, fit: "cover", format: "jpg", quality: 82 });
    return { src, width, height };
}

import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { fixes, projects, references } from "./entries.mjs";

const root = path.resolve(import.meta.dirname, "../..");
const cache = path.join(root, ".cache/legacy");
const site = "https://www.hidrotan.rs";
const maxWidth = 1920;

const labels = [
  [/^Reka/, "river"],
  [/^Op.?tina/, "municipality"],
  [/^Kota gornjeg/, "upperWaterLevel"],
  [/^Kota donjeg/, "lowerWaterLevel"],
  [/^Neto pad/, "netHead"],
  [/^Pre.?nik cevovoda/, "penstockDiameter"],
  [/^Du.?ina cevovoda/, "penstockLength"],
  [/^Du.?ina/, "length"],
  [/^Instalisani protok/, "flow"],
  [/^Instalisana snaga/, "power"],
  [/^Broj i tip turbine/, "turbines"],
  [/^Trafo stanica/, "transformer"],
  [/^(Dlekovod|Rekonstrukcija)/, "line"],
  [/^Trajanje izgradnje/, "construction"],
  [/^Datum prve sinhronizacije/, "firstSync"],
  [/^Investitor/, "investor"],
  [/^Izvođači/, "contractors"],
];
const order = [...new Set(labels.map(([, key]) => key))];
const measured = new Set(["upperWaterLevel", "lowerWaterLevel", "netHead", "penstockDiameter", "penstockLength", "length", "flow", "power", "transformer", "line"]);

const warnings = [];

async function download(url, name) {
  const file = path.join(cache, name);
  try {
    return await readFile(file);
  } catch {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${response.status} ${url}`);
    const data = Buffer.from(await response.arrayBuffer());
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, data);
    return data;
  }
}

const entities = { amp: "&", quot: '"', lt: "<", gt: ">", nbsp: " " };
const text = (html) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(code))
    .replace(/&(\w+);/g, (match, name) => entities[name] ?? match)
    .replace(/\s+/g, " ")
    .trim();

function parsePage(html) {
  const translation = html.match(/<link rel="alternate" href="([^"]+)" hreflang="en"/)?.[1];
  const clean = html.replace(/<!--[\s\S]*?-->/g, "");
  const [large, details = ""] = clean.slice(clean.indexOf("two-column-large"), clean.indexOf("</main>")).split("two-column-small");
  const [gallery] = large.split("slider-nav");

  return {
    translation,
    images: [...gallery.matchAll(/<img src="([^"]+)"/g)].map(([, url]) => url.replace("?", "%C5%A1")),
    rows: [...details.matchAll(/<li>\s*<ul>\s*<li>([\s\S]*?)<\/li>\s*<li>([\s\S]*?)<\/li>/g)].map(([, label, value]) => [text(label), text(value)]),
  };
}

function repair(value) {
  for (const [broken, fixed] of Object.entries(fixes)) value = value.replaceAll(broken, fixed);
  return value;
}

function normalize(key, value) {
  value = repair(value);

  if (key === "investor" || key === "contractors") {
    return value
      .replace(/\bd\.o\.o\b\.?/gi, "d.o.o.")
      .replace(/^PD (.*) DOO /, "PD $1 d.o.o. ")
      .replace(" DOO ", " d.o.o. ")
      .replace('JP "ELEKTROPRIVREDA SRBIJE"', "JP Elektroprivreda Srbije")
      .replace(/HIDRO TAN/g, "HIDRO-TAN")
      .replaceAll(" / ", ", ");
  }

  if (key === "turbines") {
    return value.replace(/^(\d+),?\s+/, "$1 × ").replace(/Horizontal Francis/, "Francis (horizontalna)");
  }

  if (measured.has(key)) {
    if (key === "penstockDiameter") value = value.replace(/ČC?\s*/g, "čelik ").replace(/GRPDN/g, "GRP DN");
    value = value
      .replace(/m3\/s/g, "m³/s")
      .replace(/(\d)\.(\d)/g, "$1,$2")
      .replace(/DN (\d)/g, "DN$1")
      .replace(/ \/DN/g, " / DN")
      .replace(/;\s*/g, "; ")
      .replace(/(\d)-(\d)/g, "$1–$2")
      .replace(/(\d)(kW|MW|mm|km|m)(?![\w³])/g, "$1 $2");
    if (key.endsWith("WaterLevel") && !value.endsWith("mnm")) value += " mnm";
  }

  return value;
}

function translate(key, value) {
  if (key === "investor") return value.replace("JP Elektroprivreda Srbije", "PE Electric Power Industry of Serbia").replace("Opština Crna Trava", "Municipality of Crna Trava");
  if (key === "turbines") return value.replace(" i ", " and ").replace("(horizontalna)", "(horizontal)");
  if (key === "firstSync") return value.replace(/\.$/, "");
  if (!measured.has(key)) return value;
  return value.replace(/(\d),(\d)/g, "$1.$2").replaceAll("mnm", "m a.s.l.").replaceAll("čelik", "steel").replace("stubova", "towers");
}

const localize = (key, value) => {
  if (typeof value !== "string") return value;
  const en = translate(key, value);
  return en === value ? value : { sr: value, en };
};

async function fingerprint(data) {
  const pixels = await sharp(data).rotate().greyscale().resize(9, 8, { fit: "fill" }).raw().toBuffer();
  let bits = "";
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits += pixels[y * 9 + x] > pixels[y * 9 + x + 1] ? 1 : 0;
  return bits;
}
const distance = (a, b) => [...a].filter((bit, i) => bit !== b[i]).length;

async function saveImages(urls, folder, cover = 1) {
  const unique = [];
  for (const url of urls) {
    const name = createHash("sha1").update(url).digest("hex").slice(0, 12) + path.extname(new URL(url).pathname);
    const data = await download(url, `images/${name}`);
    const print = await fingerprint(data);
    if (!unique.some((image) => distance(image.print, print) <= 4)) unique.push({ data, print });
  }
  unique.unshift(...unique.splice(cover - 1, 1));
  const files = [];
  for (const [index, { data }] of unique.entries()) {
    const file = `${String(index + 1).padStart(2, "0")}.webp`;
    await sharp(data).rotate().resize({ width: maxWidth, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(folder, file));
    files.push(`./${file}`);
  }
  return files;
}

async function importEntry(collection, entry, posts, markers) {
  const post = posts.get(entry.legacy);
  if (!post) throw new Error(`Nema objave "${entry.legacy}"`);
  const page = parsePage((await download(post.link, `pages/${post.id}.html`)).toString());

  const enUrl = entry.legacyEn ? posts.get(entry.legacyEn)?.link : page.translation;
  const enPost = [...posts.values()].find(({ link }) => link === enUrl);
  const enPage = enPost && parsePage((await download(enPost.link, `pages/${enPost.id}.html`)).toString());
  if (entry.legacyEn && !enPost) throw new Error(`Nema prevoda "${entry.legacyEn}"`);

  const specs = {};
  const facilities = entry.facilities ?? [];
  let construction;

  for (const [label, value] of page.rows) {
    if (/^MHE /.test(label)) {
      facilities.push({ name: repair(label.slice(4)), municipality: repair(value) });
      continue;
    }
    const key = labels.find(([pattern]) => pattern.test(label))?.[1];
    if (key === "construction") {
      const [start, end] = value.match(/\d{4}/g).map(Number);
      construction = { start, ...(end && { end }) };
    } else if (key) {
      specs[key] = localize(key, normalize(key, value));
    } else if (label || !entry.description && !entry.facilities) {
      warnings.push(`${entry.slug}: preskočen red "${label}" = "${value}"`);
    }
  }

  for (const [key, value] of Object.entries(entry.specs ?? {})) {
    if (value === null) delete specs[key];
    else specs[key] = localize(key, value);
  }

  const marker = entry.coordinates ?? markers.get(entry.marker);
  if (entry.marker && !marker) throw new Error(`Nema markera "${entry.marker}"`);

  const folder = path.join(root, "src/content", collection, entry.slug);
  await rm(folder, { recursive: true, force: true });
  await mkdir(folder, { recursive: true });

  const data = {
    title: entry.title,
    ...(entry.description && { description: entry.description }),
    date: post.date.slice(0, 10),
    ...(construction && { construction }),
    ...(marker && { coordinates: marker }),
    images: await saveImages([...page.images, ...(enPage?.images ?? [])], folder, entry.cover),
    ...(facilities.length && { facilities }),
    specs: Object.fromEntries(order.filter((key) => key in specs).map((key) => [key, specs[key]])),
    legacyUrls: { sr: new URL(post.link).pathname, ...(enPost && { en: new URL(enPost.link).pathname }) },
  };

  const json = JSON.stringify(data, null, 2);
  if (/[?�]/.test(json)) warnings.push(`${entry.slug}: ostalo je neispravno slovo`);
  if (!data.images.length) warnings.push(`${entry.slug}: nema slika`);
  await writeFile(path.join(folder, "index.json"), json + "\n");
  return { post, enPost };
}

const pages = await Promise.all([1, 2].map((page) => download(`${site}/wp-json/wp/v2/posts?per_page=100&page=${page}`, `posts-${page}.json`)));
const posts = new Map(pages.flatMap((page) => JSON.parse(page)).map((post) => [post.slug, post]));

const markers = new Map();
for (const [url, name] of [["/reference/", "map-sr.html"], ["/en/reference-2/", "map-en.html"]]) {
  const html = (await download(site + url, name)).toString();
  for (const [, title, lat, lng] of html.matchAll(/markers\.push\(\['(.*?)',\s*([\d.]+),\s*([\d.]+)\]/g)) {
    markers.set(title, { lat: Number(Number(lat).toFixed(6)), lng: Number(Number(lng).toFixed(6)) });
  }
}

const queue = [...projects.map((entry) => ["projects", entry]), ...references.map((entry) => ["references", entry])];
const used = new Set();
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const { post, enPost } = await importEntry(...next, posts, markers);
      used.add(post.slug);
      if (enPost) used.add(enPost.slug);
    }
  }),
);

const unused = [...posts.keys()].filter((slug) => !used.has(slug));
console.log(`Uvezeno: ${projects.length} projekata, ${references.length} referenci`);
console.log(`Neiskorišćene objave: ${unused.join(", ") || "nema"}`);
console.log(warnings.length ? `Upozorenja:\n- ${warnings.join("\n- ")}` : "Bez upozorenja");

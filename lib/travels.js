import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";

const TRIPS_DIR = path.join(process.cwd(), "app", "travels", "posts");

// Drafts are visible while running `next dev` so they can be previewed,
// and left out of everything else (index, static params, production).
const SHOW_DRAFTS = process.env.NODE_ENV === "development";

const DATE_RE = /^\d{4}-\d{2}(-\d{2})?$/;

// YAML turns an unquoted 2024-05-12 into a Date; keep everything as strings.
function toDateString(value) {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return value == null ? "" : String(value);
}

function normalizeFrontMatter(data, slug) {
  const problems = [];
  const startDate = toDateString(data.startDate);
  const endDate = toDateString(data.endDate);

  if (!data.title) problems.push("title is required");
  if (!DATE_RE.test(startDate)) problems.push("startDate must be YYYY-MM or YYYY-MM-DD");
  if (endDate && !DATE_RE.test(endDate)) problems.push("endDate must be YYYY-MM or YYYY-MM-DD");
  if (!data.cover) problems.push("cover is required");
  if (!data.coverAlt) problems.push("coverAlt is required");

  const places = Array.isArray(data.places) ? data.places : [];
  places.forEach((place, i) => {
    if (!place?.name) problems.push(`places[${i}].name is required`);
  });

  if (problems.length) {
    throw new Error(`Trip "${slug}" has invalid frontmatter:\n  - ${problems.join("\n  - ")}`);
  }

  return {
    title: data.title,
    startDate,
    endDate,
    summary: data.summary || "",
    cover: data.cover,
    coverAlt: data.coverAlt,
    places: places.map((place) => ({
      name: place.name,
      region: place.region || "",
      country: place.country || "",
      lat: typeof place.lat === "number" ? place.lat : null,
      lng: typeof place.lng === "number" ? place.lng : null,
    })),
    draft: data.draft === true,
  };
}

async function readTrip(slug) {
  const source = await fs.readFile(path.join(TRIPS_DIR, `${slug}.mdx`), "utf8");
  const { data, content } = matter(source);
  return { slug, href: `/travels/${slug}`, ...normalizeFrontMatter(data, slug), content };
}

async function readAllTrips() {
  const entries = await fs.readdir(TRIPS_DIR, { withFileTypes: true });
  // Files starting with "_" (like _template.mdx) are never trips, even in dev.
  const slugs = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".mdx") && !entry.name.startsWith("_"))
    .map((entry) => entry.name.replace(/\.mdx$/, ""));
  const trips = await Promise.all(slugs.map(readTrip));
  return trips
    .filter((trip) => SHOW_DRAFTS || !trip.draft)
    .sort((a, b) => b.startDate.localeCompare(a.startDate) || a.slug.localeCompare(b.slug));
}

/** Published trips, newest trip first, without their MDX body. */
export async function getAllTrips() {
  const trips = await readAllTrips();
  return trips.map(({ content, ...trip }) => trip);
}

/** One trip with its MDX body and its older/newer neighbours, or null. */
export async function getTrip(slug) {
  const trips = await readAllTrips();
  const index = trips.findIndex((trip) => trip.slug === slug);
  if (index === -1) return null;

  const strip = (trip) => (trip ? { slug: trip.slug, href: trip.href, title: trip.title } : null);
  return {
    trip: trips[index],
    newer: strip(trips[index - 1]),
    older: strip(trips[index + 1]),
  };
}

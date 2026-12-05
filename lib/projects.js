import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";

const PROJECTS_DIR = path.join(process.cwd(), "app", "projects", "posts");

// Drafts are visible while running `next dev` so they can be previewed,
// and left out of everything else (index, static params, production).
const SHOW_DRAFTS = process.env.NODE_ENV === "development";

const DATE_RE = /^\d{4}(-\d{2}(-\d{2})?)?$/;
const URL_RE = /^https?:\/\//i;
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// YAML turns an unquoted 2026-01-15 into a Date or 2026 into a Number; keep as string.
function toDateString(value) {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (value == null || value === "") return "";
  return String(value).trim();
}

export function formatProjectDate(value) {
  if (!value) return "";
  const parts = value.split("-").map(Number);
  const [year, month, day] = parts;
  if (!month) return String(year);
  if (!day) return `${MONTHS[month - 1]} ${year}`;
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}

function normalizeStringList(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (item == null ? "" : String(item).trim()))
    .filter(Boolean);
}

function isValidDateString(value) {
  if (!DATE_RE.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  if (month !== undefined && (month < 1 || month > 12)) return false;
  if (day !== undefined) {
    const parsed = new Date(Date.UTC(year, month - 1, day));
    if (
      parsed.getUTCFullYear() !== year ||
      parsed.getUTCMonth() !== month - 1 ||
      parsed.getUTCDate() !== day
    ) {
      return false;
    }
  }
  return true;
}

function normalizeFrontMatter(data, slug) {
  const problems = [];
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const date = toDateString(data.date);
  const url = typeof data.url === "string" ? data.url.trim() : "";
  const repo = typeof data.repo === "string" ? data.repo.trim() : "";
  const image = typeof data.image === "string" ? data.image.trim() : "";
  const imageAlt =
    typeof data.imageAlt === "string" ? data.imageAlt.trim() : "";

  if (!title) problems.push("title is required");
  if (date && !isValidDateString(date)) {
    problems.push("date must be a valid YYYY, YYYY-MM, or YYYY-MM-DD");
  }
  if (url && !URL_RE.test(url)) {
    problems.push("url must start with http:// or https://");
  }
  if (repo && !URL_RE.test(repo)) {
    problems.push("repo must start with http:// or https://");
  }
  if (image && !image.startsWith("/") && !URL_RE.test(image)) {
    problems.push("image must be a path under public/ (starting with /) or an http(s) URL");
  }

  if (problems.length) {
    throw new Error(
      `Project "${slug}" has invalid frontmatter:\n  - ${problems.join("\n  - ")}`
    );
  }

  const tags = normalizeStringList(data.tags ?? data.stack);

  return {
    title,
    date,
    description:
      typeof data.description === "string" ? data.description.trim() : "",
    status: typeof data.status === "string" ? data.status.trim() : "",
    tags,
    url,
    repo,
    image,
    imageAlt: image ? imageAlt || title : "",
    featured: data.featured === true,
    draft: data.draft === true,
  };
}

async function listProjectFiles() {
  let entries;
  try {
    entries = await fs.readdir(PROJECTS_DIR, { withFileTypes: true });
  } catch (error) {
    if (error && error.code === "ENOENT") return [];
    throw error;
  }

  const bySlug = new Map();
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (entry.name.startsWith("_")) continue;
    if (!/\.mdx?$/i.test(entry.name)) continue;

    const slug = entry.name.replace(/\.mdx?$/i, "");
    if (bySlug.has(slug)) {
      throw new Error(
        `Duplicate project slug "${slug}" found (${bySlug.get(slug)} and ${entry.name})`
      );
    }
    bySlug.set(slug, entry.name);
  }

  return Array.from(bySlug.entries()).map(([slug, fileName]) => ({
    slug,
    fileName,
  }));
}

async function readProject({ slug, fileName }) {
  const source = await fs.readFile(path.join(PROJECTS_DIR, fileName), "utf8");
  const { data, content } = matter(source);
  return {
    slug,
    href: `/projects/${slug}`,
    ...normalizeFrontMatter(data, slug),
    content,
  };
}

async function readAllProjects() {
  const files = await listProjectFiles();
  const projects = await Promise.all(files.map(readProject));

  return projects
    .filter((project) => SHOW_DRAFTS || !project.draft)
    .sort((a, b) => {
      if (a.featured !== b.featured) return Number(b.featured) - Number(a.featured);
      if (a.date !== b.date) {
        if (!a.date) return 1;
        if (!b.date) return -1;
        return b.date.localeCompare(a.date);
      }
      return a.slug.localeCompare(b.slug);
    });
}

/** Published projects, featured & newest first, without their markdown body. */
export async function getAllProjects() {
  const projects = await readAllProjects();
  return projects.map(({ content, ...project }) => project);
}

/** Published project slugs for static generation. */
export async function getProjectSlugs() {
  const projects = await readAllProjects();
  return projects.map((project) => project.slug);
}

/** One project with its markdown body and its adjacent neighbours, or null. */
export async function getProject(slug) {
  const projects = await readAllProjects();
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) return null;

  const strip = (project) =>
    project ? { slug: project.slug, href: project.href, title: project.title } : null;

  return {
    project: projects[index],
    newer: strip(projects[index - 1]),
    older: strip(projects[index + 1]),
  };
}

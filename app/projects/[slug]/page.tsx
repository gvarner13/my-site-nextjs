import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { compileMDX } from "next-mdx-remote/rsc";
import NoiseBackground from "../../../components/ui/background-noise";
import Navbar from "../../../components/ui/navbar";
import { GitIcon } from "../../../components/icons/git-icon";
import { projectMdxComponents } from "../../../components/projects/mdx-components";
import {
  formatProjectDate,
  getAllProjects,
  getProject,
} from "../../../lib/projects";
import { getPublicImageSize } from "../../../lib/image-size";

// Only projects known at build time exist; drafts are not built in production.
export const dynamicParams = false;

export async function generateStaticParams() {
  const projects = await getAllProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getProject(slug);
  if (!result) return {};

  const { project } = result;
  return {
    title: project.title,
    description: project.description || undefined,
    openGraph: {
      title: project.title,
      description: project.description || undefined,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.description || undefined,
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getProject(slug);
  if (!result) notFound();

  const { project, newer, older } = result;
  const formattedDate = formatProjectDate(project.date);
  const localImageSize = project.image?.startsWith("/")
    ? await getPublicImageSize(project.image)
    : null;
  const { content } = await compileMDX({
    source: project.content,
    components: projectMdxComponents,
  });

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen text-gray-100"
      style={{ backgroundSize: "4rem 2rem" }}
    >
      <NoiseBackground />
      <main className="flex flex-col items-center w-full flex-1">
        <Navbar />
        <section className="mx-auto w-full max-w-2xl px-6 pb-16 pt-6">
          <Link
            href="/projects"
            className="text-sm text-gray-400 transition-colors hover:text-gray-200"
          >
            ← All projects
          </Link>

          {project.image ? (
            <div className="mt-6 overflow-hidden rounded-lg border border-gray-800">
              {localImageSize ? (
                <Image
                  src={project.image}
                  alt={project.imageAlt || project.title}
                  width={localImageSize.width}
                  height={localImageSize.height}
                  className="h-auto w-full object-cover"
                />
              ) : (
                <img
                  src={project.image}
                  alt={project.imageAlt || project.title}
                  className="h-auto w-full object-cover"
                />
              )}
            </div>
          ) : null}

          <header className="mt-6 border-b border-gray-700 pb-6">
            <h1 className="text-4xl font-semibold text-white">
              {project.title}
              {project.draft ? (
                <span className="ml-3 align-middle text-sm font-medium text-pink-400">
                  draft
                </span>
              ) : null}
            </h1>

            {formattedDate || project.status ? (
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-300">
                {formattedDate ? (
                  <time dateTime={project.date}>{formattedDate}</time>
                ) : null}
                {project.status ? (
                  <span className="rounded-full bg-gray-800/60 px-3 py-1 text-xs font-medium text-gray-300">
                    {project.status}
                  </span>
                ) : null}
              </div>
            ) : null}

            {project.description ? (
              <p className="mt-4 text-base text-gray-300">
                {project.description}
              </p>
            ) : null}

            {project.url || project.repo ? (
              <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
                {project.url ? (
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-gray-700 bg-gray-900/60 px-3.5 py-1.5 font-medium text-gray-100 transition-colors hover:border-pink-500 hover:text-pink-400"
                  >
                    <span>Visit site</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                ) : null}
                {project.repo ? (
                  <a
                    href={project.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-gray-700 bg-gray-900/60 px-3.5 py-1.5 font-medium text-gray-100 transition-colors hover:border-pink-500 hover:text-pink-400"
                  >
                    <GitIcon className="h-4 w-4" />
                    <span>Source code</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                ) : null}
              </div>
            ) : null}

            {project.tags.length ? (
              <ul className="mt-5 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full bg-gray-800/60 px-3 py-1 text-xs font-medium text-gray-300"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            ) : null}
          </header>

          <article className="mt-8 space-y-4 text-base leading-relaxed text-gray-200">
            {content}
          </article>

          {newer || older ? (
            <nav className="mt-16 flex justify-between gap-4 border-t border-gray-700 pt-6 text-sm">
              {older ? (
                <Link
                  href={older.href}
                  className="text-gray-300 transition-colors hover:text-white"
                >
                  ← {older.title}
                </Link>
              ) : (
                <span />
              )}
              {newer ? (
                <Link
                  href={newer.href}
                  className="text-right text-gray-300 transition-colors hover:text-white"
                >
                  {newer.title} →
                </Link>
              ) : null}
            </nav>
          ) : null}
        </section>
      </main>
    </div>
  );
}

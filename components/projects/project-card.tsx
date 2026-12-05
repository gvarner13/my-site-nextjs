import Image from "next/image";
import Link from "next/link";
import { GitIcon } from "../icons/git-icon";
import { formatProjectDate } from "../../lib/projects";

export type ProjectSummary = {
  slug: string;
  href: string;
  title: string;
  date: string;
  description: string;
  status: string;
  tags: string[];
  url: string;
  repo: string;
  image: string;
  imageAlt: string;
  featured: boolean;
  draft: boolean;
};

export default function ProjectCard({ project }: { project: ProjectSummary }) {
  const formattedDate = formatProjectDate(project.date);
  const hasMeta = formattedDate || project.status || project.draft;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-gray-800 bg-gray-900/40 text-left transition-colors hover:border-gray-700">
      {project.image ? (
        <div className="relative aspect-[16/9] overflow-hidden border-b border-gray-800">
          {project.image.startsWith("/") ? (
            <Image
              src={project.image}
              alt={project.imageAlt || project.title}
              fill
              sizes="(min-width: 1024px) 448px, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <img
              src={project.image}
              alt={project.imageAlt || project.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}
        </div>
      ) : null}

      <div className="flex flex-1 flex-col gap-3 p-6">
        {hasMeta ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-l border-pink-500 pl-2 text-xs">
            {formattedDate ? (
              <time dateTime={project.date} className="text-gray-400">
                {formattedDate}
              </time>
            ) : null}
            {project.status ? (
              <span className="rounded-full bg-gray-800/70 px-2 py-0.5 font-medium text-gray-300">
                {project.status}
              </span>
            ) : null}
            {project.draft ? (
              <span className="font-medium text-pink-400">draft</span>
            ) : null}
          </div>
        ) : null}

        <h2 className="text-lg font-semibold text-white group-hover:text-gray-300">
          <Link href={project.href}>
            <span className="absolute inset-0" />
            {project.title}
          </Link>
        </h2>

        {project.description ? (
          <p className="line-clamp-3 text-sm/6 text-gray-300">
            {project.description}
          </p>
        ) : null}

        {project.tags.length ? (
          <ul className="mt-1 flex flex-wrap gap-1.5">
            {project.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-gray-800/60 px-2.5 py-0.5 text-xs font-medium text-gray-300"
              >
                {tag}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-4 pt-3 text-xs text-gray-400">
          <span className="transition-colors group-hover:text-pink-400">
            Read write-up →
          </span>
          {project.repo || project.url ? (
            <div className="relative z-10 flex items-center gap-3">
              {project.repo ? (
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-gray-400 transition-colors hover:text-pink-400"
                >
                  <GitIcon className="h-4 w-4" />
                  <span>Code</span>
                </a>
              ) : null}
              {project.url ? (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-gray-400 transition-colors hover:text-pink-400"
                >
                  <span>Live ↗</span>
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}

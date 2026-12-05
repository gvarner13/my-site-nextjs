import NoiseBackground from "../../components/ui/background-noise";
import Navbar from "../../components/ui/navbar";
import ProjectCard from "../../components/projects/project-card";
import { getAllProjects } from "../../lib/projects";

export const metadata = {
  title: "Projects",
  description: "Software, experiments, and things I am building.",
};

export default async function Projects() {
  const projects = await getAllProjects();

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen text-gray-100"
      style={{ backgroundSize: "4rem 2rem" }}
    >
      <NoiseBackground />
      <main className="flex flex-col items-center w-full flex-1 text-center">
        <Navbar />
        <h1 className="text-4xl font-semibold text-white">Projects</h1>
        <p className="mt-3 max-w-xl px-6 text-base text-gray-300">
          Software, experiments, and things I am building.
        </p>
        <div className="mx-auto mt-10 w-full max-w-4xl border-t border-gray-700 px-6 pb-16 pt-10 sm:mt-16 sm:pt-16">
          {projects.length ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {projects.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">
              No projects published yet. Check back soon.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}

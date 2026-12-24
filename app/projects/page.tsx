import type { Metadata } from "next";
import Doodles from "@/components/Doodles";
import ProjectCard from "@/components/ProjectCard";
import SectionHeading from "@/components/SectionHeading";
import { projects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projects",
  description: "Selected front-end projects and experiments.",
};

export default function ProjectsPage() {
  return (
    <>
      <Doodles page="projects" />
      <section className="relative w-full max-w-[88rem] px-6 py-16 md:px-20 md:py-section-lg">
        <SectionHeading
          title="projects"
          description="a collection of what i've been up to lately"
        />

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </section>
    </>
  );
}

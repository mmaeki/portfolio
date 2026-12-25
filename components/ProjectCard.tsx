"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Project } from "@/lib/types/project";
import { fadeInUp, scrollRevealViewport } from "@/lib/animations";

interface ProjectCardProps {
  project: Project;
  /** Stagger index for scroll reveal delay */
  index?: number;
}

export default function ProjectCard({ project, index = 0 }: ProjectCardProps) {
  return (
    <motion.article
      variants={fadeInUp}
      initial="hidden"
      whileInView="visible"
      viewport={scrollRevealViewport}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -6, scale: 1.02 }}
      className="group flex flex-col overflow-hidden rounded-card border border-surface-muted bg-surface-elevated shadow-card transition-shadow duration-300 hover:shadow-card-hover"
    >
      {/* Placeholder thumbnail — swap for <Image> when you have screenshots */}
      <div
        className={`relative aspect-[16/10] bg-gradient-to-br transition-[filter] duration-500 dark:brightness-75 ${project.imageGradient}`}
        aria-hidden
      >
        {/* a row of windows, like the houses in the city — they light up on hover, and at night */}
        <div className="absolute inset-0 grid grid-cols-6 content-center justify-items-center gap-y-5 px-8">
          {Array.from({ length: 12 }, (_, i) => (
            <span
              key={i}
              className="h-7 w-5 rounded-[3px] bg-[#9a7f86] transition-colors duration-300 group-hover:bg-[#ffe9a0] dark:bg-[#ffe9a0]"
            />
          ))}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h2 className="font-heading text-2xl tracking-[-0.01em]">{project.title}</h2>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">
          {project.description}
        </p>

        {project.techStack.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tech stack">
            {project.techStack.map((tech) => (
              <li
                key={tech}
                className="rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-ink-muted"
              >
                {tech}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex gap-4">
          {project.liveUrl && (
            <Link
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-primary transition-colors hover:text-primary-dark"
            >
              visit →
            </Link>
          )}
          {project.githubUrl && (
            <Link
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-primary transition-colors hover:text-primary-dark"
            >
              github →
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  );
}

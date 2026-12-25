import type { Project } from "@/lib/types/project";

export const projects: Project[] = [
  {
    id: "matchmit",
    title: "matchmit",
    description:
      "hinge for hackmit hackers — working on adding new features and improvements.",
    imageGradient: "from-accent-light to-accent",
    techStack: [
      "React",
      "Vite",
      "Mantine",
      "Flask",
      "SQLAlchemy",
      "Postgres",
      "Docker",
    ],
    liveUrl: "https://match.hackmit.org/login",
  },
  {
    id: "flock",
    title: "flock",
    description:
      "helps you plan trips by clustering destinations into daily itineraries with traffic-aware routes and an interactive map.",
    imageGradient: "from-sage-light to-sage",
    techStack: ["Python", "HTML"],
    githubUrl: "https://github.com/mmaeki/flock",
  },
];

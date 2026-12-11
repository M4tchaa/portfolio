import fs from "fs";
import path from "path";
import matter from "gray-matter";

const projectsDirectory = path.join(process.cwd(), "src/content/projects");

type Project = {
  slug: string;
  title?: string;
  description?: string;
  date?: string;
  status?: string;
  featured?: boolean;
  stack?: string[];
};

const statusRank: Record<string, number> = {
  live: 0,
  private: 1,
  archived: 2,
};

export function getProjects(): Project[] {
  const filenames = fs.readdirSync(projectsDirectory);

  return filenames
    .map((filename): Project => {
      const filePath = path.join(projectsDirectory, filename);
      const fileContents = fs.readFileSync(filePath, "utf8");
      const { data } = matter(fileContents);

      return {
        slug: filename.replace(".mdx", ""),
        ...data,
      };
    })
    .sort((a, b) => {
      const rankA = statusRank[a.status ?? "archived"] ?? statusRank.archived;
      const rankB = statusRank[b.status ?? "archived"] ?? statusRank.archived;

      if (rankA !== rankB) return rankA - rankB;

      const dateA = new Date(a.date ?? 0).getTime();
      const dateB = new Date(b.date ?? 0).getTime();

      return dateB - dateA;
    });
}

export function getFeaturedProjects(): Project[] {
  return getProjects().filter((p) => p.featured === true);
}

export function getProjectBySlug(slug: string): Project & { content: string } {
  const filePath = path.join(projectsDirectory, `${slug}.mdx`);
  const fileContents = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(fileContents);

  return {
    slug,
    content,
    ...data,
  };
}
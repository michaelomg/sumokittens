import fs from "fs";
import path from "path";
import matter from "gray-matter";

const STORIES_DIR = path.join(process.cwd(), "content", "stories");

export interface StoryFrontmatter {
  title: string;
  date: string;
  characters: string[];
  lesson: string;
  lessonTheme: string;
  synopsis: string;
  illustrations: string[];
  previousStory: string | null;
  storyType: "continuation" | "side-story";
}

export interface Story {
  frontmatter: StoryFrontmatter;
  content: string;
  slug: string;
}

export function getAllStories(): Story[] {
  if (!fs.existsSync(STORIES_DIR)) return [];

  const files = fs
    .readdirSync(STORIES_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .sort()
    .reverse();

  return files.map((file) => {
    const raw = fs.readFileSync(path.join(STORIES_DIR, file), "utf-8");
    const { data, content } = matter(raw);
    return {
      frontmatter: data as StoryFrontmatter,
      content,
      slug: file.replace(/\.mdx$/, ""),
    };
  });
}

export function getStoryByDate(date: string): Story | null {
  const filePath = path.join(STORIES_DIR, `${date}.mdx`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);
  return {
    frontmatter: data as StoryFrontmatter,
    content,
    slug: date,
  };
}

export function getLatestStory(): Story | null {
  const stories = getAllStories();
  return stories[0] ?? null;
}

export function getAdjacentStories(
  date: string
): { prev: Story | null; next: Story | null } {
  const stories = getAllStories().reverse(); // chronological order
  const idx = stories.findIndex((s) => s.slug === date);
  return {
    prev: idx > 0 ? stories[idx - 1] : null,
    next: idx < stories.length - 1 ? stories[idx + 1] : null,
  };
}

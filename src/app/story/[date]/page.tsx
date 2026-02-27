import { notFound } from "next/navigation";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { getAllStories, getStoryByDate, getAdjacentStories } from "@/lib/stories";
import { LessonBadge } from "@/components/LessonBadge";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ date: string }>;
}

export async function generateStaticParams() {
  const stories = getAllStories();
  return stories.map((story) => ({ date: story.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { date } = await params;
  const story = getStoryByDate(date);
  if (!story) return { title: "Story Not Found" };

  return {
    title: `${story.frontmatter.title} - Sumo Kittens`,
    description: story.frontmatter.synopsis,
    openGraph: {
      title: story.frontmatter.title,
      description: story.frontmatter.synopsis,
      images: story.frontmatter.illustrations?.[0]
        ? [story.frontmatter.illustrations[0]]
        : [],
    },
  };
}

export default async function StoryPage({ params }: PageProps) {
  const { date } = await params;
  const story = getStoryByDate(date);

  if (!story) notFound();

  const { prev, next } = getAdjacentStories(date);
  const { frontmatter, content } = story;
  const storyDate = parseISO(frontmatter.date);
  const illustrations = frontmatter.illustrations ?? [];

  // Split content into paragraphs for illustration interleaving
  const paragraphs = content.split(/\n\n+/).filter((p) => p.trim());

  // Place illustrations after every ~3 paragraphs
  const illustrationPositions = illustrations.map((_, i) =>
    Math.min(Math.floor(((i + 1) * paragraphs.length) / (illustrations.length + 1)), paragraphs.length - 1)
  );

  return (
    <article className="max-w-3xl mx-auto">
      {/* Header */}
      <header className="mb-8 text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <time className="text-sm font-medium text-[var(--foreground)]/50">
            {format(storyDate, "EEEE, MMMM d, yyyy")}
          </time>
          <LessonBadge theme={frontmatter.lessonTheme} />
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[var(--foreground)] mb-4">
          {frontmatter.title}
        </h1>
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {frontmatter.characters?.map((char) => (
            <span
              key={char}
              className="text-sm font-semibold bg-[var(--secondary-light)] text-[var(--foreground)]/70 px-3 py-1 rounded-full"
            >
              {char}
            </span>
          ))}
        </div>
      </header>

      {/* Story content with interleaved illustrations */}
      <div className="story-content bg-[var(--card-bg)] rounded-3xl p-6 sm:p-10 shadow-lg shadow-[var(--card-shadow)]">
        {paragraphs.map((paragraph, i) => {
          const illustrationIdx = illustrationPositions.indexOf(i);
          return (
            <div key={i}>
              <p className="text-[var(--foreground)]/85">{paragraph}</p>
              {illustrationIdx >= 0 && illustrations[illustrationIdx] && (
                <figure className="my-8 -mx-2 sm:-mx-4">
                  <div className="rounded-2xl overflow-hidden shadow-md">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={illustrations[illustrationIdx]}
                      alt={`Illustration ${illustrationIdx + 1} from ${frontmatter.title}`}
                      className="w-full h-auto"
                    />
                  </div>
                </figure>
              )}
            </div>
          );
        })}

        {/* Lesson callout */}
        <div className="mt-10 bg-[var(--accent-yellow)]/30 rounded-2xl p-6 border-2 border-[var(--accent-yellow)]">
          <div className="flex items-start gap-3">
            <span className="text-3xl shrink-0">🌟</span>
            <div>
              <h3 className="font-heading text-lg font-bold text-[var(--foreground)] mb-1">
                Today&apos;s Lesson
              </h3>
              <p className="text-[var(--foreground)]/80 text-lg">
                {frontmatter.lesson}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-8 flex justify-between items-center">
        {prev ? (
          <Link
            href={`/story/${prev.slug}`}
            className="flex items-center gap-2 font-heading font-semibold text-[var(--primary)] hover:text-[var(--foreground)] transition-colors"
          >
            <span>&larr;</span>
            <span className="text-sm">{prev.frontmatter.title}</span>
          </Link>
        ) : (
          <div />
        )}
        {next ? (
          <Link
            href={`/story/${next.slug}`}
            className="flex items-center gap-2 font-heading font-semibold text-[var(--primary)] hover:text-[var(--foreground)] transition-colors"
          >
            <span className="text-sm">{next.frontmatter.title}</span>
            <span>&rarr;</span>
          </Link>
        ) : (
          <div />
        )}
      </nav>
    </article>
  );
}

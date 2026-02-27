import Link from "next/link";
import { format, parseISO } from "date-fns";
import type { Story } from "@/lib/stories";
import { LessonBadge } from "./LessonBadge";

interface StoryCardProps {
  story: Story;
  featured?: boolean;
}

export function StoryCard({ story, featured = false }: StoryCardProps) {
  const { frontmatter, slug } = story;
  const date = parseISO(frontmatter.date);
  const illustration = frontmatter.illustrations?.[0];

  if (featured) {
    return (
      <Link href={`/story/${slug}`} className="block group">
        <article className="bg-[var(--card-bg)] rounded-3xl overflow-hidden shadow-lg shadow-[var(--card-shadow)] hover:shadow-xl hover:shadow-[var(--card-shadow)] transition-all duration-300 hover:-translate-y-1">
          {illustration && (
            <div className="relative h-64 sm:h-80 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={illustration}
                alt={frontmatter.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-4 left-4">
                <span className="bg-[var(--primary)] text-white font-heading font-bold text-sm px-4 py-1.5 rounded-full shadow-md">
                  Today&apos;s Story
                </span>
              </div>
            </div>
          )}
          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-3">
              <time className="text-sm font-medium text-[var(--foreground)]/50">
                {format(date, "EEEE, MMMM d, yyyy")}
              </time>
              <LessonBadge theme={frontmatter.lessonTheme} />
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[var(--foreground)] mb-3 group-hover:text-[var(--primary)] transition-colors">
              {frontmatter.title}
            </h2>
            <p className="text-[var(--foreground)]/70 text-lg leading-relaxed mb-4">
              {frontmatter.synopsis}
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              {frontmatter.characters?.map((char) => (
                <span
                  key={char}
                  className="text-xs font-semibold bg-[var(--secondary-light)] text-[var(--foreground)]/70 px-3 py-1 rounded-full"
                >
                  {char}
                </span>
              ))}
            </div>
          </div>
        </article>
      </Link>
    );
  }

  return (
    <Link href={`/story/${slug}`} className="block group">
      <article className="bg-[var(--card-bg)] rounded-2xl overflow-hidden shadow-md shadow-[var(--card-shadow)] hover:shadow-lg hover:shadow-[var(--card-shadow)] transition-all duration-300 hover:-translate-y-1 flex flex-col sm:flex-row">
        {illustration && (
          <div className="relative w-full sm:w-48 h-40 sm:h-auto shrink-0 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={illustration}
              alt={frontmatter.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        )}
        <div className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <time className="text-xs font-medium text-[var(--foreground)]/50">
              {format(date, "MMM d, yyyy")}
            </time>
            <LessonBadge theme={frontmatter.lessonTheme} size="sm" />
          </div>
          <h3 className="font-heading text-xl font-bold text-[var(--foreground)] mb-2 group-hover:text-[var(--primary)] transition-colors">
            {frontmatter.title}
          </h3>
          <p className="text-sm text-[var(--foreground)]/60 line-clamp-2">
            {frontmatter.synopsis}
          </p>
        </div>
      </article>
    </Link>
  );
}

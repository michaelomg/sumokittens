import { getAllStories } from "@/lib/stories";
import { StoryCard } from "@/components/StoryCard";

export default function Home() {
  const stories = getAllStories();
  const latestStory = stories[0];
  const olderStories = stories.slice(1);

  return (
    <div>
      {/* Hero section */}
      <section className="text-center mb-12">
        <h1 className="font-heading text-4xl sm:text-5xl font-bold text-[var(--primary)] mb-3">
          Welcome to Sumo Kittens!
        </h1>
        <p className="text-lg sm:text-xl text-[var(--foreground)]/60 max-w-2xl mx-auto">
          Join Mochi, Boba, Daisy, Thunder, and Sensei Whiskers on a brand new
          adventure every single day!
        </p>
      </section>

      {/* Latest story (featured) */}
      {latestStory ? (
        <section className="mb-12">
          <StoryCard story={latestStory} featured />
        </section>
      ) : (
        <section className="text-center py-16">
          <div className="bg-[var(--card-bg)] rounded-3xl p-12 shadow-lg shadow-[var(--card-shadow)] max-w-lg mx-auto">
            <p className="text-6xl mb-4">🐱</p>
            <h2 className="font-heading text-2xl font-bold text-[var(--foreground)] mb-3">
              The First Story is Coming Soon!
            </h2>
            <p className="text-[var(--foreground)]/60">
              Our sumo kittens are warming up for their very first adventure.
              Check back tomorrow!
            </p>
          </div>
        </section>
      )}

      {/* Story archive */}
      {olderStories.length > 0 && (
        <section>
          <h2 className="font-heading text-2xl font-bold text-[var(--foreground)] mb-6">
            Previous Adventures
          </h2>
          <div className="space-y-4">
            {olderStories.map((story) => (
              <StoryCard key={story.slug} story={story} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

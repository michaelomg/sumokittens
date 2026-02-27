import { CharacterProfile } from "@/components/CharacterProfile";
import characters from "@/lib/characters.json";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Meet the Characters - Sumo Kittens",
  description:
    "Meet Mochi, Boba, Daisy, Thunder, and Sensei Whiskers — the lovable sumo wrestler kittens of Pawsville!",
};

export default function CharactersPage() {
  return (
    <div>
      <section className="text-center mb-10">
        <h1 className="font-heading text-4xl sm:text-5xl font-bold text-[var(--primary)] mb-3">
          Meet the Sumo Kittens!
        </h1>
        <p className="text-lg text-[var(--foreground)]/60 max-w-2xl mx-auto">
          {characters.setting}
        </p>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {characters.characters.map((character) => (
          <CharacterProfile key={character.id} character={character} />
        ))}
      </div>
    </div>
  );
}

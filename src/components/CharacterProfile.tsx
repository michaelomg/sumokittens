interface CharacterProfileProps {
  character: {
    id: string;
    name: string;
    role: string;
    color: string;
    eyes: string;
    personality: string[];
    traits: string;
    appearance: string;
    catchphrase: string;
  };
}

const beltColors: Record<string, string> = {
  mochi: "#87CEEB",
  boba: "#9B59B6",
  daisy: "#FFB6C1",
  thunder: "#E74C3C",
  "sensei-whiskers": "#F1C40F",
};

export function CharacterProfile({ character }: CharacterProfileProps) {
  const beltColor = beltColors[character.id] || "#87CEEB";

  return (
    <div className="bg-[var(--card-bg)] rounded-3xl overflow-hidden shadow-lg shadow-[var(--card-shadow)] hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      <div
        className="h-3 w-full"
        style={{ backgroundColor: beltColor }}
      />
      <div className="p-6 text-center">
        {/* Character portrait */}
        <div className="w-36 h-36 mx-auto mb-4 rounded-full overflow-hidden bg-[#FFF5E6] border-4 border-white shadow-md">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/characters/${character.id}.svg`}
            alt={character.name}
            className="w-full h-full object-cover"
          />
        </div>

        <h3 className="font-heading text-2xl font-bold text-[var(--foreground)] mb-1">
          {character.name}
        </h3>
        <p
          className="text-sm font-semibold uppercase tracking-wider mb-3"
          style={{ color: beltColor }}
        >
          {character.role}
        </p>

        {/* Personality tags */}
        <div className="flex flex-wrap justify-center gap-1.5 mb-4">
          {character.personality.map((trait) => (
            <span
              key={trait}
              className="text-xs font-medium bg-[var(--background)] text-[var(--foreground)]/70 px-2.5 py-1 rounded-full"
            >
              {trait}
            </span>
          ))}
        </div>

        <p className="text-sm text-[var(--foreground)]/70 leading-relaxed mb-4">
          {character.traits}
        </p>

        {/* Catchphrase */}
        <div className="bg-[var(--background)] rounded-2xl p-3">
          <p className="text-sm italic text-[var(--foreground)]/60">
            &ldquo;{character.catchphrase}&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
}

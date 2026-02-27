const themeConfig: Record<string, { emoji: string; color: string }> = {
  respect: { emoji: "🙏", color: "bg-[var(--accent-purple)]" },
  courage: { emoji: "🦁", color: "bg-[var(--accent-yellow)]" },
  honesty: { emoji: "💎", color: "bg-[var(--secondary-light)]" },
  friendship: { emoji: "🤝", color: "bg-[var(--accent-pink)]" },
  empathy: { emoji: "💗", color: "bg-[var(--accent-pink)]" },
  resilience: { emoji: "💪", color: "bg-[var(--accent-green)]" },
  "self-worth": { emoji: "⭐", color: "bg-[var(--accent-yellow)]" },
  "celebrating differences": { emoji: "🌈", color: "bg-[var(--accent-purple)]" },
  responsibility: { emoji: "🎯", color: "bg-[var(--secondary-light)]" },
  gratitude: { emoji: "🌻", color: "bg-[var(--accent-yellow)]" },
  perseverance: { emoji: "🏔️", color: "bg-[var(--accent-green)]" },
  kindness: { emoji: "🌸", color: "bg-[var(--accent-pink)]" },
  teamwork: { emoji: "🐾", color: "bg-[var(--primary-light)]" },
  forgiveness: { emoji: "🕊️", color: "bg-[var(--secondary-light)]" },
  patience: { emoji: "🐢", color: "bg-[var(--accent-green)]" },
  humility: { emoji: "🌿", color: "bg-[var(--accent-green)]" },
  generosity: { emoji: "🎁", color: "bg-[var(--accent-purple)]" },
  curiosity: { emoji: "🔭", color: "bg-[var(--secondary-light)]" },
  integrity: { emoji: "🛡️", color: "bg-[var(--accent-yellow)]" },
  compassion: { emoji: "🤗", color: "bg-[var(--accent-pink)]" },
};

interface LessonBadgeProps {
  theme: string;
  size?: "sm" | "md";
}

export function LessonBadge({ theme, size = "md" }: LessonBadgeProps) {
  const config = themeConfig[theme] ?? { emoji: "✨", color: "bg-[var(--accent-yellow)]" };

  return (
    <span
      className={`inline-flex items-center gap-1 ${config.color} rounded-full font-semibold capitalize ${
        size === "sm" ? "text-xs px-2 py-0.5" : "text-xs px-3 py-1"
      }`}
    >
      <span>{config.emoji}</span>
      {theme}
    </span>
  );
}

import fs from "fs";
import path from "path";
import { format } from "date-fns";
import {
  getZGBroker,
  findLLMService,
  chatCompletion,
} from "./0g-client";
import characters from "./characters.json";

const STORIES_DIR = path.join(process.cwd(), "content", "stories");
const STATE_PATH = path.join(process.cwd(), "src", "lib", "story-state.json");

interface StoryState {
  currentArc: string;
  totalStoriesGenerated: number;
  lastStoryDate: string;
  recentPlotPoints: string[];
  characterStates: Record<string, string>;
  openThreads: string[];
  lessonsUsed: string[];
  lessonsAvailable: string[];
}

function loadState(): StoryState {
  return JSON.parse(fs.readFileSync(STATE_PATH, "utf-8"));
}

function saveState(state: StoryState): void {
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2));
}

function buildCharacterContext(): string {
  return characters.characters
    .map(
      (c) =>
        `**${c.name}** (${c.role}): ${c.traits} Appearance: ${c.appearance} Catchphrase: "${c.catchphrase}"`
    )
    .join("\n\n");
}

function pickLesson(state: StoryState): string {
  if (state.lessonsAvailable.length === 0) {
    // Recycle lessons
    state.lessonsAvailable = [
      "courage", "honesty", "friendship", "empathy", "resilience",
      "self-worth", "celebrating differences", "responsibility", "gratitude",
      "perseverance", "kindness", "teamwork", "forgiveness", "patience",
      "humility", "generosity", "curiosity", "integrity", "compassion",
    ].filter((l) => !state.lessonsUsed.slice(-5).includes(l));
  }
  const idx = Math.floor(Math.random() * state.lessonsAvailable.length);
  return state.lessonsAvailable.splice(idx, 1)[0];
}

function buildStoryPrompt(state: StoryState, lesson: string): string {
  const storyType =
    Math.random() > 0.3 ? "continuation" : "side story";

  return `You are a beloved children's story author writing the next episode of "Sumo Kittens" — a daily adventure series for kids ages 5-10.

## Setting
${characters.setting}

## Characters
${buildCharacterContext()}

## Story So Far
Current arc: ${state.currentArc}

Recent events:
${state.recentPlotPoints.map((p) => `- ${p}`).join("\n")}

Character states:
${Object.entries(state.characterStates)
  .map(([name, status]) => `- ${name}: ${status}`)
  .join("\n")}

Open story threads:
${state.openThreads.map((t) => `- ${t}`).join("\n")}

## Your Task
Write a ${storyType} of the previous day's story. The story must:

1. Be at least 250 words (aim for 300-400 words)
2. Feature at least 2-3 of the main characters by name
3. Stay consistent with character personalities and the ongoing plot
4. Be written in simple, warm language appropriate for ages 5-10
5. Include dialogue that sounds natural for each character (use their catchphrases occasionally)
6. End with a clear, gently stated lesson about **${lesson}** that feels natural to the story — not preachy
7. Include 2-3 moments that would make great illustrations (describe these vividly)
8. Leave at least one thread open for tomorrow's story
9. Have a fun, engaging title

## Output Format
Respond in EXACTLY this format (no extra text before or after):

TITLE: [Your story title]
TYPE: ${storyType === "continuation" ? "continuation" : "side-story"}
CHARACTERS: [comma-separated character names featured]
LESSON_THEME: ${lesson}
LESSON: [One sentence stating the lesson in kid-friendly language]
SYNOPSIS: [2-3 sentence summary]
ILLUSTRATION_1: [Vivid description of first key visual scene for an illustrator]
ILLUSTRATION_2: [Vivid description of second key visual scene for an illustrator]
ILLUSTRATION_3: [Vivid description of third key visual scene for an illustrator]

---STORY---
[The full story text here, with paragraphs separated by blank lines]
---END---

NEW_ARC: [Brief description of where the story arc is now heading]
PLOT_POINTS: [3 key events from this story, comma-separated]
CHARACTER_UPDATES: [character_id:new_state, separated by |]
OPEN_THREADS: [2-3 story threads left open, comma-separated]`;
}

interface GeneratedStory {
  title: string;
  type: "continuation" | "side-story";
  characters: string[];
  lessonTheme: string;
  lesson: string;
  synopsis: string;
  illustrations: string[];
  content: string;
  newArc: string;
  plotPoints: string[];
  characterUpdates: Record<string, string>;
  openThreads: string[];
}

function parseStoryResponse(response: string): GeneratedStory {
  const getField = (name: string): string => {
    const regex = new RegExp(`^${name}:\\s*(.+)$`, "m");
    const match = response.match(regex);
    return match?.[1]?.trim() ?? "";
  };

  const storyMatch = response.match(/---STORY---\s*([\s\S]*?)\s*---END---/);
  const content = storyMatch?.[1]?.trim() ?? "";

  const characterUpdates: Record<string, string> = {};
  const updateStr = getField("CHARACTER_UPDATES");
  if (updateStr) {
    updateStr.split("|").forEach((pair) => {
      const [id, state] = pair.split(":").map((s) => s.trim());
      if (id && state) characterUpdates[id] = state;
    });
  }

  return {
    title: getField("TITLE"),
    type: (getField("TYPE") as "continuation" | "side-story") || "continuation",
    characters: getField("CHARACTERS")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    lessonTheme: getField("LESSON_THEME"),
    lesson: getField("LESSON"),
    synopsis: getField("SYNOPSIS"),
    illustrations: [
      getField("ILLUSTRATION_1"),
      getField("ILLUSTRATION_2"),
      getField("ILLUSTRATION_3"),
    ].filter(Boolean),
    content,
    newArc: getField("NEW_ARC"),
    plotPoints: getField("PLOT_POINTS")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    characterUpdates,
    openThreads: getField("OPEN_THREADS")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  };
}

function createMDXFile(story: GeneratedStory, date: string, illustrationPaths: string[]): string {
  const frontmatter = {
    title: story.title,
    date,
    characters: story.characters,
    lesson: story.lesson,
    lessonTheme: story.lessonTheme,
    synopsis: story.synopsis,
    illustrations: illustrationPaths,
    previousStory: null as string | null,
    storyType: story.type,
  };

  // Find previous story date
  const files = fs.existsSync(STORIES_DIR)
    ? fs.readdirSync(STORIES_DIR).filter((f) => f.endsWith(".mdx")).sort()
    : [];
  if (files.length > 0) {
    frontmatter.previousStory = files[files.length - 1].replace(/\.mdx$/, "");
  }

  const fm = Object.entries(frontmatter)
    .map(([key, val]) => {
      if (Array.isArray(val)) {
        return `${key}:\n${val.map((v) => `  - "${v}"`).join("\n")}`;
      }
      if (val === null) return `${key}: null`;
      return `${key}: "${val}"`;
    })
    .join("\n");

  return `---\n${fm}\n---\n\n${story.content}\n`;
}

export async function generateDailyStory(
  dateOverride?: string
): Promise<{ date: string; story: GeneratedStory }> {
  const date = dateOverride ?? format(new Date(), "yyyy-MM-dd");

  // Idempotency check
  const existingFile = path.join(STORIES_DIR, `${date}.mdx`);
  if (fs.existsSync(existingFile)) {
    throw new Error(`Story already exists for ${date}. Skipping generation.`);
  }

  const state = loadState();
  const lesson = pickLesson(state);

  const broker = await getZGBroker();
  const llmService = await findLLMService(broker);

  if (!llmService) {
    throw new Error("No LLM service available on 0G Compute Network");
  }

  const prompt = buildStoryPrompt(state, lesson);
  const response = await chatCompletion(broker, llmService, [
    { role: "system", content: "You are a children's story author. Follow the output format exactly." },
    { role: "user", content: prompt },
  ], { temperature: 0.85, max_tokens: 2500 });

  const story = parseStoryResponse(response);

  // Validate minimum word count
  const wordCount = story.content.split(/\s+/).length;
  if (wordCount < 250) {
    throw new Error(`Story too short: ${wordCount} words (minimum 250)`);
  }

  // Placeholder illustration paths (actual generation happens separately)
  const illustrationPaths = story.illustrations.map(
    (_, i) => `/stories/${date}/illustration-${i + 1}.webp`
  );

  // Ensure directories exist
  fs.mkdirSync(STORIES_DIR, { recursive: true });
  fs.mkdirSync(path.join(process.cwd(), "public", "stories", date), {
    recursive: true,
  });

  // Write MDX file
  const mdxContent = createMDXFile(story, date, illustrationPaths);
  fs.writeFileSync(existingFile, mdxContent);

  // Update state
  state.currentArc = story.newArc || state.currentArc;
  state.totalStoriesGenerated += 1;
  state.lastStoryDate = date;
  state.recentPlotPoints = [
    ...story.plotPoints,
    ...state.recentPlotPoints,
  ].slice(0, 10);
  state.characterStates = {
    ...state.characterStates,
    ...story.characterUpdates,
  };
  state.openThreads = story.openThreads.length > 0
    ? story.openThreads
    : state.openThreads;
  state.lessonsUsed.push(lesson);
  saveState(state);

  return { date, story };
}

export { type GeneratedStory };

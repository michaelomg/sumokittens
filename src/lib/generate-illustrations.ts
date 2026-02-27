import fs from "fs";
import path from "path";
import {
  getZGBroker,
  findImageService,
  generateImage,
  type ZGBroker,
  type ServiceInfo,
} from "./0g-client";
import characters from "./characters.json";

const PUBLIC_DIR = path.join(process.cwd(), "public");

function buildCharacterAppearances(): string {
  return characters.characters
    .map((c) => `${c.name}: ${c.appearance}`)
    .join(". ");
}

function buildImagePrompt(sceneDescription: string): string {
  return `${characters.artStyle}. ${buildCharacterAppearances()}. Scene: ${sceneDescription}. No text or words in the image.`;
}

async function generateAndSaveImage(
  broker: ZGBroker,
  imageService: ServiceInfo,
  sceneDescription: string,
  outputPath: string
): Promise<void> {
  const prompt = buildImagePrompt(sceneDescription);

  const imageBuffer = await generateImage(broker, imageService, prompt, {
    width: 768,
    height: 512,
  });

  const dir = path.dirname(outputPath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(outputPath, imageBuffer);
}

function createPlaceholderSVG(
  sceneDescription: string,
  index: number
): Buffer {
  const colors = ["#FFB5C2", "#B5D8FF", "#C2FFB5", "#FFE5B5", "#D8B5FF"];
  const bgColor = colors[index % colors.length];
  const charIcons = ["🐱", "📖", "🎨", "⚡", "🥋"];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="768" height="512" viewBox="0 0 768 512">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${bgColor};stop-opacity:1" />
      <stop offset="100%" style="stop-color:#FFF5E6;stop-opacity:1" />
    </linearGradient>
    <filter id="shadow" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="2" dy="2" stdDeviation="3" flood-opacity="0.15"/>
    </filter>
  </defs>
  <rect width="768" height="512" fill="url(#bg)" rx="16"/>
  <rect x="24" y="24" width="720" height="464" fill="white" fill-opacity="0.4" rx="12" filter="url(#shadow)"/>
  <text x="384" y="220" text-anchor="middle" font-size="72" font-family="sans-serif">${charIcons[index % charIcons.length]}</text>
  <text x="384" y="290" text-anchor="middle" font-size="18" font-family="Georgia, serif" fill="#5A4A3A" font-style="italic">
    <tspan x="384" dy="0">${escapeXml(sceneDescription.slice(0, 60))}</tspan>
    <tspan x="384" dy="24">${escapeXml(sceneDescription.slice(60, 120))}</tspan>
  </text>
  <text x="384" y="460" text-anchor="middle" font-size="12" font-family="sans-serif" fill="#9A8A7A">
    Illustration will be generated via 0G Compute
  </text>
</svg>`;

  return Buffer.from(svg);
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function generateIllustrations(
  date: string,
  sceneDescriptions: string[]
): Promise<string[]> {
  const outputDir = path.join(PUBLIC_DIR, "stories", date);
  fs.mkdirSync(outputDir, { recursive: true });

  const paths: string[] = [];

  try {
    const broker = await getZGBroker();
    const imageService = await findImageService(broker);

    if (imageService) {
      // Use 0G Compute for image generation
      for (let i = 0; i < sceneDescriptions.length; i++) {
        const filename = `illustration-${i + 1}.webp`;
        const outputPath = path.join(outputDir, filename);
        await generateAndSaveImage(
          broker,
          imageService,
          sceneDescriptions[i],
          outputPath
        );
        paths.push(`/stories/${date}/${filename}`);
      }
      return paths;
    }
  } catch {
    console.warn(
      "0G image service unavailable, generating placeholder illustrations"
    );
  }

  // Fallback: generate placeholder SVG illustrations
  for (let i = 0; i < sceneDescriptions.length; i++) {
    const filename = `illustration-${i + 1}.svg`;
    const outputPath = path.join(outputDir, filename);
    const svg = createPlaceholderSVG(sceneDescriptions[i], i);
    fs.writeFileSync(outputPath, svg);
    paths.push(`/stories/${date}/${filename}`);
  }

  return paths;
}

export async function generateCharacterPortraits(): Promise<void> {
  const portraitDir = path.join(PUBLIC_DIR, "characters");
  fs.mkdirSync(portraitDir, { recursive: true });

  for (const character of characters.characters) {
    const portraitPath = path.join(portraitDir, `${character.id}.svg`);
    if (fs.existsSync(portraitPath)) continue;

    // Generate placeholder portraits
    const svg = createCharacterPortraitSVG(character);
    fs.writeFileSync(portraitPath, svg);
  }
}

interface CharacterData {
  id: string;
  name: string;
  color: string;
  eyes: string;
  role: string;
}

function createCharacterPortraitSVG(character: CharacterData): Buffer {
  const colorMap: Record<string, string> = {
    mochi: "#FFB074",
    boba: "#4A4A4A",
    daisy: "#FAFAFA",
    thunder: "#6B6B7B",
    "sensei-whiskers": "#B8B8C8",
  };

  const beltColors: Record<string, string> = {
    mochi: "#87CEEB",
    boba: "#9B59B6",
    daisy: "#FFB6C1",
    thunder: "#E74C3C",
    "sensei-whiskers": "#F1C40F",
  };

  const bodyColor = colorMap[character.id] || "#FFB074";
  const beltColor = beltColors[character.id] || "#87CEEB";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
  <defs>
    <radialGradient id="body-${character.id}" cx="50%" cy="50%">
      <stop offset="0%" style="stop-color:${bodyColor};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${adjustColor(bodyColor, -20)};stop-opacity:1" />
    </radialGradient>
  </defs>
  <!-- Background circle -->
  <circle cx="150" cy="150" r="140" fill="#FFF5E6" stroke="#F0E0D0" stroke-width="3"/>
  <!-- Body -->
  <ellipse cx="150" cy="190" rx="70" ry="80" fill="url(#body-${character.id})"/>
  <!-- Sumo belt -->
  <rect x="80" y="200" width="140" height="20" rx="10" fill="${beltColor}" opacity="0.9"/>
  <!-- Head -->
  <circle cx="150" cy="120" r="55" fill="url(#body-${character.id})"/>
  <!-- Ears -->
  <polygon points="105,80 115,45 130,75" fill="${bodyColor}" stroke="${adjustColor(bodyColor, -30)}" stroke-width="2"/>
  <polygon points="195,80 185,45 170,75" fill="${bodyColor}" stroke="${adjustColor(bodyColor, -30)}" stroke-width="2"/>
  <!-- Inner ears -->
  <polygon points="110,78 117,52 127,75" fill="#FFB6C1" opacity="0.5"/>
  <polygon points="190,78 183,52 173,75" fill="#FFB6C1" opacity="0.5"/>
  <!-- Eyes -->
  <ellipse cx="130" cy="115" rx="12" ry="14" fill="white"/>
  <ellipse cx="170" cy="115" rx="12" ry="14" fill="white"/>
  <circle cx="132" cy="113" r="7" fill="#2C3E50"/>
  <circle cx="172" cy="113" r="7" fill="#2C3E50"/>
  <circle cx="134" cy="110" r="2.5" fill="white"/>
  <circle cx="174" cy="110" r="2.5" fill="white"/>
  <!-- Nose -->
  <ellipse cx="150" cy="130" rx="6" ry="4" fill="#FFB6C1"/>
  <!-- Mouth -->
  <path d="M 142 136 Q 150 143 158 136" stroke="#5A4A3A" stroke-width="1.5" fill="none"/>
  <!-- Whiskers -->
  <line x1="100" y1="125" x2="128" y2="130" stroke="#5A4A3A" stroke-width="1" opacity="0.5"/>
  <line x1="100" y1="135" x2="128" y2="133" stroke="#5A4A3A" stroke-width="1" opacity="0.5"/>
  <line x1="172" y1="130" x2="200" y2="125" stroke="#5A4A3A" stroke-width="1" opacity="0.5"/>
  <line x1="172" y1="133" x2="200" y2="135" stroke="#5A4A3A" stroke-width="1" opacity="0.5"/>
  <!-- Name -->
  <text x="150" y="285" text-anchor="middle" font-size="16" font-family="Georgia, serif" fill="#5A4A3A" font-weight="bold">${character.name}</text>
</svg>`;

  return Buffer.from(svg);
}

function adjustColor(hex: string, amount: number): string {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

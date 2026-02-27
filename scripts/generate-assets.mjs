import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const PUBLIC = path.join(ROOT, "public");

// Character portrait generation
const characters = [
  { id: "mochi", name: "Mochi", bodyColor: "#FFB074", beltColor: "#87CEEB", role: "The Brave One" },
  { id: "boba", name: "Boba", bodyColor: "#4A4A4A", beltColor: "#9B59B6", role: "The Clever One" },
  { id: "daisy", name: "Daisy", bodyColor: "#F5F0EB", beltColor: "#FFB6C1", role: "The Creative One" },
  { id: "thunder", name: "Thunder", bodyColor: "#6B6B7B", beltColor: "#E74C3C", role: "The Gentle Giant" },
  { id: "sensei-whiskers", name: "Sensei Whiskers", bodyColor: "#B8B8C8", beltColor: "#F1C40F", role: "The Wise Teacher" },
];

function adjustColor(hex, amount) {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

function createPortraitSVG(char) {
  const { bodyColor, beltColor, name, id } = char;
  const darker = adjustColor(bodyColor, -25);

  // Special features per character
  const extras = {
    mochi: `<!-- Ear notch -->
    <polygon points="103,80 113,47 128,75" fill="${bodyColor}" stroke="${darker}" stroke-width="2"/>
    <path d="M 108 60 L 112 55 L 116 62" fill="none" stroke="${darker}" stroke-width="1.5"/>`,

    boba: `<!-- Spectacles -->
    <circle cx="130" cy="115" r="16" fill="none" stroke="#8B7355" stroke-width="2"/>
    <circle cx="170" cy="115" r="16" fill="none" stroke="#8B7355" stroke-width="2"/>
    <line x1="146" y1="115" x2="154" y2="115" stroke="#8B7355" stroke-width="2"/>
    <!-- Book in belt -->
    <rect x="175" y="195" width="15" height="22" rx="2" fill="#8B4513" transform="rotate(10,182,206)"/>
    <rect x="177" y="197" width="11" height="18" rx="1" fill="#F5DEB3" transform="rotate(10,182,206)"/>`,

    daisy: `<!-- Peach eye patch -->
    <ellipse cx="170" cy="105" rx="22" ry="18" fill="#FFDAB9" opacity="0.7"/>
    <!-- Paint smudges on paws -->
    <circle cx="110" cy="255" r="4" fill="#FF6B6B" opacity="0.5"/>
    <circle cx="118" cy="258" r="3" fill="#4ECDC4" opacity="0.5"/>
    <circle cx="182" cy="253" r="3.5" fill="#FFE66D" opacity="0.5"/>`,

    thunder: `<!-- Lightning bolt stripe -->
    <path d="M 145 70 L 150 85 L 143 85 L 155 100 L 148 100 L 158 70 Z" fill="#C0C0C0" opacity="0.8"/>`,

    "sensei-whiskers": `<!-- Bamboo stick -->
    <line x1="85" y1="170" x2="65" y2="280" stroke="#8B7355" stroke-width="4" stroke-linecap="round"/>
    <line x1="65" y1="280" x2="62" y2="290" stroke="#6B5335" stroke-width="3" stroke-linecap="round"/>
    <!-- Extra long whiskers -->
    <line x1="90" y1="128" x2="55" y2="120" stroke="#FFFFFF" stroke-width="1.5" opacity="0.8"/>
    <line x1="90" y1="138" x2="55" y2="140" stroke="#FFFFFF" stroke-width="1.5" opacity="0.8"/>
    <line x1="90" y1="133" x2="58" y2="130" stroke="#FFFFFF" stroke-width="1.5" opacity="0.8"/>
    <line x1="210" y1="128" x2="245" y2="120" stroke="#FFFFFF" stroke-width="1.5" opacity="0.8"/>
    <line x1="210" y1="138" x2="245" y2="140" stroke="#FFFFFF" stroke-width="1.5" opacity="0.8"/>
    <line x1="210" y1="133" x2="242" y2="130" stroke="#FFFFFF" stroke-width="1.5" opacity="0.8"/>`,
  };

  // Bigger body for Thunder and Sensei
  const bodyRX = id === "thunder" ? 80 : id === "sensei-whiskers" ? 75 : 70;
  const bodyRY = id === "thunder" ? 88 : id === "sensei-whiskers" ? 82 : 80;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
  <defs>
    <radialGradient id="bg-grad" cx="50%" cy="40%">
      <stop offset="0%" style="stop-color:#FFF8F0;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#FFE8D0;stop-opacity:1" />
    </radialGradient>
    <radialGradient id="body-grad" cx="50%" cy="40%">
      <stop offset="0%" style="stop-color:${adjustColor(bodyColor, 15)};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${bodyColor};stop-opacity:1" />
    </radialGradient>
    <filter id="soft-shadow">
      <feDropShadow dx="0" dy="2" stdDeviation="3" flood-opacity="0.1"/>
    </filter>
  </defs>

  <!-- Background -->
  <circle cx="150" cy="150" r="145" fill="url(#bg-grad)" stroke="#F0E0D0" stroke-width="2"/>

  <!-- Body -->
  <ellipse cx="150" cy="195" rx="${bodyRX}" ry="${bodyRY}" fill="url(#body-grad)" filter="url(#soft-shadow)"/>

  <!-- White belly -->
  <ellipse cx="150" cy="200" rx="40" ry="50" fill="white" opacity="0.3"/>

  <!-- Sumo belt -->
  <rect x="${150 - bodyRX + 5}" y="205" width="${(bodyRX - 5) * 2}" height="22" rx="11" fill="${beltColor}" opacity="0.9"/>
  <rect x="${150 - bodyRX + 8}" y="212" width="${(bodyRX - 8) * 2}" height="4" rx="2" fill="white" opacity="0.2"/>

  <!-- Head -->
  <circle cx="150" cy="120" r="55" fill="url(#body-grad)" filter="url(#soft-shadow)"/>

  <!-- Ears -->
  <polygon points="105,80 115,45 130,75" fill="${bodyColor}" stroke="${darker}" stroke-width="2"/>
  <polygon points="195,80 185,45 170,75" fill="${bodyColor}" stroke="${darker}" stroke-width="2"/>
  <!-- Inner ears -->
  <polygon points="110,78 117,52 127,75" fill="#FFB6C1" opacity="0.4"/>
  <polygon points="190,78 183,52 173,75" fill="#FFB6C1" opacity="0.4"/>

  <!-- Eyes -->
  <ellipse cx="130" cy="115" rx="13" ry="15" fill="white"/>
  <ellipse cx="170" cy="115" rx="13" ry="15" fill="white"/>
  <circle cx="132" cy="113" r="8" fill="#2C3E50"/>
  <circle cx="172" cy="113" r="8" fill="#2C3E50"/>
  <circle cx="135" cy="109" r="3" fill="white"/>
  <circle cx="175" cy="109" r="3" fill="white"/>

  <!-- Nose -->
  <ellipse cx="150" cy="132" rx="7" ry="5" fill="#FFB6C1"/>

  <!-- Mouth -->
  <path d="M 140 138 Q 145 144 150 138 Q 155 144 160 138" stroke="#5A4A3A" stroke-width="1.5" fill="none"/>

  <!-- Whiskers -->
  <line x1="95" y1="128" x2="125" y2="133" stroke="#5A4A3A" stroke-width="1" opacity="0.4"/>
  <line x1="95" y1="138" x2="125" y2="136" stroke="#5A4A3A" stroke-width="1" opacity="0.4"/>
  <line x1="175" y1="133" x2="205" y2="128" stroke="#5A4A3A" stroke-width="1" opacity="0.4"/>
  <line x1="175" y1="136" x2="205" y2="138" stroke="#5A4A3A" stroke-width="1" opacity="0.4"/>

  <!-- Paws -->
  <ellipse cx="105" cy="258" rx="18" ry="12" fill="${bodyColor}" filter="url(#soft-shadow)"/>
  <ellipse cx="195" cy="258" rx="18" ry="12" fill="${bodyColor}" filter="url(#soft-shadow)"/>

  <!-- Character-specific extras -->
  ${extras[id] || ""}

  <!-- Name plate -->
  <rect x="95" y="272" width="110" height="24" rx="12" fill="white" opacity="0.8" filter="url(#soft-shadow)"/>
  <text x="150" y="289" text-anchor="middle" font-size="14" font-family="Georgia, serif" fill="#5A4A3A" font-weight="bold">${name}</text>
</svg>`;
}

// Story illustration generation
function createIllustrationSVG(scene, index) {
  const bgGradients = [
    ["#FFE5B5", "#FFB5C2"],
    ["#B5D8FF", "#D8B5FF"],
    ["#B5E8C3", "#FFE5B5"],
  ];
  const [color1, color2] = bgGradients[index % bgGradients.length];
  const sceneIcons = ["🏯", "🐱🐱", "🌅"];
  const sceneIcon = sceneIcons[index % sceneIcons.length];

  // Truncate scene description for display
  const lines = [];
  const words = scene.split(" ");
  let line = "";
  for (const word of words) {
    if ((line + " " + word).length > 50) {
      lines.push(line.trim());
      line = word;
    } else {
      line += " " + word;
    }
  }
  if (line.trim()) lines.push(line.trim());
  const displayLines = lines.slice(0, 3);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="768" height="512" viewBox="0 0 768 512">
  <defs>
    <linearGradient id="bg-${index}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${color1};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${color2};stop-opacity:1" />
    </linearGradient>
    <filter id="card-shadow-${index}">
      <feDropShadow dx="0" dy="4" stdDeviation="8" flood-opacity="0.1"/>
    </filter>
  </defs>

  <rect width="768" height="512" fill="url(#bg-${index})" rx="20"/>

  <!-- Decorative circles -->
  <circle cx="100" cy="100" r="60" fill="white" opacity="0.15"/>
  <circle cx="668" cy="412" r="80" fill="white" opacity="0.1"/>
  <circle cx="600" cy="80" r="40" fill="white" opacity="0.12"/>

  <!-- Center card -->
  <rect x="134" y="106" width="500" height="300" rx="20" fill="white" opacity="0.6" filter="url(#card-shadow-${index})"/>

  <!-- Scene icon -->
  <text x="384" y="210" text-anchor="middle" font-size="80">${sceneIcon}</text>

  <!-- Scene description -->
  ${displayLines.map((l, i) => `<text x="384" y="${270 + i * 28}" text-anchor="middle" font-size="16" font-family="Georgia, serif" fill="#5A4A3A" font-style="italic">${escapeXml(l)}</text>`).join("\n  ")}

  <!-- Footer -->
  <text x="384" y="470" text-anchor="middle" font-size="13" font-family="sans-serif" fill="#5A4A3A" opacity="0.4">Sumo Kittens - Illustration ${index + 1}</text>
</svg>`;
}

function escapeXml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

// Generate character portraits
const charDir = path.join(PUBLIC, "characters");
fs.mkdirSync(charDir, { recursive: true });
for (const char of characters) {
  const svg = createPortraitSVG(char);
  fs.writeFileSync(path.join(charDir, `${char.id}.svg`), svg);
  console.log(`Generated portrait: ${char.id}.svg`);
}

// Generate sample story illustrations
const scenes = [
  "Four little kittens walking up a hill toward an old wooden dojo in the golden morning sunlight, each wearing a colorful sumo belt",
  "Sensei Whiskers standing in the dojo welcoming the kittens, morning light streaming through the wooden doors, bamboo stick in paw",
  "The four kittens bowing to each other in pairs inside the dojo, with gentle smiles on their faces, Sensei Whiskers watching proudly",
];

const storyDir = path.join(PUBLIC, "stories", "2026-02-27");
fs.mkdirSync(storyDir, { recursive: true });
for (let i = 0; i < scenes.length; i++) {
  const svg = createIllustrationSVG(scenes[i], i);
  fs.writeFileSync(path.join(storyDir, `illustration-${i + 1}.svg`), svg);
  console.log(`Generated illustration: illustration-${i + 1}.svg`);
}

console.log("\nAll assets generated successfully!");

// Génère public/og-image.png (1200 × 630) : node scripts/og-image.mjs
import sharp from 'sharp';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#FFFFFF"/>
  <rect x="700" y="0" width="500" height="630" fill="#FBEEF4"/>
  <circle cx="950" cy="315" r="150" fill="none" stroke="#E6D2D1" stroke-width="18"/>
  <circle cx="950" cy="315" r="150" fill="none" stroke="#B92678" stroke-width="18" stroke-linecap="round"
    stroke-dasharray="942" stroke-dashoffset="330" transform="rotate(-90 950 315)"/>
  <text x="80" y="120" font-family="Helvetica, Arial, sans-serif" font-size="40" font-weight="600" fill="#2B1E20">Sana Health</text>
  <text x="80" y="300" font-family="Georgia, serif" font-size="68" fill="#2B1E20">Un nouveau regard</text>
  <text x="80" y="380" font-family="Georgia, serif" font-size="68" fill="#2B1E20">sur votre santé.</text>
  <text x="80" y="500" font-family="Helvetica, Arial, sans-serif" font-size="28" fill="#5E4A4C">Rejoignez la liste d'attente du pilote</text>
  <rect x="80" y="540" width="80" height="4" fill="#B92678"/>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile('public/og-image.png');
console.log('public/og-image.png généré');

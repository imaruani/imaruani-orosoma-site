// Génère public/og-image.png (1200 × 630) : node scripts/og-image.mjs
import sharp from 'sharp';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#00182C"/>
  <circle cx="1000" cy="80" r="420" fill="#FE2C77" opacity="0.10"/>
  <g transform="translate(40 110) scale(1.15)">
    <g font-family="Georgia, serif" font-size="104" letter-spacing="6" fill="#FFFFFF">
      <text x="300" y="112" text-anchor="middle">ORO</text>
      <text x="128" y="222">SO</text>
      <text x="420" y="222">A</text>
    </g>
    <path d="M122 147 H282 C298 147 300 200 311 200 C322 200 322 150 334 150 C346 150 346 222 357 222 C368 222 368 150 380 150 C392 150 392 218 404 230 C410 236 418 237 430 237 H520" fill="none" stroke="#FE2C77" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <text x="690" y="270" font-family="Georgia, serif" font-size="46" fill="#FFFFFF">La prise de sang</text>
  <text x="690" y="330" font-family="Georgia, serif" font-size="46" fill="#FFFFFF">de votre santé orale.</text>
  <text x="690" y="410" font-family="Helvetica, Arial, sans-serif" font-size="24" fill="#FE2C77">1 adulte sur 2 est concerné.</text>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile('public/og-image.png');
console.log('public/og-image.png généré');

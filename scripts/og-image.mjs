// Génère public/og-image.png (1200 × 630) : node scripts/og-image.mjs
import sharp from 'sharp';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#00182C"/>
  <circle cx="1000" cy="80" r="420" fill="#FE2C77" opacity="0.10"/>
  <g transform="translate(40 110) scale(1.15)">
    <g font-family="Georgia, serif" font-size="104" letter-spacing="6" fill="#FFFFFF">
      <text x="303" y="112" text-anchor="middle">NAGU</text>
      <text x="128" y="222">M</text>
      <text x="390" y="222">Y</text>
    </g>
    <path d="M122 147 H252 C268 147 270 200 281 200 C292 200 292 150 304 150 C316 150 316 222 327 222 C338 222 338 150 350 150 C362 150 362 218 374 230 C380 236 388 237 400 237 H485" fill="none" stroke="#FE2C77" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <text x="690" y="270" font-family="Georgia, serif" font-size="46" fill="#FFFFFF">La prise de sang</text>
  <text x="690" y="330" font-family="Georgia, serif" font-size="46" fill="#FFFFFF">de votre santé orale.</text>
  <text x="690" y="410" font-family="Helvetica, Arial, sans-serif" font-size="24" fill="#FE2C77">1 adulte sur 2 est concerné.</text>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile('public/og-image.png');
console.log('public/og-image.png généré');

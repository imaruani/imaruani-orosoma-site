// Génère public/og-image.png (1200 × 630) : node scripts/og-image.mjs
import sharp from 'sharp';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#F7EFEC"/>
  <rect x="760" y="0" width="440" height="630" fill="#FE2C77"/>
  <g transform="translate(830 120) scale(3)">
    <text x="0" y="74" font-size="104" font-family="Georgia, serif" fill="#FFFFFF">S</text>
    <text x="30" y="122" font-size="104" font-family="Georgia, serif" fill="#FFFFFF">O</text>
    <line x1="20" y1="128" x2="84" y2="0" stroke="#FFFFFF" stroke-width="0.8"/>
    <path d="M46 92 H59 L62 88 L65 75 L69 104 L72 90 L74 94 H110" fill="none" stroke="#00182C" stroke-width="1.4"/>
    <circle cx="113" cy="94" r="2.6" fill="#00182C"/>
  </g>
  <text x="80" y="140" font-family="Helvetica, Arial, sans-serif" font-size="22" letter-spacing="5" fill="#C80F57">SANA HEALTH · MESURER · PRÉVENIR · DURER</text>
  <text x="80" y="290" font-family="Georgia, serif" font-size="64" letter-spacing="3" fill="#00182C">UN NOUVEAU REGARD</text>
  <text x="80" y="370" font-family="Georgia, serif" font-size="64" letter-spacing="3" fill="#00182C">SUR VOTRE SANTÉ.</text>
  <text x="80" y="470" font-family="Georgia, serif" font-style="italic" font-size="34" fill="#C80F57">Rejoignez la liste d'attente du pilote.</text>
  <path d="M80 540 H260 L266 534 L272 548 L278 530 L284 542 H440" fill="none" stroke="#FE2C77" stroke-width="2"/>
  <circle cx="446" cy="540" r="4" fill="#FE2C77"/>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile('public/og-image.png');
console.log('public/og-image.png généré');

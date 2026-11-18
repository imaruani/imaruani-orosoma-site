// Génère public/og-image.png (1200 × 630) : node scripts/og-image.mjs
import sharp from 'sharp';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#F7EFEC"/>
  <rect x="760" y="0" width="440" height="630" fill="#FE2C77"/>
  <path d="M800 330 H930 L950 290 L975 400 L1005 200 L1030 350 L1045 330 H1120" fill="none" stroke="#00182C" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="1140" cy="330" r="12" fill="#00182C"/>
  <text x="80" y="140" font-family="Helvetica, Arial, sans-serif" font-size="22" letter-spacing="5" fill="#C80F57">SANA HEALTH · MESURER · PRÉVENIR · DURER</text>
  <text x="80" y="290" font-family="Georgia, serif" font-size="64" letter-spacing="3" fill="#00182C">UN NOUVEAU REGARD</text>
  <text x="80" y="370" font-family="Georgia, serif" font-size="64" letter-spacing="3" fill="#00182C">SUR VOTRE SANTÉ.</text>
  <text x="80" y="470" font-family="Georgia, serif" font-size="34" fill="#C80F57">Rejoignez la liste d'attente du pilote.</text>
  <path d="M80 540 H260 L266 534 L272 548 L278 530 L284 542 H440" fill="none" stroke="#FE2C77" stroke-width="2"/>
  <circle cx="446" cy="540" r="4" fill="#FE2C77"/>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile('public/og-image.png');
console.log('public/og-image.png généré');

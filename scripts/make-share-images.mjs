// Builds the link-preview image (public/og-image.jpg, 1200x630) and PNG app icons from the brand assets.
// Run after changing the logo or the hero photo:  node scripts/make-share-images.mjs
import { readFileSync } from 'node:fs'
import sharp from 'sharp'

const W = 1200
const H = 630

const logoWhite = readFileSync('src/assets/brand/logo-white.svg', 'utf8').replace(/<svg[^>]*>/, '<svg width="304" height="180" viewBox="0 0 101.268 60" fill="none" xmlns="http://www.w3.org/2000/svg">')

const overlay = `
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="#071f45" stop-opacity="0.95"/>
      <stop offset="0.55" stop-color="#071f45" stop-opacity="0.72"/>
      <stop offset="1" stop-color="#071f45" stop-opacity="0.15"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <text x="72" y="345" font-family="Segoe UI, Arial, sans-serif" font-size="64" font-weight="700" fill="#ffffff">Better hotels,</text>
  <text x="72" y="420" font-family="Segoe UI, Arial, sans-serif" font-size="64" font-weight="700" fill="#ffbf4f">better stays.</text>
  <text x="72" y="486" font-family="Segoe UI, Arial, sans-serif" font-size="28" fill="#e7f0fd">Hotels across Egypt · Clear prices · Member discounts</text>
  <rect x="72" y="530" width="230" height="52" rx="26" fill="#0f6ae5"/>
  <text x="187" y="564" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="600" fill="#ffffff">Book your stay</text>
</svg>`

await sharp('src/assets/home/hero.webp')
  .resize(W, H, { fit: 'cover', position: 'right' })
  .composite([
    { input: Buffer.from(overlay), top: 0, left: 0 },
    { input: Buffer.from(logoWhite), top: 70, left: 60 },
  ])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile('public/og-image.jpg')

// App icons: the pin from the favicon on a white rounded tile (iOS adds its own rounding).
const favicon = readFileSync('public/favicon.svg')
for (const [size, file, pad] of [
  [180, 'public/apple-touch-icon.png', 18],
  [192, 'public/icon-192.png', 20],
  [512, 'public/icon-512.png', 56],
  [32, 'public/favicon-32.png', 1],
]) {
  const inner = await sharp(favicon, { density: 600 }).resize(size - pad * 2, size - pad * 2, { fit: 'contain', background: '#ffffff00' }).png().toBuffer()
  await sharp({ create: { width: size, height: size, channels: 4, background: size === 32 ? '#ffffff00' : '#ffffff' } })
    .composite([{ input: inner, top: pad, left: pad }])
    .png()
    .toFile(file)
}
console.log('share images written')

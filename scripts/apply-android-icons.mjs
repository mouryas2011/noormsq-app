import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SRC_ICON = path.resolve('play-store-assets/app-icon-512x512.png');
const RES_DIR = path.resolve('android/app/src/main/res');

const MIPMAPS = [
  { folder: 'mipmap-mdpi', size: 48, fg: 108 },
  { folder: 'mipmap-hdpi', size: 72, fg: 162 },
  { folder: 'mipmap-xhdpi', size: 96, fg: 216 },
  { folder: 'mipmap-xxhdpi', size: 144, fg: 324 },
  { folder: 'mipmap-xxxhdpi', size: 192, fg: 432 },
];

async function run() {
  for (const m of MIPMAPS) {
    const dir = path.join(RES_DIR, m.folder);
    fs.mkdirSync(dir, { recursive: true });

    await sharp(SRC_ICON).resize(m.size, m.size).png().toFile(path.join(dir, 'ic_launcher.png'));

    const roundMask = Buffer.from(
      `<svg width="${m.size}" height="${m.size}"><circle cx="${m.size / 2}" cy="${m.size / 2}" r="${m.size / 2}" fill="white"/></svg>`
    );
    await sharp(SRC_ICON)
      .resize(m.size, m.size)
      .composite([{ input: roundMask, blend: 'dest-in' }])
      .png()
      .toFile(path.join(dir, 'ic_launcher_round.png'));

    // Adaptive foreground icon with safe padding on Deep Emerald canvas
    const inner = Math.round(m.fg * 0.66);
    const resized = await sharp(SRC_ICON).resize(inner, inner).png().toBuffer();
    await sharp({
      create: { width: m.fg, height: m.fg, channels: 4, background: '#163D2D' },
    })
      .composite([{ input: resized, gravity: 'center' }])
      .png()
      .toFile(path.join(dir, 'ic_launcher_foreground.png'));
  }

  // Notification small icon (monochrome white crescent)
  const drawableDir = path.join(RES_DIR, 'drawable');
  fs.mkdirSync(drawableDir, { recursive: true });
  const notifSvg = `<svg width="96" height="96" viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
    <path d="M58 14 C38 14 22 30 22 50 C22 70 38 86 58 86 C68 86 77 82 84 75 C73 80 61 78 52 70 C40 59 40 41 52 30 C61 22 73 20 84 25 C77 18 68 14 58 14 Z" fill="#FFFFFF"/>
    <polygon points="72,34 75,42 84,43 77,48 79,57 72,52 65,57 67,48 60,43 69,42" fill="#FFFFFF"/>
  </svg>`;
  await sharp(Buffer.from(notifSvg)).resize(96, 96).png().toFile(path.join(drawableDir, 'ic_stat_noormsq.png'));

  // Splash background drawable PNG
  const splashBuf = await sharp(SRC_ICON).resize(320, 320).png().toBuffer();
  await sharp({
    create: { width: 1080, height: 1920, channels: 4, background: '#163D2D' },
  })
    .composite([{ input: splashBuf, gravity: 'center' }])
    .png()
    .toFile(path.join(drawableDir, 'splash.png'));

  console.log('Applied Noormsq Android launcher icons, splash & notification icon.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

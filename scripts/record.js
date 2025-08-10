#!/usr/bin/env node
/*
 High-quality automated recording for MV-Lab tutorial
 - Launches Chrome via Puppeteer
 - Auto-starts the tutorial with audio
 - Captures tab video+audio as WebM stream
 - Transcodes to H.264/AAC MP4 using ffmpeg-static + fluent-ffmpeg

 Usage examples:
   node scripts/record.js --url file:///Users/user/Desktop/MV_v/index.html --w 1080 --h 1920 --out dist/mv-lab_1080x1920.mp4
   node scripts/record.js --url file:///Users/user/Desktop/MV_v/index.html --w 1920 --h 1080 --out dist/mv-lab_1920x1080.mp4 --fps 60
*/

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { getStream } = require('puppeteer-stream');
const ffmpegPath = require('ffmpeg-static');
const ffmpeg = require('fluent-ffmpeg');

function parseArgs() {
  const args = process.argv.slice(2);
  const out = { url: null, w: 1080, h: 1920, out: 'dist/output.mp4', fps: 60, dpr: 2, crf: 18, preset: 'slow' };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--url') out.url = args[++i];
    else if (a === '--w') out.w = parseInt(args[++i], 10);
    else if (a === '--h') out.h = parseInt(args[++i], 10);
    else if (a === '--out') out.out = args[++i];
    else if (a === '--fps') out.fps = parseInt(args[++i], 10);
    else if (a === '--dpr') out.dpr = parseFloat(args[++i]);
    else if (a === '--crf') out.crf = parseInt(args[++i], 10);
    else if (a === '--preset') out.preset = args[++i];
  }
  if (!out.url) {
    console.error('Missing --url argument');
    process.exit(1);
  }
  return out;
}

async function ensureOutDir(outFile) {
  const dir = path.dirname(outFile);
  await fs.promises.mkdir(dir, { recursive: true });
}

async function main() {
  const opts = parseArgs();
  await ensureOutDir(opts.out);

  ffmpeg.setFfmpegPath(ffmpegPath);

  const args = [
    `--autoplay-policy=no-user-gesture-required`,
    `--no-sandbox`,
    `--disable-setuid-sandbox`,
    `--use-fake-ui-for-media-stream`, // auto-allow capture
    `--force-color-profile=srgb`,
  ];

  let browser;
  const resolveChromePath = () => {
    const candidates = [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Google Chrome Beta.app/Contents/MacOS/Google Chrome Beta',
      '/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary',
    ];
    for (const p of candidates) {
      try { if (fs.existsSync(p)) return p; } catch {}
    }
    return null;
  };

  try {
    browser = await puppeteer.launch({
      channel: 'chrome', // prefer system Chrome for stability
      headless: false, // audio capture works reliably when not headless
      args,
      defaultViewport: { width: opts.w, height: opts.h, deviceScaleFactor: opts.dpr },
      protocolTimeout: 120000,
    });
  } catch (e) {
    console.warn('[recorder] Falling back to bundled Chromium launcher:', e?.message || e);
    const exe = resolveChromePath();
    browser = await puppeteer.launch({
      headless: false,
      args,
      defaultViewport: { width: opts.w, height: opts.h, deviceScaleFactor: opts.dpr },
      protocolTimeout: 120000,
      executablePath: exe || undefined,
    });
  }

  const page = await browser.newPage();

  // Append autostart params
  const urlObj = new URL(opts.url);
  // Preserve existing params and add autostart hints
  urlObj.searchParams.set('autostart', '1');
  urlObj.searchParams.set('audio', '1');

  await page.goto(urlObj.toString(), { waitUntil: ['domcontentloaded', 'networkidle2'] });

  // Preferred color scheme and reduced motion
  await page.emulateMediaFeatures([
    { name: 'prefers-color-scheme', value: 'dark' },
    { name: 'prefers-reduced-motion', value: 'no-preference' },
  ]);

  // If overlay exists, click the start button to begin with audio
  await page.evaluate(() => {
    const btn = document.querySelector('#start-btn');
    if (btn) {
      setTimeout(() => btn.click(), 200);
    }
  });

  // Give layout/animations a moment to settle
  await new Promise(res => setTimeout(res, 400));

  // Start tab capture stream (video+audio)
  const stream = await getStream(page, { audio: true, video: true, mimeType: 'video/webm;codecs=vp9,opus' });

  // Pipe to ffmpeg for high-quality MP4
  const command = ffmpeg()
    .input(stream)
    .inputFormat('webm')
    .videoCodec('libx264')
    .fps(opts.fps)
    .outputOptions([
      `-preset ${opts.preset}`,
      `-crf ${opts.crf}`,
      `-pix_fmt yuv420p`,
      `-movflags +faststart`,
      `-profile:v high`,
      `-level 4.2`,
      `-color_primaries bt709`,
      `-color_trc bt709`,
      `-colorspace bt709`,
      `-r ${opts.fps}`,
    ])
    .audioCodec('aac')
    .audioBitrate('192k')
    .audioFrequency(48000)
    .format('mp4')
    .save(opts.out);

  command.on('start', cmd => console.log('[ffmpeg] start:', cmd));
  command.on('error', err => {
    console.error('[ffmpeg] error:', err);
  });
  command.on('end', () => {
    console.log('[ffmpeg] done:', opts.out);
  });

  // Wait until tutorial finishes: observe DOM to detect ending section done
  await page.evaluate(() => new Promise(resolve => {
    let resolved = false;
    const finish = () => {
      if (resolved) return; resolved = true; resolve();
    };
    // Safety timeout in case detection fails
    setTimeout(finish, 120000);

    const isEndingShown = () => {
      const ending = document.querySelector('#ending');
      const brand = document.querySelector('#ending .brand-info');
      if (!ending) return false;
      const active = ending.classList.contains('active');
      let brandVisible = false;
      if (brand) {
        const cs = getComputedStyle(brand);
        brandVisible = cs.opacity === '1' || cs.display !== 'none' || cs.visibility !== 'hidden';
      }
      return active && brandVisible;
    };

    const obs = new MutationObserver(() => {
      if (isEndingShown()) {
        // small buffer before finishing
        setTimeout(finish, 2000);
        obs.disconnect();
      }
    });
    obs.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
  }));

  // Stop streaming and close
  try { stream.destroy(); } catch {}
  // Give ffmpeg a moment to flush
  await new Promise(res => setTimeout(res, 500));

  await browser.close();
  console.log('Recording finished ->', opts.out);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});

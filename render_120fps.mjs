// ============================================================================
// DETERMINISTIC 1080x1920 @ 120FPS FULL HD LOSSLESS-PIPE MP4 RENDERER
// Streams lossless PNG frames from WebGL2 RX 6600 D3D11 into FFmpeg H.264 CRF 14
// + muxes 48kHz stereo About You audio (320kbps AAC) with full FFprobe verification.
// ============================================================================

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const WIDTH = 1080;
const HEIGHT = 1920;
const FPS = 120;
const DURATION = 40.0;
const TOTAL_FRAMES = Math.round(FPS * DURATION); // 4,800 frames exact

const URL = process.env.STUDIO_URL || 'http://127.0.0.1:4173/?capture=1';
const AUDIO_WAV = path.resolve(ROOT, 'assets/about_you_edit.wav');
const OUTPUT_MP4 = path.resolve(ROOT, 'about_you_vscode_120fps_fhd.mp4');

await fs.access(AUDIO_WAV);
await fs.rm(OUTPUT_MP4, { force: true });

const pwMod = process.env.PLAYWRIGHT_PATH
  ? await import(pathToFileURL(process.env.PLAYWRIGHT_PATH).href)
  : await import('playwright');
const { chromium } = pwMod;
const browser = await chromium.launch({
  headless: true,
  args: ['--enable-webgl', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'],
});

const ffArgs = [
  '-y',
  '-hide_banner',
  '-loglevel', 'error',
  '-f', 'image2pipe',
  '-framerate', String(FPS),
  '-vcodec', 'png',
  '-i', 'pipe:0',
  '-i', AUDIO_WAV,
  '-map', '0:v:0',
  '-map', '1:a:0',
  '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
  '-c:v', 'libx264',
  '-profile:v', 'high',
  '-level:v', '5.1',
  '-preset', 'medium',
  '-crf', '14',
  '-color_range', 'tv',
  '-colorspace', 'bt709',
  '-color_primaries', 'bt709',
  '-color_trc', 'bt709',
  '-r', String(FPS),
  '-frames:v', String(TOTAL_FRAMES),
  '-c:a', 'aac',
  '-b:a', '320k',
  '-ar', '48000',
  '-ac', '2',
  '-shortest',
  '-movflags', '+faststart',
  OUTPUT_MP4,
];

let encoder = null;
let encoderExit = null;
let ffErr = '';

try {
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto(URL, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForFunction(() => window.webContentStudio?.ready === true, null, { timeout: 20000 });
  await page.evaluate(
    (cfg) => window.webContentStudio.reset(cfg),
    { capture: true, width: WIDTH, height: HEIGHT, fps: FPS }
  );

  encoder = spawn('ffmpeg', ffArgs, { windowsHide: true, stdio: ['pipe', 'ignore', 'pipe'] });
  encoder.stderr.on('data', (d) => { ffErr = (ffErr + d.toString()).slice(-8000); });
  encoder.stdin.on('error', () => {});
  const encoderDone = new Promise((resolve) => {
    encoder.on('error', (e) => { encoderExit = -1; resolve({ code: -1, err: e.message }); });
    encoder.on('close', (code) => { encoderExit = code; resolve({ code }); });
  });

  const tStart = performance.now();
  for (let frame = 0; frame < TOTAL_FRAMES; frame++) {
    if (encoderExit !== null) throw new Error('FFmpeg exited early: ' + ffErr);
    const time = frame / FPS;
    const b64 = await page.evaluate((t) => {
      const diag = window.__seek(t);
      if (!diag?.finite) throw new Error('Non-finite camera/scene at t=' + t);
      return document.getElementById('stage').toDataURL('image/png').split(',')[1];
    }, time);
    if (errors.length) throw new Error('Browser error: ' + errors[0]);

    const buf = Buffer.from(b64, 'base64');
    if (!encoder.stdin.write(buf)) {
      await new Promise((res) => encoder.stdin.once('drain', res));
    }
    if ((frame + 1) % 480 === 0 || frame === TOTAL_FRAMES - 1) {
      const elapsed = (performance.now() - tStart) / 1000;
      const pct = (((frame + 1) / TOTAL_FRAMES) * 100).toFixed(1);
      const fpsRate = ((frame + 1) / elapsed).toFixed(1);
      console.log(`Rendered ${frame + 1}/${TOTAL_FRAMES} (${pct}%) | ${elapsed.toFixed(1)}s | ${fpsRate} render-fps`);
    }
  }

  encoder.stdin.end();
  const res = await encoderDone;
  if (res.code !== 0) throw new Error('FFmpeg failed: ' + (res.err || ffErr));

  const probe = spawnSync(
    'ffprobe',
    ['-v', 'error', '-count_frames', '-show_streams', '-show_format', '-of', 'json', OUTPUT_MP4],
    { encoding: 'utf8', windowsHide: true }
  );
  if (probe.status !== 0) throw new Error('FFprobe failed: ' + probe.stderr);
  const meta = JSON.parse(probe.stdout);
  const v = meta.streams.find((s) => s.codec_type === 'video');
  const a = meta.streams.find((s) => s.codec_type === 'audio');
  console.log('=== VERIFIED EXPORT ===');
  console.log({
    output: OUTPUT_MP4,
    sizeMB: (Number(meta.format.size) / 1048576).toFixed(2),
    videoCodec: v.codec_name,
    width: v.width,
    height: v.height,
    avgFrameRate: v.avg_frame_rate,
    readFrames: Number(v.nb_read_frames),
    videoDuration: Number(v.duration).toFixed(4),
    audioCodec: a?.codec_name,
    audioSampleRate: a?.sample_rate,
    audioChannels: a?.channels,
    audioDuration: a ? Number(a.duration).toFixed(4) : null,
  });
} finally {
  if (encoder && encoderExit === null) {
    encoder.stdin.destroy();
    encoder.kill();
  }
  await browser.close();
}

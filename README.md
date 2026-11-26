# About You — 3D Curved OLED Monitor VS Code Kinetic Typography Studio

Interactive WebGL2 3D coding kinetic typography engine & deterministic **1080×1920 @ 120fps** renderer synced to **The 1975 — "About You"** (`96.00 BPM`, 40.00s).

## Highlights

- **Pure OLED Jet-Black (`#000000`) & Zero Gradients**: Solid flat One Dark Pro + Rainbow Brackets syntax highlighting inside a complete authentic VS Code desktop shell (Titlebar, Tabs, Breadcrumbs, Activity Bar, Explorer Tree, Git Diff Gutter, Minimap, Live Integrated Terminal, Live Status Bar, 3D IntelliSense, Error Lens, Live Blue Selection-Replace, and Symbol-Occurrence Highlighting).
- **Physical 1800R Curved OLED Monitor & RGB Subpixel Matrix**: Subdivided 3D curved display surface with analytic `fwidth()` anti-aliased world-space `R|G|B` phosphor subpixel triads (zero moiré at 120fps) and matte hardware bezel.
- **Pro-Editor Optical VFX Pipeline (WebGL2)**:
  - Cascaded C³ 120Hz Steadicam 3D camera rig with organic gate-weave & beat-synced micro-impact recoil
  - 32-tap Golden-Angle `f/1.4` optical bokeh DOF + peripheral field-curvature softening + rack-focus breathing
  - Tiffen Black Pro-Mist 1/4 delicate thin optical diffusion (`uMist`)
  - 9-tap directional shutter motion blur + radial beat-impact zoom micro-blur
  - Balanced 3-octave optical halation, Kodak Vision3 red film halation, sleek toned-down anamorphic caret flare, error-motivated dual-scale micro-glitch, and 35mm grain on illuminated pixels only.

## Project Structure

- `index.html` — Interactive 9:16 studio preview + `?capture=1` deterministic capture mode
- `choreography.js` — Lyric-to-code timeline (`aboutYou.ts`, Lines 01–21) and 3D camera choreography
- `engine.js` — WebGL2 curved OLED monitor & multi-pass optical post-processing engine
- `server.mjs` — Local static HTTP server with byte-range scrubbing support
- `render_120fps.mjs` — Deterministic 4,800-frame 1080×1920 @ 120fps PNG-pipe FFmpeg exporter
- `assets/` — Local fonts (`CascadiaCode.ttf`, `CascadiaMono.ttf`) and pre-extracted 120Hz audio beat envelopes (`edit_envelopes.json`)

> **Note:** Commercial audio files (`*.mp3`, `*.wav`) and rendered `*.mp4` outputs are excluded from git via `.gitignore`. Place your own 40.00s sliced track at `assets/about_you_edit.mp3` (for preview) and `assets/about_you_edit.wav` (for rendering).

## Quick Start

### 1. Interactive Studio Preview

```bash
node server.mjs
```

Open `http://127.0.0.1:4173/` in your browser.

### 2. Render 120fps Full HD Master MP4

Requires **Node.js**, **Playwright** (`npm install playwright`), and **FFmpeg / FFprobe** in `PATH`.

```bash
# Terminal 1
node server.mjs

# Terminal 2
node render_120fps.mjs
```

### 3. Convert 120fps Master to TikTok-Ready 60fps HD

TikTok caps playback at 60fps. This optical 2-frame weighted shutter downsample preserves 120fps fluidity while complying with TikTok's H.264 High Level 4.2 + Rec.709 ingest ladder:

```bash
ffmpeg -y -i about_you_vscode_120fps_fhd.mp4 \
  -vf "tmix=frames=2:weights='2 1',select='not(mod(n,2))',setpts=N/60/TB,setsar=1:1,unsharp=3:3:0.32:3:3:0.0,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv" \
  -r 60 -fps_mode cfr -c:v libx264 -preset slow -crf 15 -maxrate 15M -bufsize 24M \
  -profile:v high -level:v 4.2 -g 120 -keyint_min 120 -sc_threshold 0 -bf 2 \
  -x264-params "aq-mode=3:aq-strength=1.1:deblock=-1,-1:psy-rd=1.05,0.10:colorprim=bt709:transfer=bt709:colormatrix=bt709" \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -c:a aac -b:a 256k -ar 48000 -ac 2 -movflags +faststart \
  about_you_vscode_TIKTOK_HD_60FPS.mp4
```

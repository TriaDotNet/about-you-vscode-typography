// ============================================================================
// ABOUT YOU — The 1975 | Clean Authentic VS Code 3D Kinetic Typography Edit
// 1080x1920 @ 120fps | 40.00s (4,800 frames) | 96.00 BPM (1 beat = 0.625s)
// Pure OLED #000000 aesthetic inspired by @malfurra & @codin.dev
// ============================================================================

export const META = {
  title: 'aboutYou.ts',
  artist: 'The 1975',
  width: 1080,
  height: 1920,
  fps: 120,
  duration: 40.0,
  totalFrames: 4800,
  bpm: 96.0,
  beatPhase: 0.3583,
  seed: 1975,
};

// Rich, Saturated, Crisp VS Code One Dark Pro / Tokyo Night Syntax Palette
export const PALETTE = {
  kw: '#c678dd',       // vivid orchid purple (async, function, const, let, return, =>)
  fn: '#61afef',       // crisp electric sky-blue (think, forgotten, something, miss, about)
  obj: '#e06c75',      // warm coral-red (doYou, i, you, my, heart)
  strGold: '#e5c07b',  // rich warm champagne-gold ("about you", "bout you", "you")
  strGreen: '#98c379', // fresh vibrant emerald ("on a train", "in the morning")
  teal: '#56b6c2',     // bright aqua-teal (that, surrender, forever, thinkAbout)
  orange: '#d19a66',   // warm amber-orange (now, what, undefined, true, sameDamnThing)
  danger: '#ff5370',   // crisp crimson-rose (cantRemember)
  white: '#e6edf3',    // crisp clean code white
  punct: '#8b949e',    // clean muted silver dots / semicolons / colons
  brGold: '#e5c07b',   // VS Code Rainbow Bracket Level 1
  brViolet: '#c678dd', // VS Code Rainbow Bracket Level 2
  brCyan: '#56b6c2',   // VS Code Rainbow Bracket Level 3
  comment: '#5c6370',  // classic VS Code italic slate comment
  backing: '#f472b6',  // soft dreamy rose comment for Carly's backing vocal
  gutter: '#2f3644',   // subtle VS Code line numbers
  gutterAct: '#7d8590',
};

const tok = (text, color, t0, t1, opts = {}) => ({ text, color, t0, t1, ...opts });

// ONE CONTINUOUS, CLEAN, AUTHENTIC TYPESCRIPT FILE IN VS CODE (`aboutYou.ts`)
// Lines 01–19 sit sequentially in a single unified vertical code document (no messy disconnected clusters!).
// Blank spacer rows (`blank: true`) create authentic VS Code stanza breathing room.
export const LINES = [
  // ── Header function signature (pre-loaded cleanly as the file opens at t=0.00s) ──
  {
    num: '01',
    indent: 0,
    tokens: [
      tok('async ', 'kw', 0.00, 0.14),
      tok('function ', 'kw', 0.14, 0.24),
      tok('aboutYou', 'fn', 0.24, 0.34),
      tok('(', 'brGold', 0.34, 0.35),
      tok('memory', 'orange', 0.35, 0.36),
      tok(') ', 'brGold', 0.36, 0.37),
      tok('{', 'brViolet', 0.37, 0.38),
    ],
  },

  // ── ACT I: CHORUS (0.36s – 9.00s) — "Do you think I have forgotten... about you?" ──
  {
    num: '02',
    indent: 2,
    reflection: true,
    tokens: [
      tok('doYou', 'obj', 0.38, 0.90),
      tok('.', 'punct', 0.91, 0.96),
      tok('think', 'fn', 0.98, 1.56, { hero: 0.7 }),
      tok('(', 'brCyan', 1.58, 1.72),
    ],
  },
  {
    num: '03',
    indent: 4,
    reflection: true,
    autocomplete: {
      tOpen: 2.74,
      tSelect: 3.12,
      tAccept: 3.38,
      anchorChar: 10,
      items: [
        { kind: 'm', label: 'forgotten', sig: '(about: You)', color: '#c678dd' },
        { kind: 'm', label: 'forgiven', sig: '(time: number)', color: '#61afef' },
        { kind: 'f', label: 'forever', sig: 'readonly true', color: '#56b6c2' },
      ],
    },
    tokens: [
      tok('i', 'obj', 1.92, 2.14),
      tok('.', 'punct', 2.15, 2.20),
      tok('have', 'kw', 2.23, 2.60),
      tok('.', 'punct', 2.62, 2.68),
      tok('for', 'fn', 2.70, 3.32),
      tok('gotten', 'fn', 3.38, 3.82, { hero: 1.0, snapIn: true }),
      tok('(', 'brGold', 3.84, 4.00),
    ],
  },
  {
    num: '04',
    indent: 6,
    reflection: true,
    cursorColor: '#ff4769',
    squiggle: { startChar: 0, endChar: 11, tStart: 6.95, color: '#ff4769' },
    badge: { text: '! memory still retained', tStart: 7.40, color: '#ff4769' },
    tokens: [
      tok('"about ', 'strGold', 5.52, 6.45, { hero: 0.85 }),
      tok('you"', 'strGold', 6.82, 7.42, { hero: 1.15 }),
      tok(')', 'brGold', 7.46, 7.56),
      tok(');', 'brCyan', 7.58, 7.75),
    ],
  },

  { num: '05', blank: true, indent: 0, tokens: [] },

  // ── ACT II: CARLY BRIDGE PART 1 (10.75s – 20.80s) ──
  // "And there was something 'bout you that now I can't remember"
  {
    num: '06',
    indent: 2,
    reflection: true,
    tokens: [
      tok('andThereWas', 'kw', 10.80, 11.30),
      tok('.', 'punct', 11.31, 11.35),
      tok('something', 'fn', 11.36, 11.92, { hero: 0.65 }),
      tok('(', 'brGold', 11.93, 11.96),
      tok('"bout you"', 'strGold', 11.98, 12.70, { hero: 0.95 }),
      tok(')', 'brGold', 12.72, 12.82),
    ],
  },
  {
    num: '07',
    indent: 4,
    reflection: true,
    cursorColor: '#ff4769',
    squiggle: { startChar: 15, endChar: 29, tStart: 15.05, color: '#ff4769' },
    badge: { text: '! ReferenceError: unforgettable', tStart: 15.32, color: '#ff4769' },
    tokens: [
      tok('.that', 'teal', 13.12, 13.45),
      tok('(', 'brCyan', 13.46, 13.49),
      tok('now', 'orange', 13.50, 13.88),
      tok(' => ', 'kw', 13.89, 14.04),
      tok('i', 'obj', 14.05, 14.22),
      tok('.', 'punct', 14.23, 14.28),
      tok('cantRemember', 'danger', 14.30, 15.32, { hero: 1.05 }),
      tok('()', 'brGold', 15.33, 15.44),
      tok(');', 'brCyan', 15.45, 15.56),
    ],
  },

  { num: '08', blank: true, indent: 0, tokens: [] },

  // "It's the same damn thing that made my heart surrender"
  {
    num: '09',
    indent: 2,
    reflection: true,
    tokens: [
      tok('const ', 'kw', 15.85, 16.26),
      tok('sameDamnThing', 'orange', 16.30, 17.64, { hero: 0.8 }),
      tok(' = ', 'punct', 17.68, 17.85),
      tok('that', 'teal', 18.12, 18.42),
      tok('.', 'punct', 18.43, 18.47),
      tok('made', 'fn', 18.48, 18.84),
      tok('(', 'brGold', 18.85, 18.92),
    ],
  },
  {
    num: '10',
    indent: 4,
    reflection: true,
    cursorColor: '#e5c07b',
    tokens: [
      tok('my', 'obj', 18.94, 19.22),
      tok('.', 'punct', 19.23, 19.26),
      tok('heart', 'danger', 19.27, 19.68, { hero: 0.85 }),
      tok('.', 'punct', 19.69, 19.72),
      tok('surrender', 'strGold', 19.73, 20.52, { hero: 1.15 }),
      tok('()', 'brCyan', 20.53, 20.64),
      tok(');', 'brGold', 20.65, 20.75),
    ],
  },

  { num: '11', blank: true, indent: 0, tokens: [] },

  // ── ACT III: CARLY BRIDGE PART 2 (20.80s – 30.20s) ──
  // "And I miss you on a train, I miss you in the morning"
  {
    num: '12',
    indent: 2,
    reflection: true,
    tokens: [
      tok('andI', 'kw', 20.85, 21.26),
      tok('.', 'punct', 21.27, 21.31),
      tok('miss', 'fn', 21.32, 21.62),
      tok('(', 'brGold', 21.63, 21.66),
      tok('you', 'obj', 21.67, 21.92, { hero: 0.75 }),
      tok(', ', 'punct', 21.93, 21.97),
      tok('"on a train"', 'strGreen', 21.98, 22.88, { hero: 0.9 }),
      tok(')', 'brGold', 22.89, 22.98),
    ],
  },
  {
    num: '13',
    indent: 4,
    reflection: true,
    autocomplete: {
      tOpen: 24.18,
      tSelect: 24.50,
      tAccept: 24.73,
      anchorChar: 14,
      items: [
        { kind: 's', label: '"the morning"', sig: '06:15 AM', color: '#98c379' },
        { kind: 's', label: '"the quiet"', sig: '03:04 AM', color: '#61afef' },
        { kind: 's', label: '"everywhere"', sig: 'always', color: '#e5c07b' },
      ],
    },
    tokens: [
      tok('.miss', 'fn', 23.30, 23.84),
      tok('(', 'brCyan', 23.85, 23.89),
      tok('you', 'obj', 23.90, 24.15),
      tok(')', 'brCyan', 24.16, 24.19),
      tok('.in', 'teal', 24.20, 24.34),
      tok('(', 'brGold', 24.35, 24.38),
      tok('"the ', 'strGreen', 24.39, 24.70),
      tok('morning"', 'strGreen', 24.73, 25.48, { hero: 1.1, snapIn: true }),
      tok(');', 'brGold', 25.50, 25.66),
    ],
  },

  { num: '14', blank: true, indent: 0, tokens: [] },

  // "I... never know what to think about"
  {
    num: '15',
    indent: 2,
    reflection: true,
    tokens: [
      tok('i', 'obj', 25.86, 26.08, { hero: 0.85 }),
      tok(' // ...', 'comment', 26.20, 26.86, { italic: true }),
    ],
  },
  {
    num: '16',
    indent: 4,
    reflection: true,
    // Authentic VS Code selection-highlight & live replacement on Matty's climax!
    // Types `let thought = undefined;` while Carly sings "never know what to think about",
    // then at 30.80s VS Code selects `undefined` in blue and replaces it with `"about you"`!
    tokens: [
      tok('.neverKnow', 'fn', 27.14, 28.18, { hero: 0.75 }),
      tok('(', 'brCyan', 28.19, 28.24),
      tok('what', 'orange', 28.25, 28.58),
      tok(' => ', 'kw', 28.60, 28.78),
      tok('thinkAbout', 'teal', 28.92, 29.88, { hero: 0.9 }),
      tok('()', 'brGold', 29.89, 29.98),
      tok(');', 'brCyan', 29.99, 30.08),
    ],
  },

  { num: '17', blank: true, indent: 0, tokens: [] },

  // ── ACT IV: DUET CLIMAX & OUTRO (30.20s – 40.00s) ──
  // Matty: "I think about you" + Carly: "(So don't let go)" -> "About you..."
  {
    num: '18',
    indent: 2,
    reflection: true,
    cursorColor: '#e5c07b',
    // Live VS Code Selection + Replace right on the climax!
    // Types `return i.thinkAbout(null)` then selects `null` in VS Code blue (31.28..31.60)
    // and replaces it live with golden `"you"` right at 31.64s as Matty sings "YOU"!
    liveReplace: {
      colStart: 20, // right after `return i.thinkAbout(`
      oldText: 'null',
      oldColor: 'orange',
      tOldStart: 31.02,
      tOldEnd: 31.26,
      tSelectStart: 31.30,
      tReplaceAt: 31.62,
    },
    tokens: [
      tok('return ', 'kw', 30.24, 30.50),
      tok('i', 'obj', 30.51, 30.60),
      tok('.', 'punct', 30.61, 30.64),
      tok('think', 'fn', 30.65, 30.80, { hero: 0.85 }),
      tok('About', 'teal', 30.81, 30.94, { hero: 0.9 }),
      tok('(', 'brGold', 30.95, 31.00),
      tok('"you"', 'strGold', 31.64, 32.55, { hero: 1.3, snapIn: true }),
      tok(');', 'brGold', 32.56, 32.78),
    ],
  },
  {
    num: '19',
    indent: 2,
    reflection: true,
    tokens: [
      tok("// so don't let go...", 'backing', 33.18, 34.86, { italic: true, hero: 0.7 }),
    ],
  },
  {
    num: '20',
    indent: 2,
    reflection: true,
    cursorColor: '#56b6c2',
    badge: { text: '✓ never forgotten', tStart: 37.18, color: '#98c379' },
    tokens: [
      tok('forever', 'kw', 35.16, 35.50),
      tok('.', 'punct', 35.51, 35.55),
      tok('about', 'fn', 35.56, 36.10, { hero: 0.95 }),
      tok('(', 'brGold', 36.11, 36.15),
      tok('you', 'strGold', 36.16, 37.04, { hero: 1.25 }),
      tok(');', 'brGold', 37.05, 37.24),
    ],
  },
  {
    num: '21',
    indent: 0,
    tokens: [
      tok('}', 'brViolet', 37.45, 37.65),
    ],
  },
];

// ============================================================================
// BOLD, FLUID, AFTER-EFFECTS-STYLE 3D CAMERA CHOREOGRAPHY
// - Deep 3/4 oblique angles (yaw ±36°, pitch -18°..+25°, Dutch roll ±13°)
// - Extreme Macro-to-Wide Zoom Range (dist 235..840)
// - Continuous cubic C2 motion — camera NEVER sits flat or freezes on holds!
// ============================================================================
export const CAMERA_SHOTS = [
  // 0.00s: Dramatic 3D oblique swoop from Explorer + Tabs into `aboutYou.ts` -> `doYou.think(`
  { t: 0.00, dist: 760, yaw: -0.52, pitch: -0.14, roll: -0.14, fov: 44, trackX: 0.35, panBiasX: -48, panBiasY:  20 },
  { t: 0.62, dist: 315, yaw: -0.44, pitch:  0.10, roll: -0.11, fov: 40, trackX: 0.90, panBiasX:  10, panBiasY:   0 },
  { t: 1.65, dist: 275, yaw: -0.20, pitch:  0.18, roll: -0.05, fov: 38, trackX: 0.92, panBiasX:   8, panBiasY:   0 },

  // 1.90s–4.50s: Whip-orbit across `i.have.forgotten(` + IntelliSense autocomplete close-up!
  { t: 2.30, dist: 345, yaw:  0.34, pitch:  0.14, roll:  0.10, fov: 40, trackX: 0.88, panBiasX:  -6, panBiasY: -10 },
  { t: 3.10, dist: 395, yaw:  0.42, pitch:  0.08, roll:  0.11, fov: 41, trackX: 0.82, panBiasX:  10, panBiasY: -18 },
  { t: 4.35, dist: 290, yaw:  0.22, pitch: -0.10, roll:  0.06, fov: 38, trackX: 0.88, panBiasX:   0, panBiasY:   0 },

  // 5.40s–8.80s: Sweeping counter-orbit macro dive onto `"about you"));` + error pill reveal
  { t: 5.55, dist: 268, yaw: -0.42, pitch:  0.15, roll: -0.13, fov: 38, trackX: 0.90, panBiasX:  10, panBiasY:   0 },
  { t: 7.05, dist: 245, yaw: -0.26, pitch: -0.08, roll: -0.07, fov: 36, trackX: 0.94, panBiasX:  14, panBiasY:   0 },
  { t: 8.20, dist: 455, yaw: -0.14, pitch:  0.18, roll: -0.04, fov: 42, trackX: 0.65, panBiasX:  28, panBiasY:   0 },

  // 8.90s–10.75s: SHOEGAZE DRUM FILL — 3D high-tilt flyover showing full VS Code IDE (Explorer + Tabs + Minimap)!
  { t: 9.75, dist: 760, yaw:  0.46, pitch:  0.32, roll:  0.16, fov: 46, trackX: 0.20, panBiasX: -24, panBiasY: -18 },
  { t: 10.85, dist: 315, yaw: -0.46, pitch:  0.14, roll: -0.13, fov: 40, trackX: 0.92, panBiasX:  12, panBiasY:   0 },

  // 11.00s–15.70s: Carly Bridge 1 — fluid macro tracking `"bout you"` -> banking into `.cantRemember()`
  { t: 12.40, dist: 280, yaw: -0.22, pitch: -0.12, roll: -0.06, fov: 38, trackX: 0.95, panBiasX:   8, panBiasY:   0 },
  { t: 13.50, dist: 335, yaw:  0.38, pitch:  0.16, roll:  0.12, fov: 40, trackX: 0.90, panBiasX:  -6, panBiasY:   0 },
  { t: 14.95, dist: 262, yaw:  0.46, pitch:  0.08, roll:  0.14, fov: 37, trackX: 0.94, panBiasX:  12, panBiasY:   0 },
  { t: 15.65, dist: 440, yaw:  0.22, pitch:  0.20, roll:  0.06, fov: 42, trackX: 0.65, panBiasX:  26, panBiasY:   0 },

  // 15.85s–20.75s: Low-angle dramatic arc across `const sameDamnThing` -> deep dive on `my.heart.surrender()`
  { t: 16.45, dist: 325, yaw: -0.45, pitch: -0.16, roll: -0.14, fov: 40, trackX: 0.90, panBiasX:  12, panBiasY:   0 },
  { t: 18.25, dist: 308, yaw: -0.15, pitch:  0.18, roll: -0.04, fov: 39, trackX: 0.92, panBiasX:   6, panBiasY:   0 },
  { t: 19.70, dist: 248, yaw:  0.36, pitch: -0.14, roll:  0.11, fov: 36, trackX: 0.95, panBiasX:  10, panBiasY:   0 },
  { t: 20.65, dist: 510, yaw:  0.44, pitch:  0.25, roll:  0.14, fov: 44, trackX: 0.45, panBiasX: -12, panBiasY: -14 },

  // 20.85s–25.75s: Kinetic lateral glide `"on a train"` -> IntelliSense popup `"the morning"`!
  { t: 21.40, dist: 312, yaw: -0.42, pitch:  0.12, roll: -0.12, fov: 40, trackX: 0.92, panBiasX:  10, panBiasY:   0 },
  { t: 22.75, dist: 272, yaw: -0.18, pitch: -0.08, roll: -0.05, fov: 38, trackX: 0.95, panBiasX:   6, panBiasY:   0 },
  { t: 23.80, dist: 350, yaw:  0.32, pitch:  0.16, roll:  0.09, fov: 41, trackX: 0.88, panBiasX:   6, panBiasY: -12 },
  { t: 24.55, dist: 405, yaw:  0.26, pitch:  0.10, roll:  0.06, fov: 41, trackX: 0.85, panBiasX:  14, panBiasY: -20 },
  { t: 25.40, dist: 288, yaw: -0.14, pitch: -0.06, roll: -0.04, fov: 38, trackX: 0.92, panBiasX:   4, panBiasY:   0 },

  // 25.85s–30.15s: Intimate macro breath on `i // ...` -> sweeping tilt along `.neverKnow(what => thinkAbout());`
  { t: 26.35, dist: 238, yaw: -0.36, pitch:  0.10, roll: -0.11, fov: 36, trackX: 0.95, panBiasX:   4, panBiasY:   0 },
  { t: 27.60, dist: 325, yaw:  0.38, pitch:  0.18, roll:  0.12, fov: 40, trackX: 0.90, panBiasX:   8, panBiasY:   0 },
  { t: 29.40, dist: 292, yaw:  0.46, pitch: -0.12, roll:  0.14, fov: 39, trackX: 0.92, panBiasX:   6, panBiasY:   0 },

  // 30.20s–35.10s: DUET CLIMAX — heroic whip-orbit on `return i.thinkAbout("you");` + tender glide on `// so don't let go...`
  { t: 30.50, dist: 365, yaw: -0.44, pitch:  0.18, roll: -0.13, fov: 41, trackX: 0.88, panBiasX:  10, panBiasY:   0 },
  { t: 31.65, dist: 252, yaw: -0.24, pitch: -0.12, roll: -0.07, fov: 37, trackX: 0.94, panBiasX:   6, panBiasY:   0 },
  { t: 32.85, dist: 350, yaw:  0.28, pitch:  0.14, roll:  0.08, fov: 40, trackX: 0.80, panBiasX:  -4, panBiasY:   0 },
  { t: 34.10, dist: 308, yaw:  0.38, pitch:  0.10, roll:  0.10, fov: 39, trackX: 0.86, panBiasX:   4, panBiasY:   0 },

  // 35.15s–40.00s: Angelic Outro `forever.about(you);` -> Grand 3D Crane Pull-Back showing VS Code Terminal & Status Bar!
  { t: 35.60, dist: 268, yaw: -0.34, pitch: -0.10, roll: -0.10, fov: 38, trackX: 0.92, panBiasX:   8, panBiasY:   0 },
  { t: 36.85, dist: 255, yaw: -0.16, pitch:  0.08, roll: -0.04, fov: 37, trackX: 0.92, panBiasX:  12, panBiasY:   0 },
  { t: 38.25, dist: 580, yaw:  0.20, pitch:  0.22, roll:  0.05, fov: 44, trackX: 0.15, panBiasX:  16, panBiasY: -22 },
  { t: 40.00, dist: 860, yaw:  0.28, pitch:  0.26, roll:  0.07, fov: 47, trackX: 0.08, panBiasX:   0, panBiasY: -10 },
];

export const LIGHT_SWEEPS = [];

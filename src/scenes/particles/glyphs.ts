/**
 * The ASCII vocabulary of SILENCE.
 * Order matters: the index is stored per particle and looked up in the atlas.
 * Index 0 must stay the lightest mark — particles collapse to it while travelling.
 */
export const GLYPHS = [".", ":", "+", "*", "o", "-", "|", "/", "\\"] as const;

export const G = {
  dot: 0,
  colon: 1,
  plus: 2,
  star: 3,
  o: 4,
  dash: 5,
  bar: 6,
  slash: 7,
  backslash: 8,
} as const;

export const ATLAS_COLS = 3;
export const ATLAS_ROWS = 3;

/** Per-glyph optical scale so that "." and "+" carry comparable visual weight. */
const OPTICAL_SCALE: Record<string, number> = {
  ".": 1.9,
  ":": 1.35,
  "+": 1.0,
  "*": 1.15,
  o: 1.0,
  "-": 1.05,
  "|": 1.0,
  "/": 1.0,
  "\\": 1.0,
};

/**
 * Renders the glyph atlas to a canvas (3×3 cells). Each glyph is centred on
 * its actual ink bounding box so that it sits on the particle's true position.
 */
export function createGlyphAtlasCanvas(fontFamily: string, cell = 64): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = cell * ATLAS_COLS;
  canvas.height = cell * ATLAS_ROWS;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  GLYPHS.forEach((ch, i) => {
    const col = i % ATLAS_COLS;
    const row = Math.floor(i / ATLAS_COLS);
    const size = cell * 0.62 * (OPTICAL_SCALE[ch] ?? 1);
    ctx.font = `500 ${size}px ${fontFamily}`;
    const m = ctx.measureText(ch);
    const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    const cx = col * cell + cell / 2;
    const cy = row * cell + cell / 2;
    ctx.fillText(ch, cx - w / 2 + m.actualBoundingBoxLeft, cy - h / 2 + m.actualBoundingBoxAscent);
  });
  return canvas;
}

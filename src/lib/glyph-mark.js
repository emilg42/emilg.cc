/**
 * The eg as the glyph field draws it (see GlyphField.astro): for every cell of the field's
 * grid that the eg covers, the eg's colour there and how much of the cell it takes up. The
 * field then lights the characters of those cells in that colour.
 */
import markFile from '../assets/icons/mark.svg?raw';

// samples per cell (a cell is twice as high as wide)
const SX = 4;
const SY = 8;

const sheet = (width, height, draw) => {
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  draw(ctx);
  return ctx;
};

// the shapes of mark.svg with their gradients, in its units around the middle of the g's
// ring. A band of it is BAND wide: the eg is eight bands high, four of them left of the
// middle and two right of it
const BAND = 146.5;
let shapes;
const mark = () => {
  if (shapes) return shapes;
  const svg = new DOMParser().parseFromString(markFile, 'image/svg+xml').documentElement;
  const number = (node, name) => Number(node.getAttribute(name));
  const gradients = new Map(
    [...svg.querySelectorAll('linearGradient')].map((node) => [
      node.id,
      {
        line: ['x1', 'y1', 'x2', 'y2'].map((name) => number(node, name)),
        stops: [...node.querySelectorAll('stop')].map((stop) => [number(stop, 'offset'), stop.getAttribute('stop-color')]),
      },
    ]),
  );
  shapes = [...svg.querySelectorAll('path')].map((node) => ({
    path: new Path2D(node.getAttribute('d')),
    rule: node.getAttribute('fill-rule') ?? 'nonzero',
    fill: gradients.get(node.getAttribute('fill').slice(5, -1)),
  }));
  return shapes;
};

/**
 * The field's map of the eg, in its own colours: two texels per cell (see glyph-wind.js).
 *   view: the field's grid
 *   at:   where it stands: { column, row, band }. The corner between cells in the middle of
 *         the g's ring (row may end in .5), and how many cells wide a band is: an even
 *         number, so the eg's straight edges fall between cells
 *   look: steady:    the light of the eg's cells (0 to 1)
 *         wind:      the light a gust adds to them
 *         lift:      its colours are at least this bright (0 to 255), to show on a dark page
 *         deepen:    or darker by this factor, to show on a light one
 *         pace:      how fast its characters change (1: as the field's)
 *         near, far: the field keeps away from the eg: wholly up to `near` bands from its
 *                    outline, and not at all from `far` bands on (without them it does not)
 */
export function drawMark({ view, at, look }) {
  const map = new ImageData(view.columns * 2, view.rows);
  const reach = look.far ? Math.ceil(look.far * at.band) : 0;
  const left = at.column - 4 * at.band - reach;
  const top = Math.floor(at.row - 2 * at.band - reach / 2);
  const columns = 6 * at.band + 2 * reach;
  const rows = Math.ceil(at.row + 2 * at.band + reach / 2) - top;
  const width = columns * SX;
  const height = rows * SY;
  const place = (ctx) => {
    const scale = (at.band * SX) / BAND;
    ctx.setTransform(scale, 0, 0, scale, (at.column - left) * SX, (at.row - top) * SY);
  };
  const read = (draw) => sheet(width, height, draw).getImageData(0, 0, width, height).data;

  const colour = read((ctx) => {
    place(ctx);
    for (const { path, rule, fill } of mark()) {
      const gradient = ctx.createLinearGradient(...fill.line);
      for (const [offset, stop] of fill.stops) gradient.addColorStop(offset, stop);
      ctx.fillStyle = gradient;
      ctx.fill(path, rule);
    }
  });

  // how much the field keeps away: outlines of growing width, each adding a step, and the
  // ring's hole
  const kept = reach
    ? read((ctx) => {
        place(ctx);
        const outline = new Path2D();
        for (const { path } of mark()) outline.addPath(path);
        const steps = 8;
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = `rgb(0 0 0 / ${1 / steps})`;
        for (let step = 0; step < steps; step++) {
          ctx.lineWidth = 2 * BAND * (look.near + ((look.far - look.near) * step) / (steps - 1));
          ctx.stroke(outline);
        }
        ctx.beginPath();
        ctx.arc(0, 0, BAND, 0, 2 * Math.PI);
        ctx.fillStyle = '#000';
        ctx.fill();
      })
    : null;

  const samples = SX * SY;
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const x = left + column;
      const y = top + row;
      if (x < 0 || y < 0 || x >= view.columns || y >= view.rows) continue;
      let covered = 0;
      let held = 0;
      const tint = [0, 0, 0];
      for (let sy = 0; sy < SY; sy++) {
        for (let sx = 0; sx < SX; sx++) {
          const i = ((row * SY + sy) * width + column * SX + sx) * 4;
          const share = colour[i + 3] / 255;
          covered += share;
          for (let c = 0; c < 3; c++) tint[c] += colour[i + c] * share;
          if (kept) held += kept[i + 3] / 255;
        }
      }
      const o = (y * view.columns * 2 + x * 2) * 4;
      map.data[o + 7] = (255 * held) / samples;
      if (covered < 0.5) continue;
      const share = covered / samples;
      const brightest = Math.max(...tint) / covered;
      const gain = look.lift ? Math.max(1, look.lift / Math.max(brightest, 1)) : (look.deepen ?? 1);
      for (let c = 0; c < 3; c++) map.data[o + c] = (tint[c] / covered) * gain;
      map.data[o + 3] = 255 * look.steady * share;
      map.data[o + 4] = 255 * look.wind * share;
      map.data[o + 6] = 255 * look.pace;
    }
  }
  return map;
}

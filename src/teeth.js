// Draws the teeth and gums as lit 3D surfaces, back to front, so the particles have something to sit on.
import { SIDES, TEETH } from './shapes.js';
const DARK = [3, 8, 8], mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), css = (c, a) => `rgba(${c.map(Math.round)},${a})`;
const LIGHT = [-.3, -.35, .88], WHITE = [255, 255, 255], UNLIT = [122, 160, 164], RED = [255, 96, 84], GUM = [196, 74, 96];

// project(point) gives [screen x, screen y, rotated x, y, z]; dots(k) paints the particles of tooth k
export function drawTeeth(c, project, color, data, alpha, dots, brush, time) {
  const now = data.guide ? Math.min(27, Math.floor(data.brushed / 30 * 7)) : -9, pulse = time ? .5 + .5 * Math.sin(time / 260) : .7;
  const parts = [];
  TEETH.forEach((t, k) => { const [, , , , z] = project(t.mid); parts.push([z, k, false], [project(t.gum[1].reduce((a, p) => a.map((v, i) => v + p[i] / 4), [0, 0, 0]))[4] - 14, k, true]); });
  // Faces with nearly the same shade are painted together, which is what keeps this fast on a phone.
  let shades = new Map();
  const face = (pts, base, shine) => {
    const [p, q, r] = pts, a = q[2] - p[2], b = q[3] - p[3], d = q[4] - p[4], e = r[2] - p[2], f = r[3] - p[3], g = r[4] - p[4]; let x = b * g - d * f, y = d * e - a * g, z = a * f - b * e; const l = (Math.hypot(x, y, z) || 1) * (z < 0 ? -1 : 1);
    const light = Math.max(0, (x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2]) / l), level = Math.round((shine[0] + shine[1] * light) * 22); let same = shades.get(level); if (!same) shades.set(level, same = [mix(DARK, base, level / 22), []]); same[1].push(pts);
  };
  const flush = () => { for (const [color, faces] of shades.values()) { c.fillStyle = c.strokeStyle = css(color, alpha); c.beginPath(); for (const pts of faces) { c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); } c.fill(); c.stroke(); } shades = new Map(); };
  const winding = pts => pts.reduce((s, o, i) => { const e = pts[(i + 1) % pts.length]; return s + o[0] * e[1] - e[0] * o[1]; }, 0);
  c.lineWidth = .6; c.lineJoin = 'round';
  for (const [, k, gum] of parts.sort((a, b) => a[0] - b[0])) {
    const t = TEETH[k], flip = t.upper ? 1 : -1;
    if (gum) { const [a, b, d] = t.gum.map(ring => ring.map(project)); for (const [lo, hi] of [[d, b], [b, a]]) for (let i = 0; i < 4; i++) { if (i === 1 || i === 3) continue; const j = (i + 1) % 4, f = [lo[i], lo[j], hi[j], hi[i]]; if (winding(f) * flip < 0) face(f, GUM, [.12, .42]); } if (winding(a) * flip < 0) face(a, GUM, [.12, .42]); flush(); continue; }
    const from = k * 30 / 7, lit = Math.max(0, Math.min(1, (data.brushed - from) / (30 / 7))); let hard = 0, n = 0; for (let i = Math.floor(from); i < Math.min(data.brushed, from + 30 / 7); i++) { n++; if (data.pressure[i] === 2) hard++; }
    const ahead = now < 0 ? 99 : k - now, base = ahead === 0 ? mix(color, WHITE, .35 + .5 * pulse) : ahead > 0 && ahead < 4 ? mix(UNLIT, color, (.62 - .15 * ahead) * pulse) : mix(UNLIT, n && hard / n > .3 ? mix(RED, color, .25 * (1 - hard / n)) : color, lit), glow = ahead === 0 ? 1.15 : ahead > 0 && ahead < 4 ? (.8 - .2 * ahead) * pulse : lit, shine = [.1 + .16 * glow, .26 + .5 * glow], rings = t.rings.map(r => r.map(project));
    if (ahead === 0) { const [x, y] = project(t.mid), g = c.createRadialGradient(x, y, 2, x, y, 58); g.addColorStop(0, css(color, alpha * (.4 + .35 * pulse))); g.addColorStop(1, css(color, 0)); c.fillStyle = g; c.fillRect(x - 58, y - 58, 116, 116); }
    for (let h = 0; h < 2; h++) for (let i = 0; i < SIDES; i++) { const j = (i + 1) % SIDES, f = [rings[h][i], rings[h][j], rings[h + 1][j], rings[h + 1][i]]; if (winding(f) * flip < 0) face(f, base, shine); }
    flush(); const top = rings[2]; if (winding(top) * flip < 0) { if (t.pit) { const pit = project(t.pit); for (let i = 0; i < SIDES; i++) face([top[i], top[(i + 1) % SIDES], pit], base, [shine[0] + .04, shine[1] + .06]); } else face(top, base, [shine[0] + .14, shine[1]]); }
    flush(); dots(k);
  }
  if (brush) { const at = Object.fromEntries(Object.entries(brush).map(([n, p]) => [n, project(p)])), rod = (a, b, w, col) => { c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }; for (const [grow, col] of [[2.5, css([190, 215, 212], alpha * .9)], [0, css([26, 44, 46], alpha)]]) { rod(at.head, at.neck, 15 + grow, col); rod(at.neck, at.grip, 5 + grow, col); rod(at.grip, at.end, 13 + grow, col); } }
}

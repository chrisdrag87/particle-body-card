// Every view is a cloud of points. Each shape returns [x, y, depth, brightness] for one particle,
// around the origin, and may mark the particle in FLAG (1 = special, 2 = warning) or SECOND.
export const BODY = 556;
let BRUSH = null;
let count = 2600, FLAG, SECOND, TOOTH, FACE, seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, sgn = () => rnd() < .5 ? -1 : 1, spread = v => (rnd() * 2 - 1) * v, TAU = 6.283;
const cloud = point => { seed = 11; const a = new Float32Array(count * 4); a.flag = FLAG = new Uint8Array(count); a.second = SECOND = new Float32Array(count).fill(-99); a.tooth = TOOTH = new Int8Array(count).fill(-1); a.face = FACE = new Float32Array(count * 3); for (let i = 0; i < count; i++) a.set(point(i / count, i), i * 4); return a; };
const heartCurve = (t, s) => [16 * Math.sin(t) ** 3 * s, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s];
const between = (rows, y) => { for (let i = 0; i < rows.length - 1; i++) { const a = rows[i], b = rows[i + 1]; if (y >= a[0] && y <= b[0]) { let k = (y - a[0]) / (b[0] - a[0]); k = k * k * (3 - 2 * k); return a.map((v, j) => v + (b[j] - v) * k); } } return rows[rows.length - 1]; };
const roundedRect = (w, h, c, tall) => { let x = spread(w), y = spread(h); if (rnd() < tall) x = Math.sign(x) * w; else y = Math.sign(y) * h; const ex = Math.abs(x) - (w - c), ey = Math.abs(y) - (h - c); if (ex > 0 && ey > 0) { const l = Math.hypot(ex, ey); x = Math.sign(x) * (w - c + ex / l * c); y = Math.sign(y) * (h - c + ey / l * c); } return [x, y]; };

// Body cross-sections: height, centre x, centre z, half width, half depth, all as shares of body height.
const HEAD = [[0, 0, 0, .004, .006], [.012, 0, 0, .034, .04], [.045, 0, 0, .05, .06], [.08, 0, .004, .047, .056], [.11, 0, .008, .036, .042], [.13, 0, .004, .026, .028], [.16, 0, -.004, .034, .034]];
const TORSO = [[.16, 0, -.004, .034, .034], [.176, 0, -.004, .078, .044], [.196, 0, -.002, .112, .056], [.22, 0, 0, .122, .066], [.26, 0, .004, .124, .076], [.33, 0, .004, .104, .066], [.385, 0, 0, .094, .06], [.44, 0, -.002, .103, .066], [.49, 0, -.006, .108, .07], [.53, 0, -.006, .1, .066]];
const ARM = [[.176, .1, 0, .012, .02], [.19, .116, 0, .03, .034], [.212, .13, 0, .034, .038], [.245, .143, 0, .034, .037], [.3, .153, -.004, .027, .029], [.36, .158, 0, .022, .024], [.41, .162, .01, .023, .024], [.49, .163, .028, .015, .017], [.52, .163, .034, .018, .023], [.56, .16, .04, .011, .016]];
const LEG = [[.5, .054, -.004, .05, .062], [.56, .056, 0, .052, .06], [.66, .057, .002, .041, .046], [.73, .057, .004, .032, .035], [.79, .058, -.006, .036, .041], [.88, .057, -.004, .022, .026], [.945, .057, 0, .019, .024], [.975, .06, .022, .026, .052], [1, .062, .03, .029, .06]];

const MAN = { head: HEAD, torso: TORSO, arm: ARM, leg: LEG };
const WOMAN = {
  head: [[.006, 0, 0, .004, .006], [.018, 0, 0, .029, .036], [.048, 0, 0, .042, .053], [.08, 0, .004, .038, .049], [.106, 0, .01, .024, .032], [.124, 0, .005, .018, .021], [.16, 0, -.003, .021, .024]],
  hair: [[-.006, 0, -.008, .012, .014], [.01, 0, -.008, .044, .048], [.04, 0, -.012, .06, .06], [.085, 0, -.022, .061, .052], [.13, 0, -.032, .068, .04], [.17, 0, -.04, .072, .03], [.198, 0, -.044, .06, .02], [.21, 0, -.046, .044, .012]],
  torso: [[.16, 0, -.003, .021, .024], [.178, 0, -.004, .052, .034], [.196, 0, -.002, .082, .044], [.22, 0, .002, .09, .054], [.252, 0, .014, .092, .07], [.274, 0, .018, .09, .076], [.3, 0, .008, .078, .06], [.34, 0, .002, .063, .05], [.368, 0, 0, .058, .047], [.41, 0, -.003, .08, .058], [.45, 0, -.008, .104, .072], [.488, 0, -.012, .117, .08], [.53, 0, -.008, .112, .072]],
  arm: [[.178, .072, 0, .01, .016], [.192, .087, 0, .022, .027], [.214, .099, 0, .025, .03], [.25, .111, 0, .024, .028], [.3, .123, -.004, .019, .022], [.36, .135, 0, .017, .019], [.41, .148, .01, .018, .019], [.49, .163, .026, .011, .013], [.52, .166, .032, .014, .019], [.56, .166, .038, .008, .012]],
  leg: [[.5, .06, -.008, .057, .072], [.56, .06, 0, .053, .063], [.66, .054, .002, .037, .044], [.73, .05, .004, .027, .032], [.79, .051, -.006, .032, .038], [.88, .048, -.004, .017, .021], [.945, .047, 0, .014, .019], [.975, .049, .02, .02, .044], [1, .051, .027, .023, .052]]
};

const DIGITS = [[7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 7, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 1, 1, 1], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7]];

// The mouth: two real dental arches, opened towards the viewer. It is also a two minute clock, 28 teeth
// clockwise from the viewer's upper left. Sizes are average adult teeth in millimetres, molar to incisor.
const SIZE = { upper: { wide: [9.8, 10.4, 6.8, 7.1, 7.6, 6.6, 8.6], deep: [11, 11.4, 9, 9, 8, 6.2, 7], tall: [7, 7.5, 8, 8.6, 10, 9.2, 10.8] }, lower: { wide: [10.6, 11.2, 7.1, 7, 6.9, 5.9, 5.4], deep: [10.4, 10.6, 8.2, 7.9, 7.7, 6.3, 6], tall: [7, 7.4, 8, 8.6, 10.6, 9.2, 8.8] } };
const OPEN = 42 * Math.PI / 180, SO = Math.sin(OPEN), CO = Math.cos(OPEN);
const ARCH = (() => { const P = [[-88, 0, 0]]; for (let i = 1; i <= 400; i++) { const a = Math.PI * i / 400, x = -Math.cos(a) * 88, f = Math.sin(a) ** .86 * 122, q = P[i - 1]; P.push([x, f, q[2] + Math.hypot(x - q[0], f - q[1])]); } return P; })();
const onArch = s => { let i = ARCH.findIndex(p => p[2] >= s); i = i < 1 ? (i === 0 ? 1 : 400) : i; const a = ARCH[i - 1], b = ARCH[i], k = (s - a[2]) / (b[2] - a[2]), l = b[2] - a[2]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
// jaw space (sideways, forwards, height above the gum) to the scene
const place = (x, f, h, upper) => { const y = 44 + f * SO - h * CO; return [x, upper ? -y : y, f * CO + h * SO - 62]; };
export const TEETH = ['upper', 'lower'].flatMap(jaw => { const S = SIZE[jaw], n = [0, 1, 2, 3, 4, 5, 6, 6, 5, 4, 3, 2, 1, 0], sum = n.reduce((a, k) => a + S.wide[k], 0), mm = ARCH[400][2] / sum; let at = 0; const row = n.map(k => { const w = S.wide[k] * mm, [x, f, tx, tf] = onArch(at + w / 2), ends = [at, at + w]; at += w; return { ends, x, f, tx, tf, w: w * .475, d: S.deep[k] * mm * .45, h: S.tall[k] * mm * (k < 4 ? 1.22 : 1.12), molar: k < 2 ? 2 : k < 4 ? 1 : 0, upper: jaw === 'upper' }; }); return jaw === 'upper' ? row : row.reverse().map(t => ({ ...t, back: true })); });
/* Outline of a crown at height h (0 gum, 1 biting edge): molars stay wide, incisors slim down to an edge. */
const crown = (t, c, s, h) => { const e = t.molar ? .5 : .56, a = Math.sign(c) * Math.abs(c) ** e * (t.molar ? .9 + .1 * Math.sin(h * 2.6) : .74 + .26 * Math.sin(Math.min(1, h * 1.15) * 1.57)), b = Math.sign(s) * Math.abs(s) ** e * (t.molar === 2 ? .92 + .08 * Math.sin(h * 2.6) - .1 * h : t.molar ? .95 - .22 * h : 1 - .66 * h ** 1.4); return [a, b]; };
const onTooth = (t, a, b, h) => place(t.x + t.tx * a * t.w - t.tf * b * t.d, t.f + t.tf * a * t.w + t.tx * b * t.d, h * t.h, t.upper);
export const SIDES = 10;
for (const t of TEETH) {
  t.rings = [0, .5, 1].map(h => [...Array(SIDES)].map((_, i) => { const v = (i + .5) / SIDES * TAU, [a, b] = crown(t, Math.cos(v), Math.sin(v), h); return onTooth(t, a * (h === 1 ? .93 : 1), b * (h === 1 ? .93 : 1), h); }));
  t.pit = t.molar ? onTooth(t, 0, 0, .86) : null; t.mid = onTooth(t, 0, 0, .5);
  t.gum = [[13, 4], [17, -7], [11, -22]].map(([d, h]) => { const [p, q] = t.ends.map(onArch), at = (o, d) => place(o[0] - o[3] * d, o[1] + o[2] * d, h, t.upper); return [at(p, -d), at(q, -d), at(q, d), at(p, d)]; });
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };

const SHAPES = {
  body: d => { const B = d.woman ? WOMAN : MAN; return cloud((u, i) => {
    if (u < .045) { FLAG[i] = 1; const p = heartCurve(rnd() * TAU, Math.sqrt(rnd()) * .95); return [10 + p[0], -132 + p[1], 28 + rnd() * 8, 1.5]; }
    const w = rnd(), part = w < (B.hair ? .22 : .13) ? (B.hair && rnd() < .66 ? B.hair : B.head) : w < .45 ? B.torso : w < .65 ? B.arm : B.leg, side = w >= .45 ? sgn() : 1, top = part[0][0], end = part[part.length - 1][0], y = Math.round((top + rnd() * (end - top)) * 118) / 118, g = between(part, Math.min(end, Math.max(top, y))), a = rnd() * TAU;
    return [(side * g[1] + g[3] * Math.cos(a)) * BODY, (y - .5) * BODY, (g[2] + g[4] * Math.sin(a)) * BODY, .55 + rnd() * .4];
  }); },
  heart: () => cloud(u => { const s = u < .3 ? .96 + rnd() * .06 : Math.sqrt(rnd()), p = heartCurve(rnd() * TAU, s * 8); return [p[0], p[1] - 20 * s, Math.sqrt(Math.max(0, 1 - s * s)) * 68 * sgn(), u < .3 ? 1.02 : .4 + rnd() * .4]; }),
  oxygen: () => cloud(u => {
    if (u < .1) { const k = u / .1; return k < .5 ? [spread(6), -118 + k * 128, spread(6), 1.02] : [sgn() * (k - .5) * 80, -54 + (k - .5) * 68 + spread(4), spread(5), 1.02]; }
    for (; ;) { const m = sgn(), x = spread(1), y = spread(1), z = spread(1), d = (x / (.62 + .19 * (y + 1))) ** 2 + (y * y) ** 1.3 + z * z; if (d < 1 && d > .62 && x * m > -.72 + .3 * Math.max(0, -y)) return [m * 62 + x * 52, 18 + y * 104, z * 46, .35 + rnd() * .5]; }
  }),
  steps: d => { const max = Math.max(1, ...d.week), base = max * .1, total = d.week.reduce((a, b) => a + b, 0) + 7 * base; return cloud(() => { let r = rnd() * total, i = 0; while (i < 6 && r > d.week[i] + base) { r -= d.week[i] + base; i++; } const h = 14 + d.week[i] / max * 222, f = Math.floor(rnd() * 5), x = f === 0 ? 1 : f === 1 ? -1 : spread(1), z = f === 2 ? 1 : f === 3 ? -1 : spread(1), y = f === 4 ? 1 : Math.min(1, Math.round(rnd() * h / 6) * 6 / h); return [(i - 3) * 42 + x * 16, 122 - y * h, z * 16, i === 6 ? 1.02 : .55]; }); },
  activity: d => cloud((u, i) => { const k = i % 3, r = [122, 88, 54][k], a = rnd() * TAU, b = rnd() * TAU; return [Math.sin(a) * (r + 10 * Math.cos(b)), -Math.cos(a) * (r + 10 * Math.cos(b)), 10 * Math.sin(b), a / TAU < d.rings[k] ? 1.6 : .34]; }),
  sleep: d => cloud(() => { for (; ;) { const u = spread(1), a = rnd() * TAU, s = Math.sqrt(1 - u * u), x = s * Math.cos(a) * 120, y = u * 120; if ((x - 54) ** 2 + (y + 26) ** 2 > 104 * 104) return [x + 22, y, s * Math.sin(a) * 74, d.sleep == null ? .45 + rnd() * .5 : y > 120 - 240 * Math.min(1, d.sleep / 480) ? 1 : .35]; } }),
  phone: d => cloud(() => { if (rnd() < .34) { const [x, y] = roundedRect(70, 136, 18, .66); return [x, y, spread(9), .9]; } const y = spread(1); return [spread(60), y * 125, 9, y > 1 - 2 * d.phone / 100 ? .95 : .14]; }),
  watch: d => { const C = 10.5, P = []; [...d.clock].forEach((t, k) => DIGITS[t].forEach((row, y) => { for (let x = 0; x < 3; x++) if (row >> (2 - x) & 1) P.push([((k % 2) * 4 + x - 3) * C, ((k >> 1) * 6 + y - 5) * C]); }));
    return cloud(u => { if (u < .4) { const q = P[Math.floor(rnd() * P.length)]; return [q[0] + spread(C * .43), q[1] + spread(C * .43), 15, 1.05]; } if (u < .62) { const [x, y] = roundedRect(60, 76, 24, .58); return [x, y, spread(13), .9]; } if (u < .64) return [62 + rnd() * 7, -30 + rnd() * 20, spread(6), 1]; if (u < .76) { const y = spread(1); return [spread(52), y * 68, 12, y > 1 - 2 * d.watch / 100 ? .7 : .12]; } const k = rnd(); return [(rnd() < .3 ? sgn() : spread(1)) * (46 - 9 * k), sgn() * (78 + 66 * Math.sin(k * 1.45)), -78 * (1 - Math.cos(k * 1.45)), .5]; }); },
  weight: d => { const v = -2.3 + 4.6 * Math.min(1, Math.max(0, d.weight)), c = Math.cos(-.95), s = Math.sin(-.95), tilt = (x, y, z, l) => [x, y * c - z * s, y * s + z * c, l]; return cloud(u => { if (u < .25) { const a = -2.3 + rnd() * 4.6, r = 66 + rnd() * 8; return tilt(Math.sin(a) * r, 14, -Math.cos(a) * r, a < v ? 1.05 : .3); } if (u < .3) { const l = rnd() * 56; return tilt(Math.sin(v) * l, 16, -Math.cos(v) * l, 1.5); } const w = 126; let x = spread(w), z = spread(w); if (rnd() < .45) { if (rnd() < .5) x = Math.sign(x) * w; else z = Math.sign(z) * w; return tilt(x, spread(12), z, .75); } x = Math.round(x / 10.5) * 10.5; return tilt(x, rnd() < .6 ? 12 : -12, z, .4); }); },
  home: d => cloud(() => { const w = 92, q = 70, f = rnd(); if (f < .4) { const k = rnd(); return [sgn() * k * (w + 16), -112 + k * 84, spread(q + 10), .85]; } if (f < .52) return [spread(.3 * w), 30 + rnd() * 62, q, d.home ? 1.4 : .3]; if (f < .8) return [spread(w), -34 + rnd() * 126, sgn() * q, .42]; return [sgn() * w, -34 + rnd() * 126, spread(q), .42]; }),
  teeth: d => {
    const now = Math.max(0, Math.min(119.5, d.brushed)) / 30 * 7, at = TEETH[Math.min(27, Math.floor(now))], tip = place(at.x, at.f, at.h + 13, at.upper), down = unit(place(at.x, at.f, at.h, at.upper).map((v, i) => v - tip[i]));
    const way = unit([-tip[0], -tip[1], 95 - tip[2]]), side = unit(cross(way, down)), up = cross(side, way), along = w => [0, 1, 2].map(k => tip[k] + way[k] * w - up[k] * 2); BRUSH = { head: along(0), neck: along(16), grip: along(50), end: along(120) }; let n = 0;
    const out = cloud((u, i) => {
      if (i % 15 < 2) { // the toothbrush: head on the current tooth, handle out of the mouth towards you
        FLAG[i] = 1; let w, s, b, l = .8; const r = rnd();
        if (r < .4) { w = spread(12); s = spread(7.5); b = rnd() * 12; l = 1.05; } else if (r < .55) { const t = rnd() * TAU; w = Math.cos(t) * 15; s = Math.sin(t) * 9.5; b = -rnd() * 4; } else { const t = rnd() * TAU, k = r < .66 ? 0 : 1; w = k ? 48 + rnd() * 74 : 14 + rnd() * 34; const q = k ? 6.5 : 2.4; s = Math.cos(t) * q; b = Math.sin(t) * q - 2; }
        return [0, 1, 2].map(k => tip[k] + way[k] * w + side[k] * s + up[k] * b).concat(l);
      }
      const k = n++ % 28, t = TEETH[k], v = rnd() * TAU, kind = rnd(); let h = 1, m = 1, l = 1.02, edge = true;
      if (kind < .3) { h = rnd(); l = .55; edge = false; } else if (kind < .42) h = 0; else if (kind < .8) m = .93; else { m = Math.sqrt(rnd()) * .85; l = .6; edge = false; }
      const [a, b] = crown(t, Math.cos(v), Math.sin(v), h), top = h === 1, sec = SECOND[i] = (k + ((t.back ? -a : a) + 1) / 2) * 30 / 7, lit = sec < d.brushed; if (lit && d.pressure[Math.floor(sec)] === 2) FLAG[i] = 2;
      TOOTH[i] = k; const p = onTooth(t, a * m, b * m, h), q = top ? onTooth(t, a * m, b * m, 2) : onTooth(t, a * 2, b * 2, h), o = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], len = Math.hypot(...o) || 1; FACE.set(o.map(x => x / len), i * 3);
      return [...p, lit ? l : edge ? .34 : .14];
    }); out.brush = BRUSH; return out;
  }
};
export const buildShape = (name, data, particles) => { count = particles; return SHAPES[name](data); };

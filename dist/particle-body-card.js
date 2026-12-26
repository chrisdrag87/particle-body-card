/* particle-body-card 0.2.0, MIT. Fonts: subsets of Saira and Big Shoulders, SIL Open Font License 1.1 (see src/fonts/OFL.txt). */

// src/shapes.js
var BODY = 556;
var BRUSH = null;
var count = 2600;
var FLAG;
var SECOND;
var TOOTH;
var FACE;
var seed = 11;
var rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
var sgn = () => rnd() < 0.5 ? -1 : 1;
var spread = (v) => (rnd() * 2 - 1) * v;
var TAU = 6.283;
var cloud = (point) => {
  seed = 11;
  const a = new Float32Array(count * 4);
  a.flag = FLAG = new Uint8Array(count);
  a.second = SECOND = new Float32Array(count).fill(-99);
  a.tooth = TOOTH = new Int8Array(count).fill(-1);
  a.face = FACE = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) a.set(point(i / count, i), i * 4);
  return a;
};
var heartCurve = (t, s) => [16 * Math.sin(t) ** 3 * s, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s];
var between = (rows, y) => {
  for (let i = 0; i < rows.length - 1; i++) {
    const a = rows[i], b = rows[i + 1];
    if (y >= a[0] && y <= b[0]) {
      let k = (y - a[0]) / (b[0] - a[0]);
      k = k * k * (3 - 2 * k);
      return a.map((v, j) => v + (b[j] - v) * k);
    }
  }
  return rows[rows.length - 1];
};
var roundedRect = (w, h, c, tall) => {
  let x = spread(w), y = spread(h);
  if (rnd() < tall) x = Math.sign(x) * w;
  else y = Math.sign(y) * h;
  const ex = Math.abs(x) - (w - c), ey = Math.abs(y) - (h - c);
  if (ex > 0 && ey > 0) {
    const l = Math.hypot(ex, ey);
    x = Math.sign(x) * (w - c + ex / l * c);
    y = Math.sign(y) * (h - c + ey / l * c);
  }
  return [x, y];
};
var HEAD = [[0, 0, 0, 4e-3, 6e-3], [0.012, 0, 0, 0.034, 0.04], [0.045, 0, 0, 0.05, 0.06], [0.08, 0, 4e-3, 0.047, 0.056], [0.11, 0, 8e-3, 0.036, 0.042], [0.13, 0, 4e-3, 0.026, 0.028], [0.16, 0, -4e-3, 0.034, 0.034]];
var TORSO = [[0.16, 0, -4e-3, 0.034, 0.034], [0.176, 0, -4e-3, 0.078, 0.044], [0.196, 0, -2e-3, 0.112, 0.056], [0.22, 0, 0, 0.122, 0.066], [0.26, 0, 4e-3, 0.124, 0.076], [0.33, 0, 4e-3, 0.104, 0.066], [0.385, 0, 0, 0.094, 0.06], [0.44, 0, -2e-3, 0.103, 0.066], [0.49, 0, -6e-3, 0.108, 0.07], [0.53, 0, -6e-3, 0.1, 0.066]];
var ARM = [[0.176, 0.1, 0, 0.012, 0.02], [0.19, 0.116, 0, 0.03, 0.034], [0.212, 0.13, 0, 0.034, 0.038], [0.245, 0.143, 0, 0.034, 0.037], [0.3, 0.153, -4e-3, 0.027, 0.029], [0.36, 0.158, 0, 0.022, 0.024], [0.41, 0.162, 0.01, 0.023, 0.024], [0.49, 0.163, 0.028, 0.015, 0.017], [0.52, 0.163, 0.034, 0.018, 0.023], [0.56, 0.16, 0.04, 0.011, 0.016]];
var LEG = [[0.5, 0.054, -4e-3, 0.05, 0.062], [0.56, 0.056, 0, 0.052, 0.06], [0.66, 0.057, 2e-3, 0.041, 0.046], [0.73, 0.057, 4e-3, 0.032, 0.035], [0.79, 0.058, -6e-3, 0.036, 0.041], [0.88, 0.057, -4e-3, 0.022, 0.026], [0.945, 0.057, 0, 0.019, 0.024], [0.975, 0.06, 0.022, 0.026, 0.052], [1, 0.062, 0.03, 0.029, 0.06]];
var MAN = { head: HEAD, torso: TORSO, arm: ARM, leg: LEG };
var WOMAN = {
  head: [[6e-3, 0, 0, 4e-3, 6e-3], [0.018, 0, 0, 0.029, 0.036], [0.048, 0, 0, 0.042, 0.053], [0.08, 0, 4e-3, 0.038, 0.049], [0.106, 0, 0.01, 0.024, 0.032], [0.124, 0, 5e-3, 0.018, 0.021], [0.16, 0, -3e-3, 0.021, 0.024]],
  hair: [[-6e-3, 0, -8e-3, 0.012, 0.014], [0.01, 0, -8e-3, 0.044, 0.048], [0.04, 0, -0.012, 0.06, 0.06], [0.085, 0, -0.022, 0.061, 0.052], [0.13, 0, -0.032, 0.068, 0.04], [0.17, 0, -0.04, 0.072, 0.03], [0.198, 0, -0.044, 0.06, 0.02], [0.21, 0, -0.046, 0.044, 0.012]],
  torso: [[0.16, 0, -3e-3, 0.021, 0.024], [0.178, 0, -4e-3, 0.052, 0.034], [0.196, 0, -2e-3, 0.082, 0.044], [0.22, 0, 2e-3, 0.09, 0.054], [0.252, 0, 0.014, 0.092, 0.07], [0.274, 0, 0.018, 0.09, 0.076], [0.3, 0, 8e-3, 0.078, 0.06], [0.34, 0, 2e-3, 0.063, 0.05], [0.368, 0, 0, 0.058, 0.047], [0.41, 0, -3e-3, 0.08, 0.058], [0.45, 0, -8e-3, 0.104, 0.072], [0.488, 0, -0.012, 0.117, 0.08], [0.53, 0, -8e-3, 0.112, 0.072]],
  arm: [[0.178, 0.072, 0, 0.01, 0.016], [0.192, 0.087, 0, 0.022, 0.027], [0.214, 0.099, 0, 0.025, 0.03], [0.25, 0.111, 0, 0.024, 0.028], [0.3, 0.123, -4e-3, 0.019, 0.022], [0.36, 0.135, 0, 0.017, 0.019], [0.41, 0.148, 0.01, 0.018, 0.019], [0.49, 0.163, 0.026, 0.011, 0.013], [0.52, 0.166, 0.032, 0.014, 0.019], [0.56, 0.166, 0.038, 8e-3, 0.012]],
  leg: [[0.5, 0.06, -8e-3, 0.057, 0.072], [0.56, 0.06, 0, 0.053, 0.063], [0.66, 0.054, 2e-3, 0.037, 0.044], [0.73, 0.05, 4e-3, 0.027, 0.032], [0.79, 0.051, -6e-3, 0.032, 0.038], [0.88, 0.048, -4e-3, 0.017, 0.021], [0.945, 0.047, 0, 0.014, 0.019], [0.975, 0.049, 0.02, 0.02, 0.044], [1, 0.051, 0.027, 0.023, 0.052]]
};
var DIGITS = [[7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 7, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 1, 1, 1], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7]];
var SIZE = { upper: { wide: [9.8, 10.4, 6.8, 7.1, 7.6, 6.6, 8.6], deep: [11, 11.4, 9, 9, 8, 6.2, 7], tall: [7, 7.5, 8, 8.6, 10, 9.2, 10.8] }, lower: { wide: [10.6, 11.2, 7.1, 7, 6.9, 5.9, 5.4], deep: [10.4, 10.6, 8.2, 7.9, 7.7, 6.3, 6], tall: [7, 7.4, 8, 8.6, 10.6, 9.2, 8.8] } };
var OPEN = 42 * Math.PI / 180;
var SO = Math.sin(OPEN);
var CO = Math.cos(OPEN);
var ARCH = (() => {
  const P = [[-88, 0, 0]];
  for (let i = 1; i <= 400; i++) {
    const a = Math.PI * i / 400, x = -Math.cos(a) * 88, f = Math.sin(a) ** 0.86 * 122, q = P[i - 1];
    P.push([x, f, q[2] + Math.hypot(x - q[0], f - q[1])]);
  }
  return P;
})();
var onArch = (s) => {
  let i = ARCH.findIndex((p) => p[2] >= s);
  i = i < 1 ? i === 0 ? 1 : 400 : i;
  const a = ARCH[i - 1], b = ARCH[i], k = (s - a[2]) / (b[2] - a[2]), l = b[2] - a[2];
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
var place = (x, f, h, upper) => {
  const y = 44 + f * SO - h * CO;
  return [x, upper ? -y : y, f * CO + h * SO - 62];
};
var TEETH = ["upper", "lower"].flatMap((jaw) => {
  const S = SIZE[jaw], n = [0, 1, 2, 3, 4, 5, 6, 6, 5, 4, 3, 2, 1, 0], sum = n.reduce((a, k) => a + S.wide[k], 0), mm = ARCH[400][2] / sum;
  let at = 0;
  const row = n.map((k) => {
    const w = S.wide[k] * mm, [x, f, tx, tf] = onArch(at + w / 2), ends = [at, at + w];
    at += w;
    return { ends, x, f, tx, tf, w: w * 0.475, d: S.deep[k] * mm * 0.45, h: S.tall[k] * mm * (k < 4 ? 1.22 : 1.12), molar: k < 2 ? 2 : k < 4 ? 1 : 0, upper: jaw === "upper" };
  });
  return jaw === "upper" ? row : row.reverse().map((t) => ({ ...t, back: true }));
});
var crown = (t, c, s, h) => {
  const e = t.molar ? 0.5 : 0.56, a = Math.sign(c) * Math.abs(c) ** e * (t.molar ? 0.9 + 0.1 * Math.sin(h * 2.6) : 0.74 + 0.26 * Math.sin(Math.min(1, h * 1.15) * 1.57)), b = Math.sign(s) * Math.abs(s) ** e * (t.molar === 2 ? 0.92 + 0.08 * Math.sin(h * 2.6) - 0.1 * h : t.molar ? 0.95 - 0.22 * h : 1 - 0.66 * h ** 1.4);
  return [a, b];
};
var onTooth = (t, a, b, h) => place(t.x + t.tx * a * t.w - t.tf * b * t.d, t.f + t.tf * a * t.w + t.tx * b * t.d, h * t.h, t.upper);
var SIDES = 10;
for (const t of TEETH) {
  t.rings = [0, 0.5, 1].map((h) => [...Array(SIDES)].map((_, i) => {
    const v = (i + 0.5) / SIDES * TAU, [a, b] = crown(t, Math.cos(v), Math.sin(v), h);
    return onTooth(t, a * (h === 1 ? 0.93 : 1), b * (h === 1 ? 0.93 : 1), h);
  }));
  t.pit = t.molar ? onTooth(t, 0, 0, 0.86) : null;
  t.mid = onTooth(t, 0, 0, 0.5);
  t.gum = [[13, 4], [17, -7], [11, -22]].map(([d, h]) => {
    const [p, q] = t.ends.map(onArch), at = (o, d2) => place(o[0] - o[3] * d2, o[1] + o[2] * d2, h, t.upper);
    return [at(p, -d), at(q, -d), at(q, d), at(p, d)];
  });
}
var cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
var unit = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((x) => x / l);
};
var SHAPES = {
  body: (d) => {
    const B = d.woman ? WOMAN : MAN;
    return cloud((u, i) => {
      if (u < 0.045) {
        FLAG[i] = 1;
        const p = heartCurve(rnd() * TAU, Math.sqrt(rnd()) * 0.95);
        return [10 + p[0], -132 + p[1], 28 + rnd() * 8, 1.5];
      }
      const w = rnd(), part = w < (B.hair ? 0.22 : 0.13) ? B.hair && rnd() < 0.66 ? B.hair : B.head : w < 0.45 ? B.torso : w < 0.65 ? B.arm : B.leg, side = w >= 0.45 ? sgn() : 1, top = part[0][0], end = part[part.length - 1][0], y = Math.round((top + rnd() * (end - top)) * 118) / 118, g = between(part, Math.min(end, Math.max(top, y))), a = rnd() * TAU;
      return [(side * g[1] + g[3] * Math.cos(a)) * BODY, (y - 0.5) * BODY, (g[2] + g[4] * Math.sin(a)) * BODY, 0.55 + rnd() * 0.4];
    });
  },
  heart: () => cloud((u) => {
    const s = u < 0.3 ? 0.96 + rnd() * 0.06 : Math.sqrt(rnd()), p = heartCurve(rnd() * TAU, s * 8);
    return [p[0], p[1] - 20 * s, Math.sqrt(Math.max(0, 1 - s * s)) * 68 * sgn(), u < 0.3 ? 1.02 : 0.4 + rnd() * 0.4];
  }),
  oxygen: () => cloud((u) => {
    if (u < 0.1) {
      const k = u / 0.1;
      return k < 0.5 ? [spread(6), -118 + k * 128, spread(6), 1.02] : [sgn() * (k - 0.5) * 80, -54 + (k - 0.5) * 68 + spread(4), spread(5), 1.02];
    }
    for (; ; ) {
      const m = sgn(), x = spread(1), y = spread(1), z = spread(1), d = (x / (0.62 + 0.19 * (y + 1))) ** 2 + (y * y) ** 1.3 + z * z;
      if (d < 1 && d > 0.62 && x * m > -0.72 + 0.3 * Math.max(0, -y)) return [m * 62 + x * 52, 18 + y * 104, z * 46, 0.35 + rnd() * 0.5];
    }
  }),
  steps: (d) => {
    const max = Math.max(1, ...d.week), base = max * 0.1, total = d.week.reduce((a, b) => a + b, 0) + 7 * base;
    return cloud(() => {
      let r = rnd() * total, i = 0;
      while (i < 6 && r > d.week[i] + base) {
        r -= d.week[i] + base;
        i++;
      }
      const h = 14 + d.week[i] / max * 222, f = Math.floor(rnd() * 5), x = f === 0 ? 1 : f === 1 ? -1 : spread(1), z = f === 2 ? 1 : f === 3 ? -1 : spread(1), y = f === 4 ? 1 : Math.min(1, Math.round(rnd() * h / 6) * 6 / h);
      return [(i - 3) * 42 + x * 16, 122 - y * h, z * 16, i === 6 ? 1.02 : 0.55];
    });
  },
  activity: (d) => cloud((u, i) => {
    const k = i % 3, r = [122, 88, 54][k], a = rnd() * TAU, b = rnd() * TAU;
    return [Math.sin(a) * (r + 10 * Math.cos(b)), -Math.cos(a) * (r + 10 * Math.cos(b)), 10 * Math.sin(b), a / TAU < d.rings[k] ? 1.6 : 0.34];
  }),
  sleep: (d) => cloud(() => {
    for (; ; ) {
      const u = spread(1), a = rnd() * TAU, s = Math.sqrt(1 - u * u), x = s * Math.cos(a) * 120, y = u * 120;
      if ((x - 54) ** 2 + (y + 26) ** 2 > 104 * 104) return [x + 22, y, s * Math.sin(a) * 74, d.sleep == null ? 0.45 + rnd() * 0.5 : y > 120 - 240 * Math.min(1, d.sleep / 480) ? 1 : 0.35];
    }
  }),
  phone: (d) => cloud(() => {
    if (rnd() < 0.34) {
      const [x, y2] = roundedRect(70, 136, 18, 0.66);
      return [x, y2, spread(9), 0.9];
    }
    const y = spread(1);
    return [spread(60), y * 125, 9, y > 1 - 2 * d.phone / 100 ? 0.95 : 0.14];
  }),
  watch: (d) => {
    const C = 10.5, P = [];
    [...d.clock].forEach((t, k) => DIGITS[t].forEach((row, y) => {
      for (let x = 0; x < 3; x++) if (row >> 2 - x & 1) P.push([(k % 2 * 4 + x - 3) * C, ((k >> 1) * 6 + y - 5) * C]);
    }));
    return cloud((u) => {
      if (u < 0.4) {
        const q = P[Math.floor(rnd() * P.length)];
        return [q[0] + spread(C * 0.43), q[1] + spread(C * 0.43), 15, 1.05];
      }
      if (u < 0.62) {
        const [x, y] = roundedRect(60, 76, 24, 0.58);
        return [x, y, spread(13), 0.9];
      }
      if (u < 0.64) return [62 + rnd() * 7, -30 + rnd() * 20, spread(6), 1];
      if (u < 0.76) {
        const y = spread(1);
        return [spread(52), y * 68, 12, y > 1 - 2 * d.watch / 100 ? 0.7 : 0.12];
      }
      const k = rnd();
      return [(rnd() < 0.3 ? sgn() : spread(1)) * (46 - 9 * k), sgn() * (78 + 66 * Math.sin(k * 1.45)), -78 * (1 - Math.cos(k * 1.45)), 0.5];
    });
  },
  weight: (d) => {
    const v = -2.3 + 4.6 * Math.min(1, Math.max(0, d.weight)), c = Math.cos(-0.95), s = Math.sin(-0.95), tilt = (x, y, z, l) => [x, y * c - z * s, y * s + z * c, l];
    return cloud((u) => {
      if (u < 0.25) {
        const a = -2.3 + rnd() * 4.6, r = 66 + rnd() * 8;
        return tilt(Math.sin(a) * r, 14, -Math.cos(a) * r, a < v ? 1.05 : 0.3);
      }
      if (u < 0.3) {
        const l = rnd() * 56;
        return tilt(Math.sin(v) * l, 16, -Math.cos(v) * l, 1.5);
      }
      const w = 126;
      let x = spread(w), z = spread(w);
      if (rnd() < 0.45) {
        if (rnd() < 0.5) x = Math.sign(x) * w;
        else z = Math.sign(z) * w;
        return tilt(x, spread(12), z, 0.75);
      }
      x = Math.round(x / 10.5) * 10.5;
      return tilt(x, rnd() < 0.6 ? 12 : -12, z, 0.4);
    });
  },
  home: (d) => cloud(() => {
    const w = 92, q = 70, f = rnd();
    if (f < 0.4) {
      const k = rnd();
      return [sgn() * k * (w + 16), -112 + k * 84, spread(q + 10), 0.85];
    }
    if (f < 0.52) return [spread(0.3 * w), 30 + rnd() * 62, q, d.home ? 1.4 : 0.3];
    if (f < 0.8) return [spread(w), -34 + rnd() * 126, sgn() * q, 0.42];
    return [sgn() * w, -34 + rnd() * 126, spread(q), 0.42];
  }),
  teeth: (d) => {
    const now = Math.max(0, Math.min(119.5, d.brushed)) / 30 * 7, at = TEETH[Math.min(27, Math.floor(now))], tip = place(at.x, at.f, at.h + 13, at.upper), down = unit(place(at.x, at.f, at.h, at.upper).map((v, i) => v - tip[i]));
    const way = unit([-tip[0], -tip[1], 95 - tip[2]]), side = unit(cross(way, down)), up = cross(side, way), along = (w) => [0, 1, 2].map((k) => tip[k] + way[k] * w - up[k] * 2);
    BRUSH = { head: along(0), neck: along(16), grip: along(50), end: along(120) };
    let n = 0;
    const out = cloud((u, i) => {
      if (i % 15 < 2) {
        FLAG[i] = 1;
        let w, s, b2, l2 = 0.8;
        const r = rnd();
        if (r < 0.4) {
          w = spread(12);
          s = spread(7.5);
          b2 = rnd() * 12;
          l2 = 1.05;
        } else if (r < 0.55) {
          const t2 = rnd() * TAU;
          w = Math.cos(t2) * 15;
          s = Math.sin(t2) * 9.5;
          b2 = -rnd() * 4;
        } else {
          const t2 = rnd() * TAU, k2 = r < 0.66 ? 0 : 1;
          w = k2 ? 48 + rnd() * 74 : 14 + rnd() * 34;
          const q2 = k2 ? 6.5 : 2.4;
          s = Math.cos(t2) * q2;
          b2 = Math.sin(t2) * q2 - 2;
        }
        return [0, 1, 2].map((k2) => tip[k2] + way[k2] * w + side[k2] * s + up[k2] * b2).concat(l2);
      }
      const k = n++ % 28, t = TEETH[k], v = rnd() * TAU, kind = rnd();
      let h = 1, m = 1, l = 1.02, edge = true;
      if (kind < 0.3) {
        h = rnd();
        l = 0.55;
        edge = false;
      } else if (kind < 0.42) h = 0;
      else if (kind < 0.8) m = 0.93;
      else {
        m = Math.sqrt(rnd()) * 0.85;
        l = 0.6;
        edge = false;
      }
      const [a, b] = crown(t, Math.cos(v), Math.sin(v), h), top = h === 1, sec = SECOND[i] = (k + ((t.back ? -a : a) + 1) / 2) * 30 / 7, lit = sec < d.brushed;
      if (lit && d.pressure[Math.floor(sec)] === 2) FLAG[i] = 2;
      TOOTH[i] = k;
      const p = onTooth(t, a * m, b * m, h), q = top ? onTooth(t, a * m, b * m, 2) : onTooth(t, a * 2, b * 2, h), o = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], len = Math.hypot(...o) || 1;
      FACE.set(o.map((x) => x / len), i * 3);
      return [...p, lit ? l : edge ? 0.34 : 0.14];
    });
    out.brush = BRUSH;
    return out;
  }
};
var buildShape = (name, data, particles) => {
  count = particles;
  return SHAPES[name](data);
};

// src/entities.js
var PHONE = {
  steps: ["health_steps", "health_connect_daily_steps"],
  distance: ["walking_running_distance", "health_connect_daily_distance"],
  floors: ["flights_climbed", "health_connect_daily_floors"],
  active_energy: ["active_energy", "health_connect_total_active_calories_burned", "health_connect_active_calories_burned"],
  move_goal: ["move_goal"],
  exercise: ["exercise_time"],
  exercise_goal: ["exercise_goal"],
  stand: ["stand_hours"],
  stand_goal: ["stand_goal"],
  heart_rate: ["heart_rate", "health_connect_heart_rate"],
  resting_heart_rate: ["resting_heart_rate", "health_connect_resting_heart_rate"],
  heart_rate_variability: ["heart_rate_variability", "health_connect_heart_rate_variability"],
  vo2_max: ["vo2_max", "health_connect_vo2_max"],
  oxygen: ["blood_oxygen", "health_connect_oxygen_saturation"],
  respiratory_rate: ["respiratory_rate", "health_connect_respiratory_rate"],
  sleep: ["sleep_duration", "health_connect_sleep_duration"],
  sleep_deep: ["deep_sleep", "health_connect_sleep_deep_duration"],
  sleep_rem: ["rem_sleep", "health_connect_sleep_rem_duration"],
  sleep_light: ["core_sleep", "health_connect_sleep_light_duration"],
  sleep_awake: ["awake", "health_connect_sleep_awake_duration"],
  weight: ["weight", "health_connect_weight"],
  phone_battery: ["battery_level"],
  phone_battery_state: ["battery_state"],
  network: ["connection_type", "network_type"],
  watch_battery: ["watch_battery_level"],
  watch_battery_state: ["watch_battery_state"],
  address: ["geocoded_location"]
};
var BRUSH2 = { brush_state: "toothbrush_state", brush_pressure: "pressure", brush_mode: "mode" };
var FIELDS = [...Object.keys(PHONE).filter((k) => k !== "address"), "brush_state", "brush_time", "brush_pressure", "brush_mode", "brush_battery"];
var onDevice = (hass, id) => id ? Object.values(hass.entities || {}).filter((e) => e.device_id === id && e.entity_id.startsWith("sensor.")) : [];
var NAMES = Object.entries(PHONE).flatMap(([field, names]) => names.map((n) => [n, field])).sort((a, b) => b[0].length - a[0].length);
var fieldOf = (id) => NAMES.find(([n]) => id.endsWith("_" + n) || id === "sensor." + n);
function findEntities(hass, config) {
  const found = {}, rank = {};
  for (const e of onDevice(hass, config.phone)) {
    const hit = fieldOf(e.entity_id);
    if (!hit) continue;
    const r = PHONE[hit[1]].indexOf(hit[0]);
    if (!(hit[1] in found) || r < rank[hit[1]]) {
      found[hit[1]] = e.entity_id;
      rank[hit[1]] = r;
    }
  }
  for (const e of onDevice(hass, config.watch)) {
    if (/_battery_level$/.test(e.entity_id)) found.watch_battery = e.entity_id;
    if (/_battery_state$/.test(e.entity_id)) found.watch_battery_state = e.entity_id;
  }
  for (const e of onDevice(hass, config.toothbrush)) {
    for (const f in BRUSH2) if (e.translation_key === BRUSH2[f]) found[f] = e.entity_id;
    const cls = hass.states[e.entity_id]?.attributes.device_class;
    if (cls === "duration") found.brush_time = e.entity_id;
    if (cls === "battery") found.brush_battery = e.entity_id;
  }
  for (const f of FIELDS) if (config[f]) found[f] = config[f];
  return found;
}
function guessConfig(hass) {
  const score = {};
  for (const e of Object.values(hass?.entities || {})) if (e.platform === "mobile_app" && e.device_id && e.entity_id.startsWith("sensor.")) {
    const hit = fieldOf(e.entity_id);
    if (hit) score[e.device_id] = (score[e.device_id] || 0) + (/battery|connection|network|geocoded/.test(hit[0]) ? 1 : 10);
  }
  const phone = Object.keys(score).sort((a, b) => score[b] - score[a])[0];
  if (!phone) return {};
  const trackers = Object.values(hass.entities).filter((e) => e.device_id === phone && e.entity_id.startsWith("device_tracker.")).map((e) => e.entity_id);
  const person = Object.values(hass.states).find((s) => s.entity_id.startsWith("person.") && (s.attributes.device_trackers || []).some((t) => trackers.includes(t)))?.entity_id;
  return person ? { phone, person } : { phone };
}
var isHealthSensor = (hass, id) => {
  const e = hass.entities?.[id], hit = e?.platform === "mobile_app" && fieldOf(id);
  return hit && !/battery|connection|network|geocoded/.test(hit[0]) ? e.device_id : null;
};

// src/teeth.js
var DARK = [3, 8, 8];
var mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
var css = (c, a) => `rgba(${c.map(Math.round)},${a})`;
var LIGHT = [-0.3, -0.35, 0.88];
var WHITE = [255, 255, 255];
var UNLIT = [122, 160, 164];
var RED = [255, 96, 84];
var GUM = [196, 74, 96];
function drawTeeth(c, project, color, data, alpha, dots, brush, time) {
  const now = data.guide ? Math.min(27, Math.floor(data.brushed / 30 * 7)) : -9, pulse = time ? 0.5 + 0.5 * Math.sin(time / 260) : 0.7;
  const parts = [];
  TEETH.forEach((t, k) => {
    const [, , , , z] = project(t.mid);
    parts.push([z, k, false], [project(t.gum[1].reduce((a, p) => a.map((v, i) => v + p[i] / 4), [0, 0, 0]))[4] - 14, k, true]);
  });
  let shades = /* @__PURE__ */ new Map();
  const face = (pts, base, shine) => {
    const [p, q, r] = pts, a = q[2] - p[2], b = q[3] - p[3], d = q[4] - p[4], e = r[2] - p[2], f = r[3] - p[3], g = r[4] - p[4];
    let x = b * g - d * f, y = d * e - a * g, z = a * f - b * e;
    const l = (Math.hypot(x, y, z) || 1) * (z < 0 ? -1 : 1);
    const light = Math.max(0, (x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2]) / l), level = Math.round((shine[0] + shine[1] * light) * 22);
    let same = shades.get(level);
    if (!same) shades.set(level, same = [mix(DARK, base, level / 22), []]);
    same[1].push(pts);
  };
  const flush = () => {
    for (const [color2, faces] of shades.values()) {
      c.fillStyle = c.strokeStyle = css(color2, alpha);
      c.beginPath();
      for (const pts of faces) {
        c.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
        c.closePath();
      }
      c.fill();
      c.stroke();
    }
    shades = /* @__PURE__ */ new Map();
  };
  const winding = (pts) => pts.reduce((s, o, i) => {
    const e = pts[(i + 1) % pts.length];
    return s + o[0] * e[1] - e[0] * o[1];
  }, 0);
  c.lineWidth = 0.6;
  c.lineJoin = "round";
  for (const [, k, gum] of parts.sort((a, b) => a[0] - b[0])) {
    const t = TEETH[k], flip = t.upper ? 1 : -1;
    if (gum) {
      const [a, b, d] = t.gum.map((ring) => ring.map(project));
      for (const [lo, hi] of [[d, b], [b, a]]) for (let i = 0; i < 4; i++) {
        if (i === 1 || i === 3) continue;
        const j = (i + 1) % 4, f = [lo[i], lo[j], hi[j], hi[i]];
        if (winding(f) * flip < 0) face(f, GUM, [0.12, 0.42]);
      }
      if (winding(a) * flip < 0) face(a, GUM, [0.12, 0.42]);
      flush();
      continue;
    }
    const from = k * 30 / 7, lit = Math.max(0, Math.min(1, (data.brushed - from) / (30 / 7)));
    let hard = 0, n = 0;
    for (let i = Math.floor(from); i < Math.min(data.brushed, from + 30 / 7); i++) {
      n++;
      if (data.pressure[i] === 2) hard++;
    }
    const ahead = now < 0 ? 99 : k - now, base = ahead === 0 ? mix(color, WHITE, 0.35 + 0.5 * pulse) : ahead > 0 && ahead < 4 ? mix(UNLIT, color, (0.62 - 0.15 * ahead) * pulse) : mix(UNLIT, n && hard / n > 0.3 ? mix(RED, color, 0.25 * (1 - hard / n)) : color, lit), glow = ahead === 0 ? 1.15 : ahead > 0 && ahead < 4 ? (0.8 - 0.2 * ahead) * pulse : lit, shine = [0.1 + 0.16 * glow, 0.26 + 0.5 * glow], rings = t.rings.map((r) => r.map(project));
    if (ahead === 0) {
      const [x, y] = project(t.mid), g = c.createRadialGradient(x, y, 2, x, y, 58);
      g.addColorStop(0, css(color, alpha * (0.4 + 0.35 * pulse)));
      g.addColorStop(1, css(color, 0));
      c.fillStyle = g;
      c.fillRect(x - 58, y - 58, 116, 116);
    }
    for (let h = 0; h < 2; h++) for (let i = 0; i < SIDES; i++) {
      const j = (i + 1) % SIDES, f = [rings[h][i], rings[h][j], rings[h + 1][j], rings[h + 1][i]];
      if (winding(f) * flip < 0) face(f, base, shine);
    }
    flush();
    const top = rings[2];
    if (winding(top) * flip < 0) {
      if (t.pit) {
        const pit = project(t.pit);
        for (let i = 0; i < SIDES; i++) face([top[i], top[(i + 1) % SIDES], pit], base, [shine[0] + 0.04, shine[1] + 0.06]);
      } else face(top, base, [shine[0] + 0.14, shine[1]]);
    }
    flush();
    dots(k);
  }
  if (brush) {
    const at = Object.fromEntries(Object.entries(brush).map(([n, p]) => [n, project(p)])), rod = (a, b, w, col) => {
      c.strokeStyle = col;
      c.lineCap = "round";
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
    };
    for (const [grow, col] of [[2.5, css([190, 215, 212], alpha * 0.9)], [0, css([26, 44, 46], alpha)]]) {
      rod(at.head, at.neck, 15 + grow, col);
      rod(at.neck, at.grip, 5 + grow, col);
      rod(at.grip, at.end, 13 + grow, col);
    }
  }
}

// src/i18n.js
var en = {
  names: { sleep: "Sleep", teeth: "Brushing", heart: "Heart", oxygen: "Oxygen", activity: "Activity", watch: "Watch", weight: "Weight", phone: "Phone", steps: "Steps", home: "Location" },
  wholeBody: "Whole body",
  previous: "Previous",
  next: "Next",
  yesterday: (t) => `yesterday ${t}`,
  empty: "Choose your phone in the card settings, and your body fills with your own numbers.",
  home: "Home",
  away: "Away",
  since: (place2, t) => `${place2} since ${t}`,
  place: "Place",
  network: "Network",
  onMap: "On the map",
  seeMap: "See the map",
  sleepTitle: "Sleep last night",
  hours: "hours",
  noSleep: "no night recorded",
  sleepGood: "A good night.",
  sleepShort: "A short night. Take it easy this evening.",
  sleepNone: "Wear your watch to bed and the moon fills with your night.",
  deep: "Deep",
  rem: "REM",
  light: "Light",
  awake: "Awake",
  stages: "Your night in colours: deep, REM, light, awake",
  nights: "Night by night",
  seeNights: "See night by night",
  heartTitle: "Heart rate",
  bpm: "beats per minute",
  heartNote: (t) => `The heart beats at your own pace, measured ${t}.`,
  resting: "Resting",
  variability: "Variability",
  fitness: "Fitness",
  heartToday: "Your heart rate today",
  lowest: (v) => `Lowest ${v}`,
  highest: (v) => `Highest ${v}`,
  seeHeart: "See today",
  oxygenTitle: "Blood oxygen",
  noReading: "No reading yet.",
  measured: (t) => `Measured ${t}.`,
  breathing: "Breathing",
  perMin: "/min",
  activityTitle: "Activity today",
  of: (v, u) => `of ${v} ${u}`,
  goalReached: "You reached your move goal!",
  goalLeft: (v, u) => `${v} ${u} left to your move goal.`,
  move: "Move",
  exercise: "Exercise",
  stand: "Stand",
  weightTitle: "Weight",
  lastWeek: "Last week",
  last30: "Last 30 days",
  weightNote: (t) => `Last weighed ${t}.`,
  sinceDate: (d) => `Since ${d}`,
  seeWeight: "See the trend",
  watchTitle: "Watch",
  phoneTitle: "Phone",
  left: "left",
  battery: "Battery",
  power: "Power",
  charging: "Charging",
  notCharging: "Not charging",
  full: "Fully charged",
  stepsTitle: "Steps today",
  stepsNote: (v) => `Your average over the last week is ${v}. Each tower is one day.`,
  stepsNoteEmpty: "Each tower is one day.",
  distance: "Distance",
  floors: "Floors",
  best: (d) => `Best, ${d}`,
  today: "today",
  week: "Last seven days",
  seeWeek: "See all seven days",
  teethTitle: (t) => `Brushed ${t}`,
  teethNone: "No brushing recorded this week.",
  teethPlain: "Brushing",
  brushing: "Brushing now",
  of2: "of 2:00",
  lighter: "Press a little lighter.",
  ready: "Ready to brush",
  readyNote: "Start upper left, at the very back. The lit tooth shows you the way.",
  zones: ["Upper left", "Upper right", "Lower right", "Lower left"],
  ways: ["Follow the lit tooth from the back to the middle.", "Carry on from the middle to the back.", "Move down, and go from the back to the middle.", "Final stretch, from the middle to the back."],
  soon: (z) => `Get ready: ${z.toLowerCase()} is next.`,
  soonDone: "Almost there!",
  upNext: "Next",
  switchIn: "Switch in",
  finish: "Finish",
  extra: "Two minutes done. Brush on if you like.",
  teethDone: "Your whole mouth is lit. Well done!",
  teethShort: (s) => `Stopped ${s} seconds before your mouth was full.`,
  teethHard: "Red shows when you pressed too hard.",
  program: "Mode",
  pressure: "Good pressure",
  arcs: "Top arc is morning, bottom arc is evening. Red means you often pressed too hard.",
  seeTeeth: "See the last seven days",
  modes: { daily_clean: "Daily clean", intense: "Intense", sensitive: "Sensitive", super_sensitive: "Super sensitive", whitening: "Whiten", whiten: "Whiten", gum_care: "Gum care", tongue_cleaning: "Tongue clean", deep_clean: "Deep clean", smart_adapt: "Smart adapt", turbo: "Turbo", massage: "Massage" },
  networks: { "Wi-Fi": "Wi-Fi", wifi: "Wi-Fi", Cellular: "Cellular", cellular: "Cellular", ethernet: "Ethernet" },
  editor: {
    phone: "Phone",
    watch: "Watch",
    toothbrush: "Oral-B toothbrush",
    person: "Person",
    figure: "Figure",
    man: "Man",
    woman: "Woman",
    show_map: "Show a map under the house",
    brush_guide: "Open the brushing guide when I start brushing",
    hide: "Hide these",
    language: "Language",
    particles: "Number of particles",
    height: "Height in pixels",
    flat: "Square corners",
    look: "Look",
    sensors: "Choose sensors yourself",
    help: { phone: "Your phone. The card finds the health sensors on it by itself.", watch: "Your watch. Only needed if it is a device of its own.", toothbrush: "Your Oral-B toothbrush, for the brushing guide.", particles: "Lower this if the animation stutters on an old tablet.", height: "Leave empty to follow the dashboard." }
  },
  fields: { steps: "Steps", distance: "Distance", floors: "Floors", active_energy: "Active energy", move_goal: "Move goal", exercise: "Exercise minutes", exercise_goal: "Exercise goal", stand: "Stand hours", stand_goal: "Stand goal", heart_rate: "Heart rate", resting_heart_rate: "Resting heart rate", heart_rate_variability: "Heart rate variability", vo2_max: "VO2 max", oxygen: "Blood oxygen", respiratory_rate: "Breathing rate", sleep: "Sleep", sleep_deep: "Deep sleep", sleep_rem: "REM sleep", sleep_light: "Light sleep", sleep_awake: "Awake", weight: "Weight", phone_battery: "Phone battery", phone_battery_state: "Phone charging state", network: "Phone network", watch_battery: "Watch battery", watch_battery_state: "Watch charging state", brush_state: "Toothbrush state", brush_time: "Brushing time", brush_pressure: "Brushing pressure", brush_mode: "Brushing mode", brush_battery: "Toothbrush battery" }
};
var nb = {
  names: { sleep: "Søvn", teeth: "Tannpuss", heart: "Puls", oxygen: "Oksygen", activity: "Bevegelse", watch: "Klokke", weight: "Vekt", phone: "Telefon", steps: "Skritt", home: "Sted" },
  wholeBody: "Hele kroppen",
  previous: "Forrige",
  next: "Neste",
  yesterday: (t) => `i går ${t}`,
  empty: "Velg telefonen din i oppsettet til kortet, så fylles kroppen med dine egne tall.",
  home: "Hjemme",
  away: "Ute",
  since: (s, t) => `${s} siden ${t}`,
  place: "Sted",
  network: "Nett",
  onMap: "På kartet",
  seeMap: "Se kartet",
  sleepTitle: "Søvn i natt",
  hours: "timer",
  noSleep: "ingen natt målt",
  sleepGood: "En god natt.",
  sleepShort: "Litt kort natt. Ta det med ro i kveld.",
  sleepNone: "Sov med klokka på, så fylles månen med natta di.",
  deep: "Dyp",
  rem: "REM",
  light: "Lett",
  awake: "Våken",
  stages: "Natta i farger: dyp, REM, lett og våken",
  nights: "Natt for natt",
  seeNights: "Se natt for natt",
  heartTitle: "Puls",
  bpm: "slag i minuttet",
  heartNote: (t) => `Hjertet slår i takt med din egen puls, målt ${t}.`,
  resting: "Hvile",
  variability: "Variasjon",
  fitness: "Kondisjon",
  heartToday: "Pulsen i dag",
  lowest: (v) => `Lavest ${v}`,
  highest: (v) => `Høyest ${v}`,
  seeHeart: "Se pulsen i dag",
  oxygenTitle: "Oksygen i blodet",
  noReading: "Ingen måling ennå.",
  measured: (t) => `Målt ${t}.`,
  breathing: "Pust",
  perMin: "/min",
  activityTitle: "Aktivitet i dag",
  of: (v, u) => `av ${v} ${u}`,
  goalReached: "Målet for bevegelse er nådd!",
  goalLeft: (v, u) => `${v} ${u} igjen til målet for bevegelse.`,
  move: "Bevegelse",
  exercise: "Trening",
  stand: "Stå",
  weightTitle: "Vekt",
  lastWeek: "Siste uke",
  last30: "Siste 30 dager",
  weightNote: (t) => `Sist veid ${t}.`,
  sinceDate: (d) => `Siden ${d}`,
  seeWeight: "Se vekta over tid",
  watchTitle: "Klokke",
  phoneTitle: "Telefon",
  left: "igjen",
  battery: "Batteri",
  power: "Lading",
  charging: "Lader",
  notCharging: "Lader ikke",
  full: "Fulladet",
  stepsTitle: "Skritt i dag",
  stepsNote: (v) => `Snittet siste uke er ${v}. Hvert tårn er en dag.`,
  stepsNoteEmpty: "Hvert tårn er en dag.",
  distance: "Avstand",
  floors: "Etasjer",
  best: (d) => `Best, ${d}`,
  today: "i dag",
  week: "Siste sju dager",
  seeWeek: "Se alle sju dagene",
  teethTitle: (t) => `Tannpuss, ${t}`,
  teethNone: "Ingen puss registrert den siste uka.",
  teethPlain: "Tannpuss",
  brushing: "Pusser nå",
  of2: "av 2:00",
  lighter: "Trykk litt lettere.",
  ready: "Klar til å pusse",
  readyNote: "Start oppe til venstre, helt bakerst. Tannen som lyser, viser vei.",
  zones: ["Oppe til venstre", "Oppe til høyre", "Nede til høyre", "Nede til venstre"],
  ways: ["Følg tannen som lyser, fra bakerst til midten.", "Fortsett fra midten og bakover.", "Gå ned, og puss fra bakerst til midten.", "Siste innspurt, fra midten og bakover."],
  soon: (z) => `Gjør deg klar: ${z.toLowerCase()} er neste.`,
  soonDone: "Nesten i mål!",
  upNext: "Neste",
  switchIn: "Bytt om",
  finish: "Ferdig",
  extra: "To minutter er gjort. Fortsett gjerne.",
  teethDone: "Hele munnen lyser. Bra jobba!",
  teethShort: (s) => `Stoppet ${s} sekunder før munnen var full.`,
  teethHard: "Rødt viser når du trykket for hardt.",
  program: "Program",
  pressure: "Riktig trykk",
  arcs: "Øverste bue er morgen, nederste er kveld. Rødt betyr at trykket ofte var for hardt.",
  seeTeeth: "Se de siste sju dagene",
  modes: { daily_clean: "Daglig rens", intense: "Intensiv", sensitive: "Skånsom", super_sensitive: "Ekstra skånsom", whitening: "Hvitere tenner", whiten: "Hvitere tenner", gum_care: "Tannkjøtt", tongue_cleaning: "Tungerens", deep_clean: "Dyp rens", smart_adapt: "Automatisk", turbo: "Turbo", massage: "Massasje" },
  networks: { "Wi-Fi": "Wi-Fi", wifi: "Wi-Fi", Cellular: "Mobilnett", cellular: "Mobilnett", ethernet: "Kabel" },
  editor: {
    phone: "Telefon",
    watch: "Klokke",
    toothbrush: "Oral-B-tannbørste",
    person: "Person",
    figure: "Figur",
    man: "Mann",
    woman: "Kvinne",
    show_map: "Vis kart under huset",
    brush_guide: "Åpne pusseguiden når jeg begynner å pusse",
    hide: "Skjul disse",
    language: "Språk",
    particles: "Antall partikler",
    height: "Høyde i piksler",
    flat: "Rette hjørner",
    look: "Utseende",
    sensors: "Velg sensorer selv",
    help: { phone: "Telefonen din. Kortet finner helsesensorene på den selv.", watch: "Klokka di. Trengs bare hvis den er en egen enhet.", toothbrush: "Oral-B-tannbørsten din, til pusseguiden.", particles: "Senk tallet hvis animasjonen hakker på et gammelt nettbrett.", height: "La stå tomt for å følge dashbordet." }
  },
  fields: { steps: "Skritt", distance: "Avstand", floors: "Etasjer", active_energy: "Aktiv energi", move_goal: "Mål for bevegelse", exercise: "Treningsminutter", exercise_goal: "Mål for trening", stand: "Ståtimer", stand_goal: "Mål for å stå", heart_rate: "Puls", resting_heart_rate: "Hvilepuls", heart_rate_variability: "Pulsvariasjon", vo2_max: "Kondisjon (VO2 maks)", oxygen: "Oksygen i blodet", respiratory_rate: "Pust i minuttet", sleep: "Søvn", sleep_deep: "Dyp søvn", sleep_rem: "REM-søvn", sleep_light: "Lett søvn", sleep_awake: "Våken", weight: "Vekt", phone_battery: "Batteri i telefonen", phone_battery_state: "Lading av telefonen", network: "Nett på telefonen", watch_battery: "Batteri i klokka", watch_battery_state: "Lading av klokka", brush_state: "Status for tannbørsten", brush_time: "Pussetid", brush_pressure: "Trykk", brush_mode: "Program", brush_battery: "Batteri i tannbørsten" }
};
var LANGUAGES = { en, nb };
var pick = (choice, hassLanguage) => {
  const l = choice && choice !== "auto" ? choice : /^(nb|nn|no)\b/.test(hassLanguage || "") ? "nb" : "en";
  return LANGUAGES[l] || en;
};

// src/fonts/body-regular.woff2
var body_regular_default = "data:font/woff2;base64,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";

// src/fonts/body-semibold.woff2
var body_semibold_default = "data:font/woff2;base64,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";

// src/fonts/display.woff2
var display_default = "data:font/woff2;base64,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";

// src/style.js
var GROUND = "#030808";
var loadFonts = () => {
  if (document.getElementById("particle-body-fonts")) return;
  const s = document.createElement("style");
  s.id = "particle-body-fonts";
  s.textContent = [["ParticleText", body_regular_default, "400 500"], ["ParticleText", body_semibold_default, "600 700"], ["ParticleDisplay", display_default, "800"]].map(([f, u, w]) => `@font-face{font-family:${f};src:url(${u}) format("woff2");font-weight:${w};font-display:swap}`).join("");
  document.head.append(s);
};
var CSS = `
:host{display:block;position:relative;height:100%;min-height:600px;color:#effaf6;font-family:ParticleText,system-ui,sans-serif;font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;background:${GROUND};border-radius:var(--ha-card-border-radius,12px);overflow:hidden}
*{box-sizing:border-box}h2,h3,p{margin:0}
button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}button:focus-visible{outline:2px solid #8cf5d6;outline-offset:3px;border-radius:8px}
.root{position:absolute;inset:0;overflow:hidden}
canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;-webkit-mask-image:linear-gradient(#0000,#000 70px);mask-image:linear-gradient(#0000,#000 70px)}
.body,.detail{transition:opacity .35s}.off{opacity:0;visibility:hidden;pointer-events:none!important}.off *{pointer-events:none!important}
.body{position:absolute;left:50%;top:0;width:390px;transform-origin:0 0;pointer-events:none}.body button{pointer-events:auto}
.body svg{position:absolute;left:0;top:0;fill:none;stroke-width:1.2;overflow:visible}
.place{position:absolute;left:20px;top:0;min-height:36px;font-size:16px;color:#ffb469;z-index:2}
.tag{position:absolute;width:100px;min-height:50px}.tag.r{text-align:right}.tag span{display:block;font-size:15px;line-height:1.2;color:#b3ccc5}.tag b{display:block;font-size:27px;font-weight:600;line-height:1.1;letter-spacing:-.01em;white-space:nowrap}
.empty{position:absolute;left:0;right:0;bottom:0;padding:70px 28px 28px;background:linear-gradient(#03080800,${GROUND} 60%);text-align:center;font-size:17px;line-height:1.4;color:#c9dcd6;text-wrap:balance}
.detail{position:absolute;inset:0}.scroll{position:absolute;inset:0;overflow-y:auto;scrollbar-width:none;touch-action:pan-y;-webkit-overflow-scrolling:touch}.scroll::-webkit-scrollbar{display:none}
.air{pointer-events:none}.text{padding:26px 20px 128px;background:linear-gradient(#03080800,#030808e6 70px,${GROUND} 210px)}
h2{font-size:20px;font-weight:600}.big{display:flex;align-items:baseline;gap:10px;margin-top:8px}.big b{font-family:ParticleDisplay,Impact,sans-serif;font-weight:800;font-size:116px;line-height:.86;letter-spacing:-.015em;white-space:nowrap;color:var(--c)}.big span{font-size:20px;white-space:nowrap}.note{margin-top:12px;font-size:17px;line-height:1.35;color:#c9dcd6}
.rows{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 12px;margin-top:20px}.rows span{display:block;font-size:15px;color:#b3ccc5}.rows strong{display:block;font-size:22px;font-weight:600;line-height:1.2;overflow-wrap:anywhere}
.more{margin-top:28px}.more h3{margin:0 0 12px;font-size:17px;font-weight:600}.line{display:block;width:100%;height:130px;overflow:visible}.axis{display:flex;justify-content:space-between;font-size:14px;color:#b3ccc5;margin-top:6px}
.week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;height:158px;align-items:end;text-align:center;font-size:14px;color:#b3ccc5}.week i{display:block;border-radius:7px;background:color-mix(in srgb,var(--c) 38%,#0b1413);margin:5px 0 7px}.week .now i{background:var(--c)}.now{color:#effaf6!important;font-weight:600}
.arcs{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;text-align:center;font-size:14px;color:#b3ccc5}.arcs svg{display:block;width:100%;max-width:64px;margin:0 auto 4px;fill:none;stroke-width:6;stroke-linecap:round}.foot{margin-top:14px;font-size:15px;line-height:1.4;color:#b3ccc5}
.stages{display:flex;gap:3px;height:20px;margin-bottom:22px}.stages i{border-radius:5px;min-width:4px}
nav{position:absolute;left:0;right:0;bottom:0;max-width:520px;margin:0 auto;padding:22px 16px 16px;display:grid;grid-template-columns:56px 1fr 56px;gap:8px;pointer-events:none;background:linear-gradient(#03080800,${GROUND} 26px)}nav button{pointer-events:auto;height:54px;border-radius:18px;background:#14211f;display:grid;place-items:center;font-size:18px;font-weight:600;transition:transform .12s,background .4s}nav button:active{transform:scale(.96)}
nav .hint{grid-column:1/-1;height:26px;border-radius:13px;background:none;font-size:15px;font-weight:400;color:#c9dcd6;justify-self:center;padding:0 14px}nav .hint:empty,nav .hint.off{display:none}nav .all{background:var(--c);color:#04100d}nav svg{width:20px;height:20px;fill:none;stroke:#effaf6;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
@media(min-width:600px){.text{padding-left:28px;padding-right:28px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}`;

// src/card.js
var VIEWS = {
  sleep: ["#b0a0ff", "l", -0.045, -0.016, 0.045],
  teeth: ["#4fe8ff", "l", 0.115, -0.014, 0.094],
  heart: ["#ff5f6d", "r", 0.1, 0.03, 0.255],
  oxygen: ["#7fd0ff", "l", 0.29, -0.045, 0.285],
  activity: ["#b0ff4a", "l", 0.47, -0.163, 0.475],
  watch: ["#ff9be0", "r", 0.345, 0.163, 0.475],
  weight: ["#f3f0e6", "l", 0.65, -0.035, 0.42],
  phone: ["#5dffa0", "r", 0.62, 0.06, 0.56],
  steps: ["#ffd21f", "r", 0.87, 0.066, 0.965],
  home: ["#ff9d45"]
};
var NEEDS = { sleep: "sleep", teeth: "brush_time", heart: "heart_rate", oxygen: "oxygen", activity: "active_energy", watch: "watch_battery", weight: "weight", phone: "phone_battery", steps: "steps" };
var SWAY = { body: [0.55, 0.55, 0], steps: [0.5, 0.3, 0.3], activity: [0.5, 0.4, 0.12], phone: [0.55, 0.5, 0.1], watch: [0.5, 0.45, 0.06], heart: [0.5, 0.7, 0], sleep: [0.35, 0.5, 0.08], teeth: [0.4, 0.42, 0], oxygen: [0.4, 0.45, 0], weight: [0.4, 0.35, 0], home: [0.45, 0.5, 0.22] };
var REST = { steps: -0.4, home: 0.5 };
var RED2 = "#ff6a5c";
var BRUSH_GOAL = 120;
var esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
var daysAgo = (n) => {
  const d = /* @__PURE__ */ new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
};
var day = (t) => new Date(t).toDateString();
var share = (a, b) => b ? Math.min(1, (a || 0) / b) : 0;
var mmss = (m) => `${Math.floor(m / 60)}:${String(Math.round(m % 60)).padStart(2, "0")}`;
var rgbOf = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, n >> 8 & 255, n & 255];
};
var ParticleBodyCard = class extends HTMLElement {
  static getStubConfig(hass) {
    return guessConfig(hass);
  }
  static getConfigForm() {
    const T = pick("auto", document.documentElement.lang), device = (integration) => ({ device: { filter: { integration } } });
    return {
      schema: [
        { name: "phone", selector: device("mobile_app") },
        { name: "person", selector: { entity: { filter: { domain: "person" } } } },
        { name: "figure", default: "man", selector: { select: { mode: "dropdown", options: ["man", "woman"].map((value) => ({ value, label: T.editor[value] })) } } },
        { name: "watch", selector: device("mobile_app") },
        { name: "toothbrush", selector: device("oralb") },
        { name: "hide", selector: { select: { multiple: true, options: Object.keys(VIEWS).map((value) => ({ value, label: T.names[value] })) } } },
        { name: "show_map", selector: { boolean: {} } },
        { name: "brush_guide", default: true, selector: { boolean: {} } },
        { name: "look", type: "expandable", flatten: true, title: T.editor.look, schema: [{ name: "language", selector: { select: { mode: "dropdown", options: [{ value: "auto", label: "Auto" }, { value: "en", label: "English" }, { value: "nb", label: "Norsk" }] } } }, { name: "height", selector: { number: { min: 480, max: 1200, step: 10, mode: "box" } } }, { name: "particles", selector: { number: { min: 800, max: 4e3, step: 100, mode: "slider" } } }, { name: "flat", selector: { boolean: {} } }] },
        { name: "sensors", type: "expandable", flatten: true, title: T.editor.sensors, schema: FIELDS.map((name) => ({ name, selector: { entity: { filter: { domain: "sensor" } } } })) }
      ],
      computeLabel: (s) => T.editor[s.name] || T.fields[s.name],
      computeHelper: (s) => T.editor.help[s.name]
    };
  }
  getCardSize() {
    return Math.ceil((this.config?.height || 600) / 50);
  }
  getGridOptions() {
    return { columns: 12, rows: 11, min_rows: 9, min_columns: 6 };
  }
  setConfig(config) {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    if (config.hide && !Array.isArray(config.hide)) throw new Error('"hide" must be a list');
    this.config = config;
    this.count = Math.min(4e3, Math.max(800, Math.round(+config.particles || 2600)));
    this.signature = "";
    this.ids = null;
    this.views = [];
    this.layout = "";
    this.loaded = 0;
    this.selected = "body";
    this.shapes = {};
    this.keys = {};
    this.points = null;
    this.extra = null;
    this.history = { steps: {}, heart: [], nights: {}, weight: [], brushings: [] };
    this.pressure = [];
    this.brushing = this.waiting = null;
    this.stopped = 0;
    this.lean = 0;
    this.tint = [125, 232, 205];
    this.beat = 0;
    this.still = this.solid = this.age = 0;
    this.spin = 0;
    this.zoom = this.middle = void 0;
    loadFonts();
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.draw();
    if (this.isConnected) {
      this.observe();
      this.measure();
    }
    if (this._hass) this.hass = this._hass;
  }
  /* ---- reading Home Assistant ---- */
  state(field) {
    return this._hass?.states[field.includes(".") ? field : this.ids[field]];
  }
  text(field) {
    const v = this.ids[field] && this.state(field)?.state;
    return v && !["unknown", "unavailable"].includes(v) ? v : null;
  }
  num(field) {
    const v = parseFloat(this.text(field));
    return Number.isFinite(v) ? v : null;
  }
  unit(field) {
    return this.state(field)?.attributes.unit_of_measurement || "";
  }
  minutes(field) {
    return this.toMinutes(field, this.num(field));
  }
  toMinutes(field, v) {
    return v == null ? null : v * ({ h: 60, s: 1 / 60, ms: 1 / 6e4, d: 1440 }[this.unit(field)] || 1);
  }
  changed(field) {
    const t = this.state(field)?.last_changed;
    return t ? Date.parse(t) : null;
  }
  /* ---- writing numbers and times the way the person has chosen ---- */
  get norsk() {
    return this.T === pick("nb");
  }
  get locale() {
    return this.norsk ? "nb-NO" : this._hass?.locale?.language || "en";
  }
  // numbers follow the person
  get words() {
    const l = this._hass?.locale?.language || "";
    return this.norsk ? "nb-NO" : /^en/.test(l) ? l : "en-GB";
  }
  // days and months follow the text
  fmt(v, unit2 = "", digits = 0) {
    return v == null ? null : v.toLocaleString(this.locale, { maximumFractionDigits: digits }) + (unit2 ? (unit2 === "%" && /^en/.test(this.locale) ? "" : " ") + unit2 : "");
  }
  get hour12() {
    const f = this._hass?.locale?.time_format;
    return f === "12" || f !== "24" && !!new Intl.DateTimeFormat(f === "system" ? void 0 : this._hass?.locale?.language || this.locale, { hour: "numeric" }).resolvedOptions().hour12;
  }
  clock(t) {
    return new Date(t).toLocaleTimeString(this.words, { hour: this.hour12 ? "numeric" : "2-digit", minute: "2-digit", hour12: this.hour12 });
  }
  digits() {
    const d = /* @__PURE__ */ new Date(), h = this.hour12 ? d.getHours() % 12 || 12 : d.getHours();
    return String(h).padStart(2, "0") + String(d.getMinutes()).padStart(2, "0");
  }
  when(t) {
    const n = Math.round((daysAgo(0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5);
    return n <= 0 ? this.clock(t) : n === 1 ? this.T.yesterday(this.clock(t)) : n < 7 ? `${this.weekday(t)} ${this.clock(t)}` : this.date(t);
  }
  weekday(t, style = "long") {
    return new Date(t).toLocaleDateString(this.words, { weekday: style }).replace(".", "");
  }
  date(t) {
    return new Date(t).toLocaleDateString(this.words, { day: "numeric", month: "long" });
  }
  span(m) {
    return m == null || !m ? null : m >= 60 ? `${Math.floor(m / 60)} ${this.norsk ? "t" : "h"} ${Math.round(m % 60)} min` : `${Math.round(m)} min`;
  }
  set hass(hass) {
    this._hass = hass;
    if (!this.config) return;
    if (this.extra) this.extra.hass = hass;
    if (hass.entities !== this.registry || !this.ids || this.config.toothbrush && !this.ids.brush_time && Date.now() - this.searched > 1e4) {
      this.searched = Date.now();
      this.registry = hass.entities;
      this.ids = findEntities(hass, this.config);
      this.signature = "";
    }
    const T = pick(this.config.language, hass.locale?.language || hass.language);
    if (T !== this.T) {
      this.T = T;
      this.signature = "";
    }
    const signature = [...Object.values(this.ids), this.config.person].map((e) => hass.states[e]?.last_updated).join() + (/* @__PURE__ */ new Date()).getDate();
    if (signature === this.signature) return;
    const first = !this.signature;
    this.signature = signature;
    if (this.ids.brush_time) this.followBrush(first);
    this.update();
    if (this.jump) {
      this.jump = false;
      this.open("teeth");
    }
    if (first || Date.now() - (this.loaded || 0) > 6e4) this.load();
  }
  get hass() {
    return this._hass;
  }
  /* The toothbrush counts seconds and tells if you press too hard. It does not know where in the mouth it is,
     so the card leads and you follow: the lit tooth is the one to brush now. */
  followBrush(first) {
    const state = this.text("brush_state"), on = state === "running", was = this.brushing, n = on ? Math.min(600, this.num("brush_time") || 0) : 0, p = this.text("brush_pressure") === "high" ? 2 : 1;
    if (on) {
      if (n < this.pressure.length - 2) this.pressure = [];
      for (let i = this.pressure.length; i < n; i++) this.pressure[i] = p;
      if (p === 2 && n) this.pressure[n - 1] = 2;
    }
    this.brushing = on;
    this.waiting = state === "selection_menu" && Date.now() - this.stopped > 18e4;
    if (was && !on) {
      this.stopped = Date.now();
      this.waiting = false;
      const s = [...this.pressure];
      if (s.length > 2) {
        const last = this.history.brushings.at(-1);
        if (last && last.live) this.history.brushings.pop();
        this.history.brushings.push({ t: Date.now(), length: s.length, seconds: s, good: this.goodShare(s), live: true });
      }
      setTimeout(() => this.load(), 4e3);
    }
    if (on && !was && !first && this.selected === "body" && this.config.brush_guide !== false && !(this.config.hide || []).includes("teeth")) this.jump = true;
  }
  goodShare(seconds) {
    return seconds.length ? Math.round(100 * seconds.filter((x) => x === 1).length / seconds.length) : null;
  }
  async load() {
    if (this.loading || !this._hass || !this.isConnected) return;
    this.loading = true;
    this.loaded = Date.now();
    const I = this.ids, from = daysAgo(6), ask = (m) => this._hass.callWS(m).catch(() => ({})), ms = (x) => typeof x === "number" ? x : Date.parse(x), ids = [I.heart_rate, I.sleep, I.brush_time, I.brush_pressure].filter(Boolean);
    try {
      const [steps, weight, raw] = await Promise.all([
        I.steps ? ask({ type: "recorder/statistics_during_period", start_time: from.toISOString(), statistic_ids: [I.steps], period: "day", types: ["change", "max"] }) : {},
        I.weight ? ask({ type: "recorder/statistics_during_period", start_time: daysAgo(60).toISOString(), statistic_ids: [I.weight], period: "day", types: ["mean"] }) : {},
        ids.length ? ask({ type: "history/history_during_period", start_time: from.toISOString(), entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false }) : {}
      ]);
      const rows = (id) => (raw[id] || []).map((r) => [(r.lc ?? r.lu) * 1e3, r.s]), numbers = (id) => rows(id).map((r) => [r[0], parseFloat(r[1])]).filter((r) => Number.isFinite(r[1]) && r[0] > +from + 1500), H = { steps: {}, nights: {}, heart: [], weight: [], brushings: [] };
      for (const r of steps[I.steps] || []) H.steps[day(ms(r.start))] = r.change ?? r.max ?? 0;
      for (const r of weight[I.weight] || []) if (r.mean) H.weight.push([ms(r.start), r.mean]);
      for (const [t, v] of numbers(I.sleep)) H.nights[day(t)] = this.toMinutes("sleep", v);
      H.heart = numbers(I.heart_rate).filter((r) => r[0] >= +daysAgo(0));
      if (I.brush_time) H.brushings = this.sessions(rows(I.brush_time), rows(I.brush_pressure), +from);
      this.history = H;
      if (this.brushing) {
        const s = H.brushings.at(-1);
        if (s && Date.now() - s.t < 3e4) s.seconds.forEach((v, i) => {
          if (i < this.pressure.length) this.pressure[i] = v;
        });
      }
      this.update();
    } finally {
      this.loading = false;
    }
  }
  /* The toothbrush only reports seconds and pressure. A session is an unbroken count upwards. */
  sessions(time, pressure, from) {
    const all = [];
    let now = null;
    for (const [t, s] of time) {
      const n = parseInt(s);
      if (!(n > 0) || t < from + 1500) {
        if (n === 0) now = null;
        continue;
      }
      const last = now?.at(-1);
      if (!last || n < last[1] || t - last[0] > 3e5) all.push(now = []);
      now.push([t, n]);
    }
    const hard = (a, b) => {
      let m = 0;
      pressure.forEach(([t, s], i) => {
        if (s === "high") m += Math.max(0, Math.min(b, pressure[i + 1]?.[0] ?? b) - Math.max(a, t));
      });
      return m;
    };
    return all.filter((s) => s.length > 2).map((s) => {
      const seconds = [];
      for (const [t, n] of s) {
        const v = hard(t - 1e3, t) > 500 ? 2 : 1;
        for (let i = seconds.length; i < n; i++) seconds[i] = v;
      }
      return { t: s.at(-1)[0], length: s.at(-1)[1], seconds, good: this.goodShare(seconds) };
    });
  }
  /* ---- what every view says ---- */
  read() {
    const T = this.T, I = this.ids, n = (f) => this.num(f), F = (v, u, d) => this.fmt(v, u, d), H = this.history, metric = this._hass.config?.unit_system?.length !== "mi", person = this.config.person && this._hass.states[this.config.person];
    const week = [...Array(7)].map((_, i) => i === 6 ? n("steps") || 0 : H.steps[day(daysAgo(6 - i))] || 0), past = week.slice(0, 6).filter(Boolean), average = past.length ? past.reduce((a, b) => a + b, 0) / past.length : 0, best = week.indexOf(Math.max(...week));
    const move = n("active_energy"), goal = n("move_goal"), exercise = n("exercise") ?? (I.exercise_goal ? 0 : null), stand = n("stand"), of = (a, b) => a == null ? null : b ? `${F(a)} / ${F(b)}` : F(a), energy = this.unit("active_energy") || "kcal";
    const grams = this.unit("weight") === "g", kilos = (v) => v == null ? null : grams ? v / 1e3 : v, weightUnit = grams ? "kg" : this.unit("weight") || "kg", weight = kilos(n("weight")), since = (days) => {
      const old = H.weight.filter((r) => r[0] <= Date.now() - days * 864e5).pop(), d = old && weight != null ? weight - kilos(old[1]) : null;
      return d == null ? null : (d > 0 ? "+" : "") + F(d, weightUnit, 1);
    };
    let distance = n("distance"), dUnit = this.unit("distance") || "km";
    if (distance != null && dUnit === "m") {
      distance /= metric ? 1e3 : 1609.34;
      dUnit = metric ? "km" : "mi";
    }
    const sleep = this.minutes("sleep") || null, phone = n("phone_battery"), watch = n("watch_battery"), power = (f) => {
      const s = (this.text(f) || "").toLowerCase().replace(/_/g, " ");
      return !s ? null : s === "full" ? T.full : s === "charging" ? T.charging : /not charging|discharging/.test(s) ? T.notCharging : null;
    };
    const place2 = !person ? null : person.state === "home" ? T.home : person.state === "not_home" ? T.away : person.state, net = this.text("network"), network = net && (T.networks[net] || net), address = (this.text("address") || "").split("\n").filter(Boolean).slice(0, 2).join(", ");
    const on = this.brushing, ready = !on && this.waiting, guide = on || ready, session = H.brushings.at(-1), brushed = on ? this.pressure.length : ready ? 0 : session?.length ?? 0, seconds = on ? this.pressure : ready ? [] : session?.seconds || [], hard = on && this.text("brush_pressure") === "high", good = I.brush_pressure ? this.goodShare(seconds) : null, left = BRUSH_GOAL - brushed, tooHard = good != null && good < 70, quarter = Math.min(3, Math.floor(brushed / 30)), turn = 30 - brushed % 30;
    const at = (f) => this.changed(f) ? this.when(this.changed(f)) : "";
    const out = {
      bpm: n("heart_rate"),
      hard,
      place: person ? T.since(place2, this.when(Date.parse(person.last_changed))) : "",
      shape: { woman: this.config.figure === "woman", week, rings: [share(move, goal || 500), share(exercise, n("exercise_goal") || 30), share(stand, n("stand_goal") || 12)], sleep, phone: phone ?? 0, watch: watch ?? 0, clock: this.digits(), weight: (weight || 0) / (/lb|st/.test(weightUnit) ? 290 : 130), home: person?.state === "home", brushed, pressure: seconds, guide: guide && left > 0 },
      sleep: { big: sleep ? mmss(sleep) : null, title: T.sleepTitle, unit: sleep ? T.hours : T.noSleep, note: sleep ? sleep >= 420 ? T.sleepGood : T.sleepShort : T.sleepNone, rows: [[T.deep, this.span(this.minutes("sleep_deep"))], [T.rem, this.span(this.minutes("sleep_rem"))], [T.light, this.span(this.minutes("sleep_light"))]] },
      teeth: {
        big: brushed || guide ? mmss(brushed) : null,
        unit: T.of2,
        title: ready ? T.ready : on ? left > 0 ? T.zones[quarter] : T.brushing : session ? T.teethTitle(this.when(session.t)) : T.teethPlain,
        note: ready ? T.readyNote : on ? hard ? T.lighter : left <= 0 ? T.extra : turn <= 4 ? quarter < 3 ? T.soon(T.zones[quarter + 1]) : T.soonDone : T.ways[quarter] : !brushed ? T.teethNone : [left > 5 ? T.teethShort(left) : tooHard ? "" : T.teethDone, tooHard ? T.teethHard : ""].filter(Boolean).join(" "),
        rows: on && left > 0 ? [[T.upNext, quarter < 3 ? T.zones[quarter + 1] : T.finish], [T.switchIn, `${turn} s`], [T.pressure, F(good, "%")]] : [[T.program, T.modes[this.text("brush_mode")]], [T.pressure, F(good, "%")], [T.battery, F(n("brush_battery"), "%")]]
      },
      heart: { big: F(n("heart_rate")), title: T.heartTitle, unit: T.bpm, note: n("heart_rate") == null ? T.noReading : T.heartNote(at("heart_rate")), rows: [[T.resting, F(n("resting_heart_rate"))], [T.variability, F(n("heart_rate_variability"), "ms")], [T.fitness, F(n("vo2_max"), "", 1)]] },
      oxygen: { big: F(n("oxygen"), "%"), title: T.oxygenTitle, unit: "", note: n("oxygen") == null ? T.noReading : T.measured(at("oxygen")), rows: [[T.resting, F(n("resting_heart_rate"))], [T.fitness, F(n("vo2_max"), "", 1)], [T.breathing, F(n("respiratory_rate"), T.perMin)]] },
      activity: { big: F(move), title: T.activityTitle, unit: goal ? T.of(F(goal), energy) : energy, note: goal && move != null ? move >= goal ? T.goalReached : T.goalLeft(F(goal - move), energy) : "", rows: [[T.move, of(move, goal)], [T.exercise, of(exercise, n("exercise_goal"))], [T.stand, of(stand, n("stand_goal"))]] },
      weight: { big: F(weight, "", 1), title: T.weightTitle, unit: weightUnit, note: weight == null ? T.noReading : T.weightNote(at("weight")), rows: [[T.lastWeek, since(7)], [T.last30, since(30)]] },
      watch: { big: F(watch, "%"), title: T.watchTitle, unit: T.left, note: "", rows: [[T.power, power("watch_battery_state")], [T.heartTitle, F(n("heart_rate"))]] },
      phone: { big: F(phone, "%"), title: T.phoneTitle, unit: T.left, note: "", rows: [[T.power, power("phone_battery_state")], [T.network, network]] },
      steps: { big: F(n("steps")), title: T.stepsTitle, unit: "", note: average ? T.stepsNote(F(average)) : T.stepsNoteEmpty, rows: [[T.distance, F(distance, dUnit, 1)], [T.floors, F(n("floors"))], [T.best(best === 6 ? T.today : this.weekday(daysAgo(6 - best))), week[best] ? F(week[best]) : null]] },
      home: { big: person ? this.clock(person.last_changed) : null, title: person ? T.since(place2, "").trim() : "", unit: "", note: address, rows: [[T.place, place2], [T.network, network]] }
    };
    this.views = Object.keys(VIEWS).filter((v) => !(this.config.hide || []).includes(v) && (v === "home" ? !!person : !!I[NEEDS[v]]));
    return out;
  }
  /* ---- the page ---- */
  draw() {
    const r = this.shadowRoot, arrow = (d) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`, c = this.config;
    r.innerHTML = `<style>${CSS}${c.height ? `:host{height:${+c.height}px;min-height:0}` : ""}${c.flat ? ":host{border-radius:0}" : ""}</style><div class="root"><canvas aria-hidden="true"></canvas><div class="body"><button class="place"></button><svg aria-hidden="true"></svg><div class="tags"></div></div><p class="empty off"></p><div class="detail off"><div class="scroll"><div class="air"></div><div class="text"><h2></h2><div class="big"><b></b><span></span></div><p class="note"></p><div class="rows"></div><div class="more"></div></div></div><nav><button class="hint"></button><button class="prev">${arrow("M12.5 4L6.5 10l6 6")}</button><button class="all"></button><button class="next">${arrow("M7.5 4l6 6-6 6")}</button></nav></div></div>`;
    const q = this.q = (s) => r.querySelector(s);
    this.canvas = q("canvas");
    this.ctx = this.canvas.getContext("2d");
    this.shown = "";
    q(".place").onclick = () => this.open("home");
    q(".prev").onclick = () => this.step(-1);
    q(".next").onclick = () => this.step(1);
    q(".all").onclick = () => this.open("body");
    const scroll = q(".scroll"), hint = q(".hint");
    hint.onclick = () => scroll.scrollTo({ top: q(".more").offsetTop - 40, behavior: "smooth" });
    scroll.addEventListener("scroll", () => hint.classList.toggle("off", scroll.scrollTop > 24), { passive: true });
    const root = q(".root");
    let from = null;
    root.addEventListener("pointerdown", (e) => {
      from = e.clientX;
      this.point(e);
    });
    root.addEventListener("pointermove", (e) => {
      this.point(e);
      if (from != null && this.selected !== "body") {
        this.held = true;
        this.spin = Math.max(-2.6, Math.min(2.6, this.spin + (e.clientX - from) / 120));
        from = e.clientX;
      }
    });
    for (const x of ["pointerup", "pointerleave", "pointercancel"]) root.addEventListener(x, () => {
      from = this.finger = null;
      this.held = false;
      this.still = 0;
    });
  }
  point(e) {
    this.still = 0;
    if (this.selected !== "body") return;
    const b = this.q(".root").getBoundingClientRect();
    this.finger = [e.clientX - b.left, e.clientY - b.top];
  }
  connectedCallback() {
    this.calm = matchMedia("(prefers-reduced-motion: reduce)");
    if (!this.config) return;
    this.observe();
    this.measure();
    if (this._hass && Date.now() - (this.loaded || 0) > 6e4) this.load();
  }
  disconnectedCallback() {
    cancelAnimationFrame(this.raf);
    this.resize?.disconnect();
    this.seen?.disconnect();
  }
  observe() {
    this.disconnectedCallback();
    this.calm ||= matchMedia("(prefers-reduced-motion: reduce)");
    this.last = this.rest = 0;
    const root = this.q(".root");
    this.resize = new ResizeObserver(() => this.measure());
    this.resize.observe(root);
    const loop = (t) => {
      this.raf = requestAnimationFrame(loop);
      this.frame(t);
    };
    this.seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(this.raf);
      if (e.isIntersecting) this.raf = requestAnimationFrame(loop);
    });
    this.seen.observe(root);
  }
  measure() {
    const root = this.q(".root"), w = root.clientWidth, h = root.clientHeight;
    if (!w || !h) return;
    const s = this.scale = Math.min(w / 390, h / 560), V = this.tall = h / s, d = this.dpr = Math.min(2, devicePixelRatio || 1);
    this.wide = w;
    this.canvas.width = Math.round(w * d);
    this.canvas.height = Math.round(h * d);
    const top = 52, H = this.bodyH = Math.min(660, V - top - 34);
    this.bodyY = top + (V - top - 34 - H) / 2;
    this.zoom ??= H / BODY;
    const box = this.q(".body");
    box.style.transform = `scale(${s}) translateX(-195px)`;
    box.style.height = V + "px";
    this.q(".air").style.height = Math.round(h * 0.445) + "px";
    this.still = 0;
    this.tags();
  }
  tags() {
    if (!this.now || !this.bodyH) return;
    const H = this.bodyH, Y = this.bodyY, T = this.T, box = this.q(".tags"), layout = [this.views, H, Y, this.norsk, this.config.figure].join("|");
    if (layout !== this.layout) {
      this.layout = layout;
      let lines = "";
      box.innerHTML = this.views.filter((v) => VIEWS[v][1]).map((v) => {
        const [color, side, at, px, py] = VIEWS[v], L = side === "l", y = Math.max(34, Y + at * H), edge = T.names[v].length * 7.3 + 8, x = L ? 20 + edge : 370 - edge, ax = 195 + px * H, ay = Y + py * H;
        lines += `<path d="M${x} ${y + 9}h${L ? 10 : -10}L${ax} ${ay}" stroke="${color}" opacity=".6"/><circle cx="${ax}" cy="${ay}" r="3.5" fill="${color}"/>`;
        return `<button class="tag ${side}" data-v="${v}" style="top:${y}px;${L ? "left" : "right"}:20px"><span>${T.names[v]}</span><b style="color:${color}"></b></button>`;
      }).join("");
      const svg = this.q(".body svg");
      svg.setAttribute("width", 390);
      svg.setAttribute("height", this.tall);
      svg.innerHTML = lines;
      box.querySelectorAll(".tag").forEach((b) => {
        b.onclick = () => this.open(b.dataset.v);
      });
    }
    box.querySelectorAll(".tag").forEach((b) => {
      b.lastChild.textContent = this.now[b.dataset.v].big ?? "–";
    });
  }
  step(d) {
    const i = this.views.indexOf(this.selected);
    this.open(this.views[(i + d + this.views.length) % this.views.length]);
  }
  open(view) {
    if (view === this.selected || view !== "body" && !this.views.includes(view)) return;
    this.selected = view;
    this.finger = null;
    this.still = this.solid = this.age = 0;
    this.spin = 0;
    this.extra = null;
    this.shown = "";
    if (this.speed && !this.calm.matches) for (let i = 0; i < this.count; i++) {
      const a = i * 2.39996, k = 5 + i % 23 * 0.55;
      this.speed[i * 3] += Math.cos(a) * k;
      this.speed[i * 3 + 1] += Math.sin(a) * k * 0.8;
      this.speed[i * 3 + 2] += Math.sin(a * 1.7) * k * 1.4;
    }
    const q = this.q, body = view === "body";
    navigator.vibrate?.(8);
    q(".body").classList.toggle("off", !body);
    q(".detail").classList.toggle("off", body);
    if (!body) {
      q(".more").innerHTML = "";
      q(".scroll").scrollTop = 0;
      q(".hint").textContent = "";
      q(".hint").classList.remove("off");
    }
    this.update();
  }
  update() {
    if (!this._hass || !this.ids) return;
    const D = this.now = this.read(), q = this.q, T = this.T, S = D.shape, v = this.selected;
    const keys = { teeth: S.brushed + S.pressure.join("") + S.guide, steps: S.week.join(), activity: S.rings.map((x2) => x2.toFixed(2)).join(), sleep: "" + S.sleep, phone: "" + S.phone, watch: S.clock + S.watch, weight: "" + S.weight, home: "" + S.home };
    for (const k of ["body", ...Object.keys(VIEWS)]) {
      const key = keys[k] || "1";
      if (this.keys[k] !== key) {
        this.keys[k] = key;
        this.shapes[k] = null;
      }
    }
    if (!this.points) {
      this.points = Float32Array.from(this.shape("body"));
      this.speed = new Float32Array(this.count * 3);
      if (!this.calm?.matches) for (let i = 0; i < this.count; i++) {
        this.points[i * 4] *= 2.6;
        this.points[i * 4 + 1] = this.points[i * 4 + 1] * 0.3 + 330;
        this.points[i * 4 + 2] *= 3;
      }
    }
    this.still = 0;
    q(".place").textContent = this.views.includes("home") ? D.place : "";
    q(".empty").textContent = T.empty;
    q(".empty").classList.toggle("off", this.views.length > 0);
    this.tags();
    q(".all").textContent = T.wholeBody;
    q(".prev").setAttribute("aria-label", T.previous);
    q(".next").setAttribute("aria-label", T.next);
    if (v !== "body" && !this.views.includes(v)) return this.open("body");
    if (v === "body") return;
    const x = D[v], big = x.big ?? "–";
    q(".detail").style.setProperty("--c", v === "teeth" && D.hard ? RED2 : VIEWS[v][0]);
    q("h2").textContent = x.title;
    q(".big b").textContent = big;
    q(".big b").style.fontSize = big.length > 7 ? "72px" : big.length > 5 ? "96px" : "";
    q(".big span").textContent = x.unit;
    q(".note").textContent = x.note;
    q(".rows").innerHTML = x.rows.filter((r) => r[1] != null && r[1] !== "").map(([a, b]) => `<div><span>${esc(a)}</span><strong>${esc(b)}</strong></div>`).join("");
    this.more(v);
  }
  /* ---- the graphs below ---- */
  put(html, hint) {
    if (this.shown === html) return;
    this.shown = html;
    this.q(".more").innerHTML = html;
    this.q(".hint").textContent = html ? hint : "";
  }
  weekBars(values, label) {
    const max = Math.max(1, ...values);
    return `<div class="week">${values.map((x, i) => `<div class="${i === 6 ? "now" : ""}">${x ? esc(label(x)) : ""}<i style="height:${Math.max(4, 100 * x / max)}px"></i>${this.weekday(daysAgo(6 - i), "short").slice(0, 3)}</div>`).join("")}</div>`;
  }
  line(P, x0, x1, gap) {
    const v = P.map((p) => p[1]), lo = Math.min(...v), hi = Math.max(...v), m = Math.max(0.6, (hi - lo) * 0.15), X = (t) => 340 * (t - x0) / (x1 - x0), Y = (y) => 126 - 122 * (y - lo + m) / (hi - lo + 2 * m);
    let d = "", f = 0;
    for (const [t, y] of P) {
      d += `${f && t - f < gap ? "L" : "M"}${X(t).toFixed(1)} ${Y(y).toFixed(1)}`;
      f = t;
    }
    const e = P[P.length - 1];
    return `<svg class="line" viewBox="0 0 340 130" preserveAspectRatio="none" aria-hidden="true">${[0, 85, 170, 255, 340].map((x) => `<path d="M${x} 0V130" stroke="#1d2c2a" vector-effect="non-scaling-stroke"/>`).join("")}<path d="${d}" fill="none" stroke="var(--c)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="M${X(e[0])} ${Y(e[1])}h.01" stroke="var(--c)" stroke-width="11" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
  }
  async more(v) {
    const H = this.history, T = this.T, F = (x, d) => this.fmt(x, "", d);
    if (v === "home") {
      if (this.extra || this.fetching || !(this.config.show_map || this.config.map_card)) return;
      this.fetching = true;
      try {
        const h = await window.loadCardHelpers(), card = h.createCardElement(this.config.map_card || { type: "map", entities: [this.config.person], default_zoom: 15, theme_mode: "dark", aspect_ratio: "1:1" });
        if (this.selected !== v) return;
        card.hass = this._hass;
        const box = this.q(".more");
        box.innerHTML = `<h3>${T.onMap}</h3>`;
        box.append(card);
        this.extra = card;
        this.q(".hint").textContent = T.seeMap;
      } catch (e) {
        console.warn("particle-body-card", e);
      } finally {
        this.fetching = false;
      }
      return;
    }
    if (v === "heart" && H.heart.length > 1) {
      const x = H.heart.map((r) => r[1]), hour = (h) => this.hour12 ? new Date(2020, 0, 1, h).toLocaleTimeString(this.words, { hour: "numeric", hour12: true }) : String(h).padStart(2, "0");
      return this.put(`<h3>${T.heartToday}</h3>${this.line(H.heart, +daysAgo(0), +daysAgo(0) + 864e5, 54e5)}<div class="axis">${[0, 6, 12, 18, 24].map((h) => `<span>${hour(h)}</span>`).join("")}</div><div class="axis"><span>${T.lowest(F(Math.min(...x)))}</span><span>${T.highest(F(Math.max(...x)))}</span></div>`, T.seeHeart);
    }
    if (v === "steps") return this.put(`<h3>${T.week}</h3>${this.weekBars(this.now.shape.week, (x) => F(x))}`, T.seeWeek);
    if (v === "weight" && H.weight.length > 2) {
      const g = this.unit("weight") === "g" ? 1e3 : 1, a = H.weight[0], b = H.weight[H.weight.length - 1], u = g > 1 ? "kg" : this.unit("weight");
      return this.put(`<h3>${T.sinceDate(this.date(a[0]))}</h3>${this.line(H.weight.map((r) => [r[0], r[1] / g]), a[0], b[0], 9e12)}<div class="axis"><span>${this.fmt(a[1] / g, u, 1)}</span><span>${this.fmt(b[1] / g, u, 1)}</span></div>`, T.seeWeight);
    }
    if (v === "sleep") {
      const parts = [["sleep_deep", "#5b78e6"], ["sleep_rem", "#a683ea"], ["sleep_light", "#57b8d0"], ["sleep_awake", "#f4bd5c"]].map(([f, c]) => [this.minutes(f) || 0, c]).filter((p) => p[0]), nights = [...Array(7)].map((_, i) => H.nights[day(daysAgo(6 - i))] || 0);
      return this.put((parts.length ? `<h3>${T.stages}</h3><div class="stages">${parts.map((p) => `<i style="flex:${p[0]};background:${p[1]}"></i>`).join("")}</div>` : "") + (nights.some(Boolean) ? `<h3>${T.nights}</h3>${this.weekBars(nights, mmss)}` : ""), T.seeNights);
    }
    if (v === "teeth" && H.brushings.length) {
      const arc = (d, evening) => {
        const b = H.brushings.filter((s) => {
          const t = new Date(s.t);
          return day(t) === day(d) && t.getHours() >= 14 === evening;
        }).sort((a, b2) => b2.length - a.length)[0], path = evening ? "M34 23A12 12 0 0 1 10 23" : "M10 19A12 12 0 0 1 34 19";
        return `<path d="${path}" stroke="#1d2f2f"/>${b ? `<path d="${path}" stroke="${b.good < 70 ? RED2 : "var(--c)"}" stroke-dasharray="${(Math.min(1, b.length / 115) * 37.7).toFixed(1)} 99"/>` : ""}`;
      };
      return this.put(`<h3>${T.week}</h3><div class="arcs">${[...Array(7)].map((_, i) => {
        const d = daysAgo(6 - i);
        return `<div class="${i === 6 ? "now" : ""}"><svg viewBox="0 0 44 42" aria-hidden="true">${arc(d, false)}${arc(d, true)}</svg>${this.weekday(d, "short").slice(0, 3)}</div>`;
      }).join("")}</div><p class="foot">${T.arcs}</p>`, T.seeTeeth);
    }
    this.put("", "");
  }
  /* ---- the particles ---- */
  shape(v) {
    return this.shapes[v] ||= buildShape(v, this.now.shape, this.count);
  }
  frame(t) {
    if (!this.points || !this.wide || !this.now || document.hidden) return;
    if (this.selected === "watch" && this.now.shape.clock !== this.digits()) this.update();
    if (this.still > 150 && !this.finger && !this.held && t - this.last < 30) return;
    const dt = Math.min(60, t - (this.last || t)), body = this.selected === "body", zoom = body ? this.bodyH / BODY : Math.min(1.1, this.tall / 740), middle = body ? this.bodyY + this.bodyH / 2 : this.tall * 0.245, goal = this.shape(this.selected), P = this.points, S = this.speed;
    this.last = t;
    this.middle ??= middle;
    if (this.calm.matches) {
      if (this.still > 1 && !this.held) return;
      P.set(goal);
      this.zoom = zoom;
      this.middle = middle;
      this.still++;
      return this.paint(0, goal);
    }
    this.beat = (this.beat + dt / 6e4 * (this.now.bpm || 65)) % 1;
    if (!this.held) this.spin *= 0.985;
    this.rest += dt;
    let k = Math.min(4, Math.round(this.rest / 16.7));
    this.rest -= k * 16.7;
    for (; k > 0; k--) {
      this.zoom += (zoom - this.zoom) * 0.07;
      this.middle += (middle - this.middle) * 0.07;
      for (let i = 0; i < this.count; i++) {
        const f = 9e-3 + i % 19 * 14e-4;
        for (let j = 0; j < 3; j++) {
          const a = i * 3 + j, b = i * 4 + j;
          S[a] = (S[a] + (goal[b] - P[b]) * f) * 0.87;
          P[b] += S[a];
        }
        P[i * 4 + 3] += (goal[i * 4 + 3] - P[i * 4 + 3]) * 0.05;
      }
      this.still++;
      this.age++;
    }
    this.paint(t, goal);
  }
  paint(t, goal) {
    const c = this.ctx, v = this.selected, body = v === "body", teeth = v === "teeth", to = rgbOf(body ? "#7de8cd" : VIEWS[v][0]);
    this.tint = this.tint.map((x, i) => x + (to[i] - x) * (t ? 0.07 : 1));
    const rgb = this.tint.map(Math.round), G = this.zoom, Y0 = this.middle, V = this.tall, W = this.wide / this.scale, X0 = W / 2;
    const guide = teeth && this.now.shape.guide, side = guide ? Math.sin((this.now.shape.brushed % 60 / 60 - 0.5) * Math.PI) * (this.now.shape.brushed < 60 ? 1 : -1) : 0;
    this.lean += (-side * 0.5 - this.lean) * (t ? 0.04 : 1);
    const [speed, width, tilt] = SWAY[v], turn = this.lean + Math.sin(t / 1500 * speed) * width * (guide ? 0.2 : 1) * (1 - Math.min(1, Math.abs(this.spin))) + (REST[v] || 0) + this.spin, ca = Math.cos(turn), sa = Math.sin(turn), cb = Math.cos(tilt), sb = Math.sin(tilt), beat = t ? Math.exp(-this.beat * 8) + 0.55 * Math.exp(-(((this.beat - 0.24) * 10) ** 2)) : 0.4, swell = v === "heart" ? 1 + 0.09 * beat : v === "oxygen" ? 1 + 0.045 * Math.sin(t / 4200 * Math.PI * 2) : 1;
    const q = this.dpr * this.scale;
    c.setTransform(q, 0, 0, q, 0, 0);
    c.globalCompositeOperation = "source-over";
    c.fillStyle = GROUND;
    c.fillRect(0, 0, W + 1, V + 1);
    const glow = c.createRadialGradient(X0, Y0, 10, X0, Y0, body ? 300 : 210);
    glow.addColorStop(0, `rgba(${rgb},${body ? 0.1 : 0.2 * swell})`);
    glow.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = glow;
    c.fillRect(0, 0, W, V);
    const solid = this.solid = teeth ? t ? Math.min(1, this.solid + (this.age > 45 ? 0.035 : 0)) : 1 : 0, project = (p) => {
      const x = p[0] * ca + p[2] * sa, z1 = p[2] * ca - p[0] * sa, y = p[1] * cb - z1 * sb, z = z1 * cb + p[1] * sb, f = G * 560 / (560 - z);
      return [X0 + x * f, Y0 + y * f, x, y, z];
    }, mouth = solid ? [...Array(28)].map(() => [[], [], [], []]) : null;
    if (!solid) c.globalCompositeOperation = "lighter";
    const layers = [[], [], [], []], blood = [], brush = [], red = [[], []], scan = body && t ? (t / 3400 % 1.5 - 0.75) * BODY : 9999, P = this.points, finger = this.finger && [this.finger[0] / this.scale, this.finger[1] / this.scale], live = teeth && t && this.brushing, now = this.now.shape.brushed;
    for (let i = 0; i < this.count; i++) {
      const flag = goal.flag[i], heart = body && flag === 1, s = heart ? 1 + 0.28 * beat : swell, cx = heart ? 10 : 0, cy = heart ? -132 : 0, x0 = cx + (P[i * 4] - cx) * s, y0 = cy + (P[i * 4 + 1] - cy) * s, z0 = P[i * 4 + 2] * (heart ? 1 : swell), x = x0 * ca + z0 * sa, z1 = z0 * ca - x0 * sa, y = y0 * cb - z1 * sb, z = z1 * cb + y0 * sb, f = G * 560 / (560 - Math.min(400, z));
      let X = X0 + x * f, Y = Y0 + y * f;
      if (finger) {
        const dx = X - finger[0], dy = Y - finger[1], d = dx * dx + dy * dy;
        if (d < 3e3) {
          const l2 = Math.sqrt(d) || 1, k = (54.8 - l2) * 0.55;
          X += dx / l2 * k;
          Y += dy / l2 * k;
        }
      }
      if (live && (flag === 1 || Math.abs(goal.second[i] - now) < 2.2)) {
        X += Math.sin(t * 0.05 + i) * 1.3;
        Y += Math.cos(t * 0.047 + i * 2) * 1.3;
      }
      let l = P[i * 4 + 3] * (0.45 + 0.75 * (z + 110) / 220);
      if (Math.abs(y0 - scan) < 7) l = 1.2;
      const r = (l > 1 ? 1.7 : l > 0.5 ? 1.3 : 1.05) * f;
      if (heart) blood.push(X, Y, r * 1.15);
      else if (teeth && flag === 1) brush.push(X, Y, r);
      else if (mouth) {
        const F = goal.face, n = i * 3;
        if (F[n + 2] * ca - F[n] * sa > 0) mouth[goal.tooth[i]][flag === 2 ? l > 0.6 ? 3 : 2 : l > 0.6 ? 1 : 0].push(X, Y, r * 0.8);
        else if (solid < 0.6) layers[0].push(X, Y, r);
      } else if (teeth && flag === 2) red[l > 0.6 ? 1 : 0].push(X, Y, r);
      else layers[l > 1 ? 3 : l > 0.6 ? 2 : l > 0.3 ? 1 : 0].push(X, Y, r);
    }
    const dots = (Q, style) => {
      c.fillStyle = style;
      c.beginPath();
      for (let i = 0; i < Q.length; i += 3) {
        c.moveTo(Q[i] + Q[i + 2], Q[i + 1]);
        c.arc(Q[i], Q[i + 1], Q[i + 2], 0, 6.3);
      }
      c.fill();
    };
    if (mouth) {
      const white = `rgb(${rgb.map((x) => Math.round(x + (255 - x) * 0.5))})`;
      drawTeeth(c, project, rgb, this.now.shape, solid, (k) => {
        const [a, b, d, e] = mouth[k];
        dots(a, `rgba(${rgb},.55)`);
        dots(b, white);
        dots(d, "rgba(255,106,92,.7)");
        dots(e, "#ffc2ba");
      }, goal.brush, t);
    }
    layers.forEach((Q, k) => dots(Q, k === 3 ? `rgb(${rgb.map((x) => Math.round(x + (255 - x) * 0.55))})` : `rgba(${rgb},${[0.3, 0.58, 0.88][k]})`));
    if (teeth) {
      dots(red[0], "rgba(255,106,92,.55)");
      dots(red[1], "#ff7a6c");
      dots(brush, "rgba(239,250,246,.75)");
    }
    if (blood.length) {
      const X = X0 + (10 * ca + 30 * sa) * G, Y = Y0 - 132 * G, h = c.createRadialGradient(X, Y, 0, X, Y, 34 + 22 * beat);
      h.addColorStop(0, `rgba(255,80,95,${0.35 + 0.5 * beat})`);
      h.addColorStop(1, "rgba(255,80,95,0)");
      c.fillStyle = h;
      c.fillRect(X - 70, Y - 70, 140, 140);
      dots(blood, "#ff6b78");
    }
  }
};
if (!customElements.get("particle-body-card")) {
  customElements.define("particle-body-card", ParticleBodyCard);
  (window.customCards ||= []).push({ type: "particle-body-card", name: "Particle Body Card", description: "Your body, sleep, steps and brushing as living particles", preview: true, documentationURL: "https://github.com/chrisdrag87/particle-body-card", getEntitySuggestion: (hass, id) => {
    const phone = isHealthSensor(hass, id);
    return phone ? { config: { type: "custom:particle-body-card", ...guessConfig(hass), phone } } : null;
  } });
  console.info(`%c particle-body-card %c ${"0.2.0"} `, "background:#7de8cd;color:#030808", "background:#14211f;color:#effaf6");
}

// Vector line drawings for the Ek-2 (Araç Teslim Tutanağı) damage diagram:
// left / right / front / rear views of the vehicle being handed over, drawn
// in code (no raster images) so they print sharp and staff can circle damage
// by hand. One drawing family per real body shape in the fleet, picked from
// the car's model name first (Vehicle.bodyType is not always accurate — a
// Transit çift kabin can be saved as BINEK) and the body type as a fallback.
//
// All geometry is in centimetres of a typical vehicle of that family, y up,
// x from the front bumper (side views face left; the right side is the
// mirror). Points are [x, y, cornerRadius].

const STROKE = "#111";

// ---------------------------------------------------------------- family pick

const norm = (s) =>
  (s || "")
    .toLocaleUpperCase("tr-TR")
    .replace(/İ/g, "I")
    .replace(/Ş/g, "S")
    .replace(/Ç/g, "C")
    .replace(/Ğ/g, "G")
    .replace(/Ü/g, "U")
    .replace(/Ö/g, "O")
    .replace(/\s+/g, " ")
    .trim();

const MODEL_FAMILIES = [
  [/CIFT KABIN|DOUBLE CAB|PICK ?UP|KAMYONET/, "pickup"],
  [/NPR|NQR|NNR|CANTER|ATEGO|DAILY KAMYON|KAMYON/, "truck"],
  [/DUCATO|TRANSIT|BOXER|JUMPER|SPRINTER|CRAFTER|MASTER|MOVANO|DAILY/, "panelvan"],
  [/FIORINO|DOBLO|COMBO|COURIER|CONNECT|CADDY|KANGOO|PARTNER|BERLINGO|RIFTER|NEMO|BIPPER|EXPRESS/, "kombi"],
  [/5008|3008|2008|DUSTER|TUCSON|QASHQAI|KUGA|KADJAR|TIGUAN|C5 AIRCROSS|T-ROC|SPORTAGE|PEUGEOT 4008/, "suv"],
  [/CLIO|C3|PANDA|SANDERO|208|POLO|FIESTA|CORSA|I20|YARIS|FABIA|IBIZA|MICRA|500/, "hatch"],
  [/EGEA|TALIANT|OCTAVIA|408|301|SYMBOL|ELYSEE|MEGANE|COROLLA|CIVIC|ACCENT|JETTA|PASSAT|SUPERB|FLUENCE|LINEA/, "sedan"],
];

const BODY_TYPE_FAMILY = {
  BINEK: "sedan",
  SUV: "suv",
  PANELVAN_MINIBUS: "kombi",
  KAMYONET: "pickup",
};

export const diagramFamily = ({ brand, model, bodyType } = {}) => {
  const name = norm(`${brand || ""} ${model || ""}`);
  const hit = MODEL_FAMILIES.find(([re]) => re.test(name));
  return hit ? hit[1] : BODY_TYPE_FAMILY[bodyType] || "sedan";
};

// ------------------------------------------------------------------ geometry

// Polyline/polygon with rounded corners: each vertex [x, y, r] is replaced by
// a quadratic curve that starts and ends r along its two edges.
const roundPath = (pts, closed = true) => {
  const n = pts.length;
  const P = (i) => pts[(i + n) % n];
  const lerp = (a, b, d) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const t = Math.min(d / len, 0.5);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  const f = (v) => Math.round(v * 10) / 10;
  let d = "";
  for (let i = 0; i < n; i++) {
    const cur = P(i);
    const r = cur[2] || 0;
    const isEnd = !closed && (i === 0 || i === n - 1);
    if (!r || isEnd) {
      d += `${i === 0 ? "M" : "L"}${f(cur[0])},${f(cur[1])} `;
      continue;
    }
    const a = lerp(cur, P(i - 1), r);
    const b = lerp(cur, P(i + 1), r);
    d += `${i === 0 ? "M" : "L"}${f(a[0])},${f(a[1])} Q${f(cur[0])},${f(cur[1])} ${f(b[0])},${f(b[1])} `;
  }
  return d + (closed ? "Z" : "");
};

// Each drawing is built as a list of shapes in car coordinates (y up), then
// flipped/fitted into an SVG viewBox.
const shape = (kind, pts, w = 1, extra = {}) => ({ kind, pts, w, ...extra });
const poly = (pts, w = 1, extra) => shape("poly", pts, w, extra);
const line = (pts, w = 0.8, extra) => shape("line", pts, w, extra);
const circle = (cx, cy, r, w = 1, extra) => shape("circle", [[cx, cy]], w, { r, ...extra });
const rect = (x1, y1, x2, y2, r = 2, w = 1, extra) =>
  poly(
    [
      [x1, y1, r],
      [x2, y1, r],
      [x2, y2, r],
      [x1, y2, r],
    ],
    w,
    extra
  );

const mirrorX = (pts) => pts.map(([x, y, r]) => [-x, y, r]);
// A symmetric front/rear outline from its right half (center bottom → center top).
const sym = (half) => [...half, ...mirrorX(half.slice(1, -1)).reverse()];
// The same for an open line whose first point sits on the centre line.
const symLine = (half) => [...mirrorX(half).reverse(), ...half.slice(1)];
const both = (s) => [s, { ...s, pts: mirrorX(s.pts) }];

// The body's lower edge with wheel arches cut around each wheel.
const bodyWithArches = (upper, bottom, wheels, gap) => {
  const pts = [...upper];
  const sorted = [...wheels].sort((a, b) => b.x - a.x);
  sorted.forEach(({ x, r, arch = true }) => {
    if (!arch) return;
    const ra = r + gap;
    const dy = bottom - r;
    const dx = Math.sqrt(Math.max(ra * ra - dy * dy, 0));
    const steps = 14;
    const a0 = Math.atan2(dy, dx);
    const a1 = Math.PI - a0;
    for (let i = 0; i <= steps; i++) {
      const a = a0 + ((a1 - a0) * i) / steps;
      pts.push([x + ra * Math.cos(a), r + ra * Math.sin(a), 0]);
    }
  });
  return pts;
};

const wheel = ({ x, r, dual }) => [
  circle(x, r, r, 1.1),
  circle(x, r, r * 0.66, 0.8),
  circle(x, r, r * 0.17, 0.7),
  ...(dual ? [circle(x, r, r * 0.5, 0.6)] : []),
];

const handle = (x, y) => rect(x, y, x + 14, y + 3.4, 1.6, 0.7);

// --------------------------------------------------------------- side views

const SIDES = {
  sedan: () => {
    const wheels = [
      { x: 92, r: 31 },
      { x: 358, r: 31 },
    ];
    const upper = [
      [446, 20, 0],
      [452, 40, 6],
      [453, 78, 8],
      [447, 100, 6],
      [398, 106, 16],
      [318, 147, 45],
      [226, 146, 30],
      [148, 90, 12],
      [22, 72, 25],
      [1, 62, 8],
      [0, 36, 6],
      [4, 20, 0],
    ].reverse();
    return {
      shapes: [
        poly(bodyWithArches(upper, 20, wheels, 5), 1.3),
        poly([[162, 97, 3], [224, 139, 8], [268, 141, 2], [268, 97, 2]], 0.9),
        poly([[276, 97, 2], [276, 141, 2], [314, 140, 14], [366, 103, 4], [366, 97, 2]], 0.9),
        line([[160, 96], [150, 56, 14], [152, 22]]),
        line([[272, 97], [272, 22]]),
        line([[370, 98], [372, 66]]),
        line([[128, 27], [322, 27]]),
        line([[40, 74], [446, 88]], 0.6),
        poly([[4, 62, 2], [28, 69, 3], [48, 73, 2], [22, 57, 4], [6, 55, 2]], 0.8),
        poly([[452, 92, 2], [432, 100, 2], [446, 101, 2], [453, 84, 2]], 0.8),
        poly([[184, 98, 2], [170, 103, 3], [172, 112, 4], [190, 111, 3]], 0.8),
        handle(232, 88),
        handle(330, 90),
        poly([[2, 30, 2], [10, 30, 2], [10, 36, 2], [2, 36, 2]], 0.6),
        ...wheels.flatMap(wheel),
      ],
    };
  },

  hatch: () => {
    const wheels = [
      { x: 82, r: 30 },
      { x: 340, r: 30 },
    ];
    const upper = [
      [4, 18, 0],
      [0, 34, 6],
      [1, 60, 8],
      [20, 70, 25],
      [132, 88, 12],
      [210, 142, 30],
      [328, 143, 25],
      [390, 128, 12],
      [403, 96, 6],
      [405, 60, 8],
      [402, 32, 6],
      [396, 18, 0],
    ];
    return {
      shapes: [
        poly(bodyWithArches(upper, 18, wheels, 5), 1.3),
        poly([[146, 95, 3], [208, 135, 8], [256, 138, 2], [256, 95, 2]], 0.9),
        poly([[264, 95, 2], [264, 138, 2], [322, 137, 12], [356, 120, 6], [360, 100, 3]], 0.9),
        line([[144, 94], [136, 52, 14], [138, 20]]),
        line([[260, 96], [260, 20]]),
        line([[364, 104], [370, 64, 10], [366, 60]]),
        line([[116, 25], [304, 25]]),
        line([[34, 72], [398, 92]], 0.6),
        poly([[3, 62, 2], [28, 69, 3], [46, 72, 2], [18, 56, 4], [5, 54, 2]], 0.8),
        poly([[404, 96, 2], [392, 116, 3], [384, 112, 2], [396, 90, 2]], 0.8),
        poly([[166, 96, 2], [152, 101, 3], [154, 110, 4], [172, 109, 3]], 0.8),
        handle(222, 86),
        handle(318, 88),
        ...wheels.flatMap(wheel),
      ],
    };
  },

  suv: () => {
    const wheels = [
      { x: 95, r: 36 },
      { x: 380, r: 36 },
    ];
    const upper = [
      [4, 24, 0],
      [0, 42, 6],
      [2, 76, 8],
      [25, 88, 25],
      [152, 102, 12],
      [228, 158, 30],
      [402, 160, 30],
      [452, 146, 10],
      [462, 112, 6],
      [464, 64, 8],
      [460, 36, 6],
      [452, 24, 0],
    ];
    return {
      shapes: [
        poly(bodyWithArches(upper, 24, wheels, 8), 1.3),
        line([[224, 162], [228, 166, 3], [406, 166, 3], [412, 161]], 0.9),
        poly([[166, 106, 3], [226, 152, 8], [284, 154, 2], [284, 106, 2]], 0.9),
        poly([[292, 106, 2], [292, 154, 2], [372, 154, 2], [372, 106, 2]], 0.9),
        poly([[380, 106, 2], [380, 154, 2], [398, 154, 10], [446, 140, 8], [450, 112, 3]], 0.9),
        line([[162, 104], [152, 60, 15], [154, 30]]),
        line([[288, 106], [288, 30]]),
        line([[376, 106], [378, 80]]),
        line([[140, 34], [335, 34]]),
        line([[38, 84], [458, 100]], 0.6),
        poly([[3, 76, 2], [32, 84, 3], [54, 88, 2], [24, 70, 4], [5, 68, 2]], 0.8),
        poly([[462, 112, 2], [446, 122, 3], [438, 116, 2], [456, 104, 2], [463, 100, 2]], 0.8),
        poly([[184, 106, 2], [170, 112, 3], [172, 122, 4], [190, 121, 3]], 0.8),
        handle(244, 96),
        handle(334, 98),
        ...wheels.flatMap(wheel),
      ],
    };
  },

  kombi: () => {
    const wheels = [
      { x: 86, r: 31 },
      { x: 360, r: 31 },
    ];
    const upper = [
      [4, 20, 0],
      [0, 38, 6],
      [2, 66, 8],
      [18, 82, 20],
      [86, 100, 15],
      [166, 178, 40],
      [420, 182, 15],
      [436, 176, 6],
      [440, 150, 4],
      [440, 40, 6],
      [436, 20, 0],
    ];
    return {
      shapes: [
        poly(bodyWithArches(upper, 20, wheels, 6), 1.3),
        line([[178, 182], [182, 188, 3], [410, 188, 3], [415, 182]], 0.9),
        poly([[112, 112, 3], [168, 168, 8], [228, 170, 2], [228, 112, 2]], 0.9),
        poly([[238, 112, 2], [238, 170, 2], [328, 170, 2], [328, 112, 2]], 0.9),
        poly([[338, 112, 2], [338, 170, 2], [420, 172, 8], [428, 112, 4]], 0.9),
        line([[104, 104], [124, 64, 12], [126, 26]]),
        line([[233, 112], [233, 26]]),
        line([[333, 112], [333, 26]]),
        line([[336, 104], [432, 104]], 0.7),
        line([[432, 172], [432, 30]], 0.6),
        line([[126, 26], [326, 26]]),
        rect(126, 52, 324, 60, 2, 0.7),
        poly([[3, 68, 2], [22, 82, 3], [44, 90, 3], [30, 74, 4], [6, 64, 2]], 0.8),
        rect(432, 112, 440, 150, 2, 0.8),
        poly([[124, 112, 2], [106, 118, 3], [108, 130, 4], [126, 128, 3]], 0.8),
        handle(200, 98),
        handle(246, 98),
        ...wheels.flatMap(wheel),
      ],
    };
  },

  panelvan: () => {
    const wheels = [
      { x: 98, r: 35 },
      { x: 443, r: 35 },
    ];
    const upper = [
      [4, 26, 0],
      [0, 44, 6],
      [3, 80, 10],
      [22, 100, 20],
      [80, 118, 20],
      [180, 226, 40],
      [220, 246, 30],
      [528, 250, 10],
      [538, 244, 6],
      [540, 210, 4],
      [540, 44, 6],
      [535, 26, 0],
    ];
    return {
      shapes: [
        poly(bodyWithArches(upper, 26, wheels, 6), 1.3),
        poly([[112, 132, 3], [170, 204, 10], [246, 206, 2], [250, 132, 2]], 0.9),
        line([[100, 122], [140, 80, 15], [142, 32]]),
        line([[176, 214], [256, 214], [256, 32]]),
        line([[262, 214], [262, 32]]),
        line([[384, 214], [384, 32]]),
        line([[384, 150], [534, 150]], 0.7),
        line([[534, 240], [534, 40]], 0.6),
        line([[262, 214], [384, 214]]),
        rect(144, 36, 400, 52, 2, 0.7),
        rect(486, 36, 536, 52, 2, 0.7),
        poly([[3, 84, 2], [22, 100, 4], [56, 112, 4], [40, 92, 4], [8, 80, 2]], 0.8),
        rect(534, 96, 540, 150, 2, 0.8),
        poly([[152, 140, 3], [130, 150, 3], [130, 180, 4], [146, 184, 3], [154, 146, 2]], 0.8),
        handle(232, 118),
        handle(272, 118),
        ...wheels.flatMap(wheel),
      ],
    };
  },

  pickup: () => {
    const wheels = [
      { x: 100, r: 34 },
      { x: 452, r: 34, arch: false, dual: true },
    ];
    const cab = [
      [4, 28, 0],
      [0, 46, 6],
      [3, 86, 10],
      [24, 104, 20],
      [78, 118, 20],
      [170, 206, 40],
      [206, 212, 20],
      [320, 214, 6],
      [326, 206, 4],
      [326, 28, 0],
    ];
    return {
      shapes: [
        poly(bodyWithArches(cab, 28, wheels, 6), 1.3),
        rect(326, 62, 566, 76, 1, 0.8),
        poly([[334, 86, 0], [334, 130, 3], [572, 130, 3], [572, 86, 0]], 1.2),
        line([[334, 108], [572, 108]], 0.6),
        line([[452, 86], [452, 130]], 0.7),
        rect(332, 130, 340, 156, 2, 0.8),
        poly([[112, 130, 3], [172, 196, 10], [214, 198, 2], [216, 130, 2]], 0.9),
        poly([[226, 130, 2], [226, 198, 2], [308, 198, 6], [312, 130, 2]], 0.9),
        line([[100, 122], [138, 82, 12], [140, 34]]),
        line([[220, 206], [220, 34]]),
        line([[318, 206], [318, 34]]),
        line([[140, 60], [326, 60]], 0.7),
        poly([[3, 88, 2], [24, 104, 4], [60, 114, 4], [42, 94, 4], [8, 84, 2]], 0.8),
        rect(560, 64, 572, 80, 2, 0.8),
        poly([[150, 136, 3], [128, 146, 3], [128, 172, 4], [144, 176, 3], [152, 142, 2]], 0.8),
        handle(196, 118),
        handle(298, 118),
        ...wheels.flatMap(wheel),
      ],
    };
  },

  truck: () => {
    const wheels = [
      { x: 100, r: 38 },
      { x: 436, r: 38, arch: false, dual: true },
    ];
    const cab = [
      [4, 40, 0],
      [0, 56, 6],
      [0, 150, 10],
      [8, 212, 30],
      [22, 228, 10],
      [168, 230, 8],
      [176, 224, 4],
      [178, 40, 0],
    ];
    return {
      shapes: [
        poly(bodyWithArches(cab, 40, wheels, 6), 1.3),
        poly([[68, 150, 3], [68, 206, 4], [150, 206, 4], [150, 150, 2]], 0.9),
        poly([[12, 160, 3], [18, 206, 6], [52, 206, 3], [52, 160, 2]], 0.9),
        line([[60, 214], [60, 96], [160, 96], [160, 214]]),
        rect(146, 50, 176, 60, 2, 0.7),
        rect(178, 76, 596, 90, 1, 0.8),
        poly([[186, 100, 0], [186, 150, 3], [600, 150, 3], [600, 100, 0]], 1.2),
        line([[186, 125], [600, 125]], 0.6),
        line([[393, 100], [393, 150]], 0.7),
        rect(220, 52, 300, 76, 3, 0.8),
        rect(0, 64, 12, 84, 2, 0.8),
        rect(586, 64, 600, 76, 2, 0.8),
        poly([[2, 180, 2], [-12, 184, 3], [-14, 146, 3], [-2, 144, 3]], 0.8),
        handle(140, 140),
        ...wheels.flatMap(wheel),
      ],
    };
  },
};

// --------------------------------------------------------- front/rear views

// Parametric front and rear views from a family's cross-section.
const frontRear = (p) => {
  const { hw, bottom, bumperTop, shoulder, belt, roofHw, roof, tireX, tireW, tireH } = p;
  const outline = sym([
    [0, bottom, 0],
    [hw - 16, bottom, 6],
    [hw - 2, bottom + 6, 6],
    [hw, bumperTop, 8],
    [hw, shoulder, 10],
    [hw - 6, belt, 6],
    [roofHw, roof - 4, 14],
    [0, roof, 0],
  ]);
  const glassTop = roof - (p.glassTopGap ?? 8);
  const glass = (bot, inset = 0) =>
    poly(
      sym([
        [0, bot, 0],
        [hw - 14 - inset, bot, 4],
        [roofHw - 6 - inset, glassTop, 6],
        [0, glassTop, 0],
      ]),
      0.9
    );
  const tires = both(rect(tireX, 0, tireX + tireW, tireH, 3, 1.1));
  const mirrors = p.mirror
    ? both(
        poly(
          [
            [hw - 4, belt + 2, 3],
            [hw + p.mirror, belt + 4, 4],
            [hw + p.mirror, belt + 16, 4],
            [hw - 2, belt + 16, 3],
          ],
          0.8
        )
      )
    : [];
  return { outline, glass, tires, mirrors };
};

const plate = (y, w = 52, h = 11) => rect(-w / 2, y, w / 2, y + h, 1.5, 0.8);

const FRONT_REAR_PARAMS = {
  sedan: { hw: 90, bottom: 20, bumperTop: 50, shoulder: 84, belt: 98, roofHw: 62, roof: 146, tireX: 60, tireW: 24, tireH: 22, mirror: 14 },
  hatch: { hw: 88, bottom: 18, bumperTop: 48, shoulder: 82, belt: 95, roofHw: 62, roof: 143, tireX: 58, tireW: 23, tireH: 20, mirror: 14 },
  suv: { hw: 93, bottom: 24, bumperTop: 56, shoulder: 92, belt: 106, roofHw: 68, roof: 160, tireX: 62, tireW: 26, tireH: 26, mirror: 15 },
  kombi: { hw: 92, bottom: 20, bumperTop: 50, shoulder: 96, belt: 110, roofHw: 82, roof: 186, tireX: 60, tireW: 24, tireH: 22, mirror: 15, glassTopGap: 18 },
  panelvan: { hw: 103, bottom: 26, bumperTop: 62, shoulder: 118, belt: 130, roofHw: 96, roof: 250, tireX: 66, tireW: 27, tireH: 28, mirror: 22, glassTopGap: 36 },
  pickup: { hw: 101, bottom: 28, bumperTop: 64, shoulder: 116, belt: 128, roofHw: 90, roof: 214, tireX: 64, tireW: 27, tireH: 30, mirror: 22, glassTopGap: 18 },
  truck: { hw: 95, bottom: 40, bumperTop: 70, shoulder: 140, belt: 150, roofHw: 90, roof: 230, tireX: 62, tireW: 28, tireH: 40, mirror: 24, glassTopGap: 18 },
};

const FRONTS = {
  sedan: (b, p) => [
    b.glass(p.belt + 4),
    line(symLine([[0, 90], [60, 92, 6], [82, 86]]), 0.6),
    ...both(poly([[38, 72, 3], [84, 78, 4], [86, 68, 3], [46, 64, 3]], 0.8)),
    poly(sym([[0, 56, 0], [34, 58, 4], [32, 70, 4], [0, 72, 0]]), 0.8),
    circle(0, 64, 4, 0.6),
    poly(sym([[0, 26, 0], [46, 26, 3], [40, 40, 3], [0, 40, 0]]), 0.8),
    plate(42),
    ...both(circle(68, 36, 5, 0.6)),
  ],
  rear_sedan: (b, p) => [
    b.glass(p.belt + 6, 4),
    line(symLine([[0, 74], [72, 74, 6], [80, 96]]), 0.7),
    ...both(poly([[52, 80, 3], [86, 82, 3], [86, 94, 3], [58, 94, 3]], 0.8)),
    plate(56, 52, 12),
    line(symLine([[0, 40], [84, 40, 6], [88, 48]]), 0.6),
    ...both(rect(70, 28, 84, 32, 1, 0.6)),
  ],
};

const genericFront = (p, style) => {
  const { hw, bumperTop, belt } = p;
  const lampY = bumperTop + (belt - bumperTop) * 0.45;
  const parts = [
    ...both(poly([[hw * 0.42, lampY + 4, 3], [hw - 6, lampY + 10, 4], [hw - 4, lampY - 2, 3], [hw * 0.5, lampY - 8, 3]], 0.8)),
    poly(sym([[0, lampY - 10, 0], [hw * 0.38, lampY - 8, 4], [hw * 0.36, lampY + 8, 4], [0, lampY + 10, 0]]), 0.8),
    circle(0, lampY, 4, 0.6),
    poly(sym([[0, p.bottom + 6, 0], [hw * 0.5, p.bottom + 6, 3], [hw * 0.45, bumperTop - 8, 3], [0, bumperTop - 8, 0]]), 0.8),
    plate(bumperTop - 6),
    line(symLine([[0, belt - 6], [hw * 0.65, belt - 4, 6], [hw - 8, belt - 10]]), 0.6),
  ];
  if (style === "van") parts.push(...both(rect(hw * 0.62, p.bottom + 10, hw * 0.78, p.bottom + 16, 2, 0.6)));
  return parts;
};

const genericRear = (p, style) => {
  const { hw, bumperTop, belt, roof } = p;
  const parts = [plate(bumperTop + 6, 52, 12), line(symLine([[0, bumperTop], [hw - 6, bumperTop, 6], [hw, bumperTop + 6]]), 0.6)];
  if (style === "car") {
    parts.push(...both(poly([[hw * 0.58, belt - 18, 3], [hw - 2, belt - 16, 3], [hw - 2, belt - 2, 3], [hw * 0.64, belt - 4, 3]], 0.8)));
    parts.push(line(symLine([[0, bumperTop + 22], [hw * 0.55, bumperTop + 22, 6], [hw * 0.6, belt + 2]]), 0.7));
  } else {
    // Rear doors (vans) / cab back: two lamps up the corners.
    parts.push(...both(rect(hw - 12, bumperTop + 4, hw - 2, bumperTop + 44, 2, 0.8)));
    if (style === "barn") parts.push(line([[0, bumperTop], [0, roof - 6]], 0.8));
    if (style === "barn") parts.push(handle(4, belt - 24));
  }
  return parts;
};

const FRONT_REAR = {
  sedan: (b, p) => ({ front: FRONTS.sedan(b, p), rear: FRONTS.rear_sedan(b, p) }),
  hatch: (b, p) => ({ front: [b.glass(p.belt + 4), ...genericFront(p)], rear: [b.glass(p.belt + 10, 6), ...genericRear(p, "car")] }),
  suv: (b, p) => ({
    front: [b.glass(p.belt + 4), ...genericFront(p), line(symLine([[0, p.roof + 4], [p.roofHw - 4, p.roof + 2], [p.roofHw - 2, p.roof - 4]]), 0.8)],
    rear: [b.glass(p.belt + 12, 8), ...genericRear(p, "car")],
  }),
  kombi: (b, p) => ({ front: [b.glass(p.belt + 6), ...genericFront(p, "van")], rear: [b.glass(p.belt + 24, 6), ...genericRear(p, "barn")] }),
  panelvan: (b, p) => ({ front: [b.glass(p.belt + 12), ...genericFront(p, "van")], rear: [b.glass(p.belt + 56, 12), ...genericRear(p, "barn")] }),
  pickup: (b, p) => ({
    front: [b.glass(p.belt + 10), ...genericFront(p, "van")],
    rear: [
      b.glass(p.belt + 40, 12),
      rect(-p.hw - 2, 86, p.hw + 2, 130, 3, 1.2),
      line([[-p.hw - 2, 108], [p.hw + 2, 108]], 0.6),
      plate(70, 52, 12),
      ...both(rect(p.hw - 16, 64, p.hw, 80, 2, 0.8)),
    ],
  }),
  truck: (b, p) => ({
    front: [
      b.glass(p.belt + 6),
      ...both(rect(p.hw - 30, 64, p.hw - 4, 84, 2, 0.8)),
      rect(-40, 96, 40, 132, 3, 0.8),
      line([[-40, 108], [40, 108]], 0.5),
      line([[-40, 120], [40, 120]], 0.5),
      plate(48),
    ],
    rear: [rect(-p.hw - 4, 100, p.hw + 4, 150, 3, 1.2), line([[-p.hw - 4, 125], [p.hw + 4, 125]], 0.6), plate(70, 52, 12), ...both(rect(p.hw - 16, 64, p.hw, 78, 2, 0.8))],
  }),
};

// Front/rear outlines: the pickup and truck rear views show the bed/box in
// front of the cab, so their cab outline is drawn the same way.
const buildFrontRear = (family) => {
  const p = FRONT_REAR_PARAMS[family];
  const b = frontRear(p);
  const { front, rear } = FRONT_REAR[family](b, p);
  const base = [poly(b.outline, 1.3), ...b.tires, ...b.mirrors];
  return { front: [...base, ...front], rear: [...base, ...rear] };
};

// ------------------------------------------------------------------- render

const bbox = (shapes) => {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  shapes.forEach((s) => {
    const r = s.r || 0;
    s.pts.forEach(([x, y]) => {
      x0 = Math.min(x0, x - r);
      x1 = Math.max(x1, x + r);
      y0 = Math.min(y0, y - r);
      y1 = Math.max(y1, y + r);
    });
  });
  return { x0, y0, x1, y1 };
};

const toSvg = (shapes, { mirror = false, ground = true } = {}) => {
  const visible = shapes.filter((s) => !s.hidden);
  const box = bbox(visible);
  const pad = 4;
  const w = box.x1 - box.x0;
  const h = box.y1 - Math.min(box.y0, 0);
  // y up → y down; optional horizontal mirror for the right-hand side.
  const tx = (x) => (mirror ? box.x1 - x : x - box.x0) + pad;
  const ty = (y) => box.y1 - y + pad;
  const map = (pts) => pts.map(([x, y, r]) => [tx(x), ty(y), r]);
  const els = visible.map((s) => {
    const common = `fill="none" stroke="${STROKE}" stroke-width="${s.w}" stroke-linejoin="round" stroke-linecap="round"`;
    if (s.kind === "circle") {
      const [[cx, cy]] = map(s.pts);
      return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${s.r}" ${common}/>`;
    }
    return `<path d="${roundPath(map(s.pts), s.kind === "poly")}" ${common}/>`;
  });
  if (ground) {
    els.push(`<line x1="${pad / 2}" y1="${ty(0)}" x2="${w + pad * 1.5}" y2="${ty(0)}" stroke="${STROKE}" stroke-width="0.6"/>`);
  }
  const vw = (w + pad * 2).toFixed(1);
  const vh = (h + pad * 2).toFixed(1);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}" preserveAspectRatio="xMidYMid meet">${els.join("")}</svg>`;
};

const cache = new Map();

// { left, right, front, rear } SVG markup strings for a family.
export const vehicleViews = (family) => {
  const fam = SIDES[family] ? family : "sedan";
  if (cache.has(fam)) return cache.get(fam);
  const side = SIDES[fam]().shapes;
  const { front, rear } = buildFrontRear(fam);
  const views = {
    left: toSvg(side),
    right: toSvg(side, { mirror: true }),
    front: toSvg(front),
    rear: toSvg(rear),
  };
  cache.set(fam, views);
  return views;
};

export const DIAGRAM_FAMILIES = Object.keys(SIDES);

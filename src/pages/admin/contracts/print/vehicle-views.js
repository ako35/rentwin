// Vector drawings for the Ek-2 (Araç Teslim Tutanağı) damage diagram: left /
// right / front / rear views of the vehicle being handed over, drawn in code
// (no raster images) so they print sharp and staff can circle damage by hand.
// One drawing family per real body shape in the fleet, picked from the car's
// model name first (Vehicle.bodyType is not always accurate — a Transit çift
// kabin can be saved as BINEK) and the body type as a fallback.
//
// Style: bold technical illustration — heavy outline, light-grey glass, dark
// tyres / trim / grilles, so the panels stay white for pen marks.
//
// All geometry is in centimetres of a typical vehicle of that family, y up,
// x from the front bumper (side views face left; the right side is the
// mirror). Points are [x, y, cornerRadius].

const INK = "#161616";
const C = {
  body: "#ffffff",
  glass: "#d9e0e6",
  glassHi: "#eef2f5",
  dark: "#3b3d40",
  trim: "#5c5f63",
  tire: "#26282b",
  rimWin: "#8f9399",
  lamp: "#f4f5f6",
  tail: "#b8bcc1",
  plate: "#ffffff",
};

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
  [/NPR|NQR|NNR|CANTER|ATEGO|KAMYON/, "truck"],
  [/DUCATO|TRANSIT|BOXER|JUMPER|SPRINTER|CRAFTER|MASTER|MOVANO|DAILY/, "panelvan"],
  [/FIORINO|DOBLO|COMBO|COURIER|CONNECT|CADDY|KANGOO|PARTNER|BERLINGO|RIFTER|NEMO|BIPPER|EXPRESS/, "kombi"],
  [/5008|3008|2008|DUSTER|TUCSON|QASHQAI|KUGA|KADJAR|TIGUAN|AIRCROSS|T-ROC|SPORTAGE/, "suv"],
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

// Shapes are built in car coordinates (y up), then flipped/fitted into an SVG.
const W = { out: 2.2, panel: 1.3, detail: 1, fine: 0.7 };
const poly = (pts, w = W.panel, fill = "none") => ({ kind: "poly", pts, w, fill });
const line = (pts, w = W.panel) => ({ kind: "line", pts, w, fill: "none" });
const circle = (cx, cy, r, w = W.detail, fill = "none") => ({ kind: "circle", pts: [[cx, cy]], r, w, fill });
const rect = (x1, y1, x2, y2, r = 2, w = W.detail, fill = "none") =>
  poly(
    [
      [x1, y1, r],
      [x2, y1, r],
      [x2, y2, r],
      [x1, y2, r],
    ],
    w,
    fill
  );

const mirrorX = (pts) => pts.map(([x, y, r]) => [-x, y, r]);
// A symmetric outline from its right half (centre bottom → centre top).
const sym = (half) => [...half, ...mirrorX(half.slice(1, -1)).reverse()];
// The same for an open line whose first point sits on the centre line.
const symLine = (half) => [...mirrorX(half).reverse(), ...half.slice(1)];
const both = (s) => [s, { ...s, pts: mirrorX(s.pts) }];

const arcPts = (cx, cy, r, a0, a1, steps = 16) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / steps;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a), 0];
  });

// Angles where a wheel-arch circle meets the body's lower edge.
const archAngles = (r, ra, bottom) => {
  const dy = bottom - r;
  const a0 = Math.asin(Math.max(-1, Math.min(1, dy / ra)));
  return [a0, Math.PI - a0];
};

// The body's upper outline closed along the bottom with arches cut around
// each arched wheel.
const bodyWithArches = (upper, bottom, wheels, gap) => {
  const pts = [...upper];
  [...wheels]
    .filter((w) => w.arch !== false)
    .sort((a, b) => b.x - a.x)
    .forEach(({ x, r }) => {
      const [a0, a1] = archAngles(r, r + gap, bottom);
      pts.push(...arcPts(x, r, r + gap, a0, a1, 18));
    });
  return pts;
};

// Dark wheel-well cavity behind the tyre.
const archCavity = ({ x, r }, gap, bottom) => {
  const [a0, a1] = archAngles(r, r + gap, bottom);
  return poly(arcPts(x, r, r + gap, a0, a1, 18), W.fine, C.dark);
};

// Plastic arch flare (SUV / van cladding).
const archFlare = ({ x, r }, gap, bottom, width) => {
  const [a0, a1] = archAngles(r, r + gap, bottom);
  const [b0, b1] = archAngles(r, r + gap + width, bottom);
  return poly([...arcPts(x, r, r + gap, a0, a1, 18), ...arcPts(x, r, r + gap + width, b1, b0, 18)], W.detail, C.trim);
};

const sector = (cx, cy, r0, r1, a0, a1) => poly([...arcPts(cx, cy, r1, a0, a1, 6), ...arcPts(cx, cy, r0, a1, a0, 6)], W.fine, C.rimWin);

// Side-view wheel: tyre, rim and either alloy spokes or a steel rim.
const wheel = ({ x, r, steel, dual }) => {
  const parts = [circle(x, r, r, W.panel, C.tire), circle(x, r, r * 0.68, W.detail, C.body)];
  if (steel) {
    parts.push(circle(x, r, r * 0.5, W.fine), circle(x, r, r * 0.22, W.detail, C.lamp));
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      parts.push(circle(x + r * 0.36 * Math.cos(a), r + r * 0.36 * Math.sin(a), r * 0.06, W.fine, C.rimWin));
    }
    if (dual) parts.push(circle(x, r, r * 0.6, W.fine));
  } else {
    const n = 5;
    for (let i = 0; i < n; i++) {
      const a = Math.PI / 2 + (i * 2 * Math.PI) / n;
      parts.push(sector(x, r, r * 0.22, r * 0.6, a + 0.2, a + (2 * Math.PI) / n - 0.2));
    }
    parts.push(circle(x, r, r * 0.16, W.detail, C.lamp));
  }
  return parts;
};

const handle = (x, y, len = 16) => rect(x, y, x + len, y + 4, 2, W.fine, C.dark);
const glass = (pts) => poly(pts, W.panel, C.glass);
const pillar = (pts) => poly(pts, W.fine, C.dark);

// ---------------------------------------------------------------- side views

const SIDES = {
  sedan: () => {
    const bottom = 20;
    const gap = 5;
    const wheels = [
      { x: 92, r: 31 },
      { x: 358, r: 31 },
    ];
    const upper = [
      [6, bottom, 0],
      [1, 30, 4],
      [0, 44, 4],
      [2, 58, 6],
      [8, 66, 8],
      [40, 76, 40],
      [146, 92, 14],
      [228, 146, 34],
      [312, 148, 50],
      [392, 110, 24],
      [446, 102, 8],
      [452, 92, 4],
      [454, 70, 6],
      [452, 40, 6],
      [446, bottom, 0],
    ];
    return [
      poly([[318, 146, 0], [336, 154, 3], [346, 143, 0]], W.detail, C.dark),
      poly(bodyWithArches(upper, bottom, wheels, gap), W.out, C.body),
      ...wheels.map((w) => archCavity(w, gap, bottom)),
      glass([[160, 98, 4], [226, 141, 12], [312, 143, 30], [376, 108, 10], [372, 99, 3]]),
      pillar([[266, 98, 1], [266, 143, 1], [274, 143, 1], [274, 98, 1]]),
      pillar([[338, 99, 1], [338, 133, 1], [344, 129, 1], [344, 99, 1]]),
      line([[160, 98], [154, 78, 10], [150, 50, 12], [153, 26]]),
      line([[270, 98], [270, 26]]),
      line([[372, 99], [376, 74, 12], [368, 64]]),
      line([[126, 30], [322, 30]], W.detail),
      line([[30, 78], [150, 88, 60], [452, 95]], W.fine),
      line([[150, 54], [240, 52, 40], [330, 56]], W.fine),
      line([[140, 91], [44, 77]], W.detail),
      poly([[4, 60, 3], [24, 66, 4], [58, 75, 4], [54, 79, 3], [28, 74, 6], [7, 66, 3]], W.detail, C.lamp),
      line([[14, 65], [50, 75]], W.fine),
      rect(2, 26, 22, 34, 2, W.fine, C.dark),
      poly([[453, 88, 2], [420, 96, 3], [418, 89, 3], [452, 78, 2]], W.detail, C.tail),
      poly([[171, 100, 3], [186, 99, 2], [194, 106, 3], [190, 115, 5], [170, 115, 5], [164, 107, 3]], W.detail, C.body),
      handle(236, 86),
      handle(334, 88),
      ...wheels.flatMap(wheel),
    ];
  },

  hatch: () => {
    const bottom = 18;
    const gap = 5;
    const wheels = [
      { x: 82, r: 30 },
      { x: 340, r: 30 },
    ];
    const upper = [
      [5, bottom, 0],
      [1, 28, 4],
      [0, 42, 4],
      [2, 58, 6],
      [8, 66, 8],
      [36, 74, 40],
      [132, 88, 14],
      [206, 140, 34],
      [312, 144, 40],
      [376, 134, 16],
      [396, 116, 8],
      [404, 96, 6],
      [406, 70, 6],
      [404, 40, 6],
      [398, bottom, 0],
    ];
    return [
      poly(bodyWithArches(upper, bottom, wheels, gap), W.out, C.body),
      ...wheels.map((w) => archCavity(w, gap, bottom)),
      glass([[146, 95, 4], [206, 136, 12], [300, 139, 22], [340, 134, 10], [344, 100, 3]]),
      pillar([[254, 96, 1], [254, 139, 1], [262, 139, 1], [262, 96, 1]]),
      line([[144, 95], [138, 76, 10], [134, 50, 12], [137, 24]]),
      line([[258, 97], [258, 24]]),
      line([[350, 101], [352, 70]]),
      line([[116, 28], [304, 28]], W.detail),
      line([[30, 74], [200, 84, 60], [402, 98]], W.fine),
      line([[140, 50], [230, 48, 40], [306, 52]], W.fine),
      line([[128, 87], [40, 74]], W.detail),
      poly([[4, 58, 3], [26, 64, 4], [56, 72, 4], [52, 76, 3], [24, 70, 6], [8, 64, 3]], W.detail, C.lamp),
      line([[14, 63], [48, 72]], W.fine),
      rect(2, 24, 20, 32, 2, W.fine, C.dark),
      poly([[405, 98, 2], [398, 114, 3], [380, 118, 3], [382, 110, 2], [399, 96, 2]], W.detail, C.tail),
      poly([[155, 97, 3], [170, 96, 2], [178, 103, 3], [174, 112, 5], [154, 112, 5], [148, 104, 3]], W.detail, C.body),
      handle(222, 84),
      ...wheels.flatMap(wheel),
    ];
  },

  suv: () => {
    const bottom = 26;
    const gap = 6;
    const wheels = [
      { x: 95, r: 36 },
      { x: 380, r: 36 },
    ];
    const upper = [
      [6, bottom, 0],
      [1, 34, 4],
      [0, 50, 4],
      [2, 72, 6],
      [10, 82, 8],
      [44, 92, 40],
      [152, 104, 14],
      [226, 156, 34],
      [400, 162, 30],
      [446, 150, 10],
      [460, 122, 6],
      [464, 100, 6],
      [464, 60, 6],
      [460, 40, 6],
      [452, bottom, 0],
    ];
    return [
      poly(bodyWithArches(upper, bottom, wheels, gap), W.out, C.body),
      ...wheels.map((w) => archCavity(w, gap, bottom)),
      ...wheels.map((w) => archFlare(w, gap, bottom, 6)),
      rect(146, bottom, 330, 38, 2, W.detail, C.trim),
      poly([[226, 160, 2], [232, 168, 3], [404, 168, 3], [410, 162, 2]], W.detail, C.trim),
      glass([[166, 108, 4], [226, 152, 12], [398, 156, 22], [444, 140, 8], [448, 118, 4], [438, 108, 3]]),
      pillar([[282, 107, 1], [282, 155, 1], [292, 155, 1], [292, 107, 1]]),
      pillar([[370, 108, 1], [370, 156, 1], [380, 156, 1], [380, 108, 1]]),
      line([[162, 106], [156, 86, 10], [152, 56, 12], [154, 38]]),
      line([[287, 108], [287, 38]]),
      line([[386, 108], [386, 88]]),
      line([[40, 92], [250, 100, 80], [462, 110]], W.fine),
      line([[150, 62], [260, 60, 40], [338, 64]], W.fine),
      line([[146, 103], [50, 90]], W.detail),
      poly([[4, 72, 3], [30, 80, 4], [64, 89, 4], [60, 93, 3], [30, 86, 6], [8, 78, 3]], W.detail, C.lamp),
      line([[14, 77], [56, 89]], W.fine),
      rect(2, 32, 26, 42, 2, W.fine, C.dark),
      poly([[464, 106, 2], [428, 114, 3], [426, 107, 3], [462, 98, 2]], W.detail, C.tail),
      poly([[176, 110, 3], [192, 109, 2], [200, 116, 3], [196, 126, 5], [176, 126, 5], [168, 118, 3]], W.detail, C.body),
      handle(244, 98),
      handle(334, 100),
      ...wheels.flatMap(wheel),
    ];
  },

  kombi: () => {
    const bottom = 22;
    const gap = 6;
    const wheels = [
      { x: 86, r: 31 },
      { x: 360, r: 31 },
    ];
    const upper = [
      [6, bottom, 0],
      [1, 30, 4],
      [0, 46, 4],
      [2, 64, 6],
      [10, 76, 8],
      [40, 90, 30],
      [90, 104, 16],
      [168, 180, 40],
      [418, 186, 14],
      [434, 182, 6],
      [440, 164, 4],
      [442, 120, 4],
      [442, 40, 6],
      [436, bottom, 0],
    ];
    return [
      poly(bodyWithArches(upper, bottom, wheels, gap), W.out, C.body),
      ...wheels.map((w) => archCavity(w, gap, bottom)),
      poly([[6, bottom, 0], [1, 30, 4], [0, 46, 4], [46, 50, 6], [50, 32, 6], [48, bottom, 0]], W.detail, C.trim),
      poly([[176, 184, 2], [182, 192, 3], [408, 192, 3], [414, 186, 2]], W.detail, C.trim),
      glass([[112, 114, 4], [168, 170, 10], [226, 172, 3], [228, 114, 3]]),
      glass([[242, 116, 3], [242, 172, 3], [328, 172, 3], [328, 116, 3]]),
      glass([[340, 116, 3], [340, 172, 3], [420, 174, 8], [428, 118, 3]]),
      line([[108, 110], [120, 90, 10], [122, 60, 10], [124, 28]]),
      line([[235, 180], [235, 28]]),
      line([[334, 180], [334, 28]]),
      line([[434, 180], [434, 30]], W.detail),
      line([[336, 108], [432, 108]], 2.4),
      rect(124, 58, 322, 66, 2, W.fine, C.dark),
      rect(398, 58, 440, 66, 2, W.fine, C.dark),
      line([[124, 28], [324, 28]], W.detail),
      line([[96, 103], [44, 90]], W.detail),
      poly([[4, 66, 3], [30, 82, 4], [62, 96, 4], [58, 104, 3], [30, 96, 6], [6, 78, 3]], W.detail, C.lamp),
      line([[14, 78], [54, 98]], W.fine),
      rect(434, 120, 442, 160, 2, W.detail, C.tail),
      poly([[128, 116, 3], [108, 120, 3], [106, 136, 4], [124, 138, 3], [130, 124, 2]], W.detail, C.body),
      handle(198, 100),
      handle(248, 100),
      ...wheels.flatMap(wheel),
    ];
  },

  panelvan: () => {
    const bottom = 28;
    const gap = 6;
    const wheels = [
      { x: 98, r: 35, steel: true },
      { x: 445, r: 35, steel: true },
    ];
    const upper = [
      [6, bottom, 0],
      [1, 36, 4],
      [0, 56, 4],
      [2, 80, 6],
      [12, 96, 10],
      [40, 108, 30],
      [84, 120, 16],
      [180, 226, 44],
      [226, 248, 30],
      [526, 252, 10],
      [538, 246, 6],
      [542, 226, 4],
      [542, 44, 6],
      [536, bottom, 0],
    ];
    return [
      poly(bodyWithArches(upper, bottom, wheels, gap), W.out, C.body),
      ...wheels.map((w) => archCavity(w, gap, bottom)),
      poly([[6, bottom, 0], [1, 36, 4], [0, 62, 4], [54, 66, 6], [58, 40, 6], [56, bottom, 0]], W.detail, C.trim),
      rect(144, 30, 402, 50, 2, W.detail, C.trim),
      rect(488, 30, 538, 50, 2, W.detail, C.trim),
      glass([[114, 134, 4], [170, 206, 12], [244, 208, 3], [250, 134, 3]]),
      line([[104, 126], [134, 96, 12], [140, 70, 10], [142, 50]]),
      line([[172, 216], [256, 216], [256, 50]]),
      line([[262, 50], [262, 216], [386, 216], [386, 50]]),
      line([[386, 152], [536, 152]], 2.4),
      line([[536, 242], [536, 52]], W.detail),
      line([[100, 117], [48, 106]], W.detail),
      poly([[6, 86, 3], [30, 100, 4], [64, 114, 4], [60, 118, 3], [30, 106, 6], [10, 92, 3]], W.detail, C.lamp),
      line([[16, 94], [56, 114]], W.fine),
      rect(536, 100, 542, 154, 2, W.detail, C.tail),
      poly([[156, 142, 3], [138, 146, 3], [132, 184, 4], [148, 188, 3], [158, 150, 2]], W.detail, C.body),
      line([[150, 160], [160, 158]], W.detail),
      handle(232, 120),
      handle(272, 120),
      ...wheels.flatMap(wheel),
    ];
  },

  pickup: () => {
    const bottom = 30;
    const gap = 6;
    const wheels = [
      { x: 100, r: 34, steel: true },
      { x: 452, r: 34, steel: true, dual: true, arch: false },
    ];
    const cab = [
      [6, bottom, 0],
      [1, 38, 4],
      [0, 58, 4],
      [2, 86, 6],
      [12, 100, 10],
      [40, 112, 30],
      [80, 122, 16],
      [170, 206, 44],
      [212, 214, 22],
      [322, 216, 6],
      [328, 210, 4],
      [328, bottom, 0],
    ];
    return [
      rect(326, 60, 566, 74, 1, W.detail, C.dark),
      rect(350, 40, 410, 60, 3, W.detail, C.trim),
      poly(bodyWithArches(cab, bottom, wheels, gap), W.out, C.body),
      archCavity(wheels[0], gap, bottom),
      poly([[6, bottom, 0], [1, 38, 4], [0, 64, 4], [56, 68, 6], [60, 42, 6], [58, bottom, 0]], W.detail, C.trim),
      rect(142, 32, 326, 58, 2, W.detail, C.trim),
      glass([[114, 134, 4], [168, 198, 12], [216, 200, 3], [218, 134, 3]]),
      glass([[228, 134, 3], [228, 200, 3], [310, 200, 8], [314, 134, 3]]),
      line([[104, 126], [134, 96, 12], [140, 70, 10], [142, 58]]),
      line([[222, 208], [222, 58]]),
      line([[320, 208], [320, 58]]),
      line([[100, 119], [48, 110]], W.detail),
      poly([[6, 90, 3], [30, 104, 4], [64, 116, 4], [60, 120, 3], [30, 110, 6], [10, 96, 3]], W.detail, C.lamp),
      line([[16, 98], [56, 116]], W.fine),
      poly([[150, 136, 3], [130, 140, 3], [126, 176, 4], [142, 180, 3], [152, 144, 2]], W.detail, C.body),
      handle(196, 120),
      handle(296, 120),
      rect(332, 128, 342, 172, 2, W.detail, C.body),
      line([[332, 150], [342, 150]], W.fine),
      rect(334, 82, 574, 130, 3, W.out, C.body),
      line([[336, 96], [572, 96]], W.fine),
      line([[336, 106], [572, 106]], W.fine),
      line([[336, 116], [572, 116]], W.fine),
      rect(449, 82, 457, 130, 1, W.detail, C.lamp),
      ...[360, 420, 486, 546].map((x) => rect(x, 79, x + 12, 85, 1, W.fine, C.trim)),
      rect(562, 62, 576, 80, 2, W.detail, C.tail),
      ...wheels.flatMap(wheel),
    ];
  },

  truck: () => {
    const bottom = 42;
    const gap = 6;
    const wheels = [
      { x: 100, r: 38, steel: true },
      { x: 436, r: 38, steel: true, dual: true, arch: false },
    ];
    const cab = [
      [4, bottom, 0],
      [0, 56, 4],
      [0, 150, 8],
      [6, 206, 24],
      [20, 228, 10],
      [170, 232, 8],
      [178, 226, 4],
      [180, bottom, 0],
    ];
    return [
      rect(180, 76, 598, 90, 1, W.detail, C.dark),
      rect(220, 50, 300, 76, 4, W.detail, C.trim),
      poly(bodyWithArches(cab, bottom, wheels, gap), W.out, C.body),
      archCavity(wheels[0], gap, bottom),
      rect(-2, 40, 40, 60, 3, W.detail, C.trim),
      glass([[68, 150, 3], [68, 208, 4], [152, 208, 4], [152, 150, 3]]),
      glass([[12, 160, 3], [18, 208, 6], [56, 208, 3], [56, 160, 3]]),
      line([[60, 216], [60, 98], [162, 98], [162, 216]]),
      rect(0, 66, 14, 86, 2, W.detail, C.lamp),
      rect(144, 50, 176, 60, 2, W.detail, C.trim),
      poly([[2, 186, 2], [-14, 190, 3], [-16, 146, 3], [-4, 144, 3]], W.detail, C.body),
      handle(136, 140),
      rect(186, 100, 602, 150, 3, W.out, C.body),
      line([[188, 112], [600, 112]], W.fine),
      line([[188, 125], [600, 125]], W.fine),
      line([[188, 138], [600, 138]], W.fine),
      rect(389, 100, 397, 150, 1, W.detail, C.lamp),
      rect(586, 62, 600, 76, 2, W.detail, C.tail),
      ...wheels.flatMap(wheel),
    ];
  },
};

// --------------------------------------------------------- front/rear views

const FR = {
  sedan: { hw: 90, bottom: 20, bumperTop: 52, shoulder: 84, belt: 98, roofHw: 62, roof: 146, tireX: 60, tireW: 24, tireH: 24, mirror: 14, kind: "car" },
  hatch: { hw: 88, bottom: 18, bumperTop: 50, shoulder: 82, belt: 95, roofHw: 62, roof: 143, tireX: 58, tireW: 23, tireH: 22, mirror: 14, kind: "car" },
  suv: { hw: 93, bottom: 26, bumperTop: 58, shoulder: 92, belt: 106, roofHw: 68, roof: 162, tireX: 62, tireW: 26, tireH: 28, mirror: 15, kind: "car" },
  kombi: { hw: 92, bottom: 22, bumperTop: 50, shoulder: 96, belt: 110, roofHw: 82, roof: 186, tireX: 60, tireW: 24, tireH: 24, mirror: 15, kind: "van", glassTopGap: 18 },
  panelvan: { hw: 103, bottom: 28, bumperTop: 64, shoulder: 118, belt: 130, roofHw: 96, roof: 252, tireX: 66, tireW: 27, tireH: 30, mirror: 24, kind: "van", glassTopGap: 40 },
  pickup: { hw: 101, bottom: 30, bumperTop: 66, shoulder: 116, belt: 128, roofHw: 90, roof: 216, tireX: 64, tireW: 27, tireH: 32, mirror: 24, kind: "van", glassTopGap: 18 },
  truck: { hw: 95, bottom: 42, bumperTop: 64, shoulder: 140, belt: 150, roofHw: 90, roof: 232, tireX: 62, tireW: 28, tireH: 42, mirror: 26, kind: "truck", glassTopGap: 18 },
};

const plate = (y, w = 52, h = 11) => rect(-w / 2, y, w / 2, y + h, 1.5, W.detail, C.plate);

const base = (p) => {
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
  const shapes = [
    ...both(rect(tireX, 0, tireX + tireW, tireH, 4, W.panel, C.tire)),
    poly(outline, W.out, C.body),
    line(symLine([[0, belt], [hw - 7, belt]]), W.fine),
  ];
  if (p.mirror) {
    shapes.push(
      ...both(
        poly(
          [
            [hw - 4, belt + 2, 3],
            [hw + p.mirror, belt + 4, 4],
            [hw + p.mirror, belt + 18, 5],
            [hw - 2, belt + 18, 3],
          ],
          W.detail,
          C.body
        )
      ),
      ...both(rect(hw + 2, belt + 6, hw + p.mirror - 2, belt + 15, 2, W.fine, C.glass))
    );
  }
  return shapes;
};

const windscreen = (p, bot, inset = 0) => {
  const top = p.roof - (p.glassTopGap ?? 8);
  return glass(
    sym([
      [0, bot, 0],
      [p.hw - 14 - inset, bot, 4],
      [p.roofHw - 6 - inset, top, 6],
      [0, top, 0],
    ])
  );
};

const grilleSlats = (x, y0, y1, n) =>
  Array.from({ length: n }, (_, i) => {
    const y = y0 + ((y1 - y0) * (i + 1)) / (n + 1);
    return line([[-x, y], [x, y]], W.fine);
  }).map((s) => ({ ...s, stroke: "#9aa0a6" }));

const front = (p) => {
  const { hw, bottom, bumperTop, belt } = p;
  const lampY = bumperTop + (belt - bumperTop) * 0.42;
  const s = [windscreen(p, belt + (p.kind === "car" ? 4 : 10))];
  // Hood shut line.
  s.push(line(symLine([[0, belt - 4], [hw * 0.6, belt - 2, 6], [hw - 8, lampY + 12]]), W.detail));
  if (p.kind === "truck") {
    s.push(rect(-44, 92, 44, 132, 4, W.detail, C.dark), ...grilleSlats(42, 92, 132, 4));
    s.push(...both(rect(hw - 30, 70, hw - 4, 88, 3, W.detail, C.lamp)), ...both(circle(hw - 17, 79, 5, W.fine)));
    s.push(rect(-hw, bottom - 2, hw, bumperTop - 2, 3, W.detail, C.trim), plate(bottom + 2));
    return s;
  }
  // Headlamps with projector.
  s.push(
    ...both(poly([[hw * 0.4, lampY + 4, 3], [hw - 6, lampY + 12, 4], [hw - 3, lampY - 2, 3], [hw * 0.48, lampY - 8, 3]], W.detail, C.lamp)),
    ...both(circle(hw * 0.72, lampY + 2, 4.5, W.fine)),
    ...both(line([[hw * 0.46, lampY - 4], [hw - 6, lampY + 6]], W.fine))
  );
  // Upper grille + logo.
  const gy0 = lampY - 9;
  const gy1 = lampY + 9;
  s.push(poly(sym([[0, gy0, 0], [hw * 0.37, gy0 + 2, 4], [hw * 0.35, gy1, 4], [0, gy1 + 1, 0]]), W.detail, C.dark));
  s.push(...grilleSlats(hw * 0.3, gy0, gy1, 2), circle(0, (gy0 + gy1) / 2, 4.5, W.fine, C.lamp));
  // Bumper, lower intake, fogs, plate.
  if (p.kind === "van") {
    s.push(poly(sym([[0, bottom, 0], [hw - 16, bottom, 6], [hw - 2, bottom + 6, 6], [hw, bumperTop, 6], [0, bumperTop, 0]]), W.detail, C.trim));
  }
  s.push(poly(sym([[0, bottom + 6, 0], [hw * 0.5, bottom + 6, 3], [hw * 0.46, bumperTop - 10, 3], [0, bumperTop - 10, 0]]), W.detail, C.dark));
  s.push(...grilleSlats(hw * 0.42, bottom + 6, bumperTop - 10, 2));
  s.push(...both(circle(hw * 0.72, bottom + 14, 5, W.detail, C.lamp)));
  s.push(plate(bumperTop - 8));
  return s;
};

const rear = (p) => {
  const { hw, bottom, bumperTop, belt, roof } = p;
  const s = [];
  if (p.kind === "car") {
    s.push(windscreen(p, belt + 8, 6));
    s.push(line(symLine([[0, bumperTop + 22], [hw * 0.58, bumperTop + 22, 6], [hw * 0.62, belt + 4]]), W.detail));
    s.push(
      ...both(poly([[hw * 0.56, belt - 20, 3], [hw - 2, belt - 16, 3], [hw - 2, belt - 2, 3], [hw * 0.62, belt - 4, 3]], W.detail, C.tail)),
      ...both(line([[hw * 0.64, belt - 12], [hw - 6, belt - 9]], W.fine))
    );
    s.push(plate(bumperTop + 6, 52, 12), circle(0, bumperTop + 30, 4.5, W.fine, C.lamp));
    s.push(poly(sym([[0, bottom, 0], [hw - 16, bottom, 6], [hw - 2, bottom + 6, 6], [hw - 1, bumperTop - 6, 4], [0, bumperTop - 6, 0]]), W.detail, C.body));
    s.push(...both(rect(hw - 18, bottom + 10, hw - 6, bottom + 14, 1, W.fine, C.tail)), rect(hw * 0.4, bottom + 2, hw * 0.4 + 14, bottom + 7, 2, W.fine, C.dark));
    return s;
  }
  if (p.kind === "truck" || p.bed) {
    s.push(windscreen(p, belt + 20, 14));
    return s;
  }
  // Van rear: barn doors with windows, vertical lamps, step bumper.
  const top = roof - (p.glassTopGap ?? 8) + 4;
  s.push(...both(glass([[4, belt + 20, 3], [hw - 18, belt + 20, 3], [hw - 20, top, 6], [4, top, 3]])));
  s.push(line([[0, bumperTop], [0, roof - 4]], W.panel));
  s.push(...both(rect(hw - 12, bumperTop + 4, hw - 1, bumperTop + 50, 3, W.detail, C.tail)));
  s.push(rect(4, belt - 20, 20, belt - 16, 2, W.fine, C.dark), plate(bumperTop + 8, 52, 12));
  s.push(poly(sym([[0, bottom, 0], [hw - 16, bottom, 6], [hw - 2, bottom + 6, 6], [hw, bumperTop, 6], [0, bumperTop, 0]]), W.detail, C.trim));
  return s;
};

// The pickup / truck rear view shows the drop-side bed in front of the cab.
const bedRear = (p) => [
  rect(-p.hw - 2, p.bedFloor, p.hw + 2, p.bedTop, 3, W.out, C.body),
  ...[1, 2, 3].map((i) => line([[-p.hw, p.bedFloor + ((p.bedTop - p.bedFloor) * i) / 4], [p.hw, p.bedFloor + ((p.bedTop - p.bedFloor) * i) / 4]], W.fine)),
  rect(-p.hw + 6, p.bedFloor - 18, p.hw - 6, p.bedFloor - 4, 1, W.detail, C.dark),
  ...both(rect(p.hw - 18, p.bedFloor - 22, p.hw, p.bedFloor - 6, 2, W.detail, C.tail)),
  plate(p.bedFloor - 20, 52, 12),
];

const buildFrontRear = (family) => {
  const p = FR[family];
  const b = base(p);
  let r = [...b, ...rear({ ...p, bed: family === "pickup" })];
  if (family === "pickup") r = [...r, ...bedRear({ ...p, bedFloor: 84, bedTop: 130 })];
  if (family === "truck") r = [...r, ...bedRear({ ...p, hw: p.hw + 4, bedFloor: 100, bedTop: 150 })];
  return { front: [...b, ...front(p)], rear: r };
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

const toSvg = (shapes, { mirror = false } = {}) => {
  const box = bbox(shapes);
  const pad = 5;
  const w = box.x1 - box.x0;
  const h = box.y1 - Math.min(box.y0, 0);
  // y up → y down; optional horizontal mirror for the right-hand side.
  const tx = (x) => (mirror ? box.x1 - x : x - box.x0) + pad;
  const ty = (y) => box.y1 - y + pad;
  const map = (pts) => pts.map(([x, y, r]) => [tx(x), ty(y), r]);
  const els = shapes.map((s) => {
    const common = `fill="${s.fill}" stroke="${s.stroke || INK}" stroke-width="${s.w}" stroke-linejoin="round" stroke-linecap="round"`;
    if (s.kind === "circle") {
      const [[cx, cy]] = map(s.pts);
      return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${s.r.toFixed(1)}" ${common}/>`;
    }
    return `<path d="${roundPath(map(s.pts), s.kind === "poly")}" ${common}/>`;
  });
  els.push(`<line x1="0" y1="${ty(0).toFixed(1)}" x2="${(w + pad * 2).toFixed(1)}" y2="${ty(0).toFixed(1)}" stroke="${INK}" stroke-width="1.2"/>`);
  const vw = (w + pad * 2).toFixed(1);
  const vh = (h + pad * 2).toFixed(1);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}" preserveAspectRatio="xMidYMid meet">${els.join("")}</svg>`;
};

const cache = new Map();

// { left, right, front, rear } SVG markup strings for a family.
export const vehicleViews = (family) => {
  const fam = SIDES[family] ? family : "sedan";
  if (cache.has(fam)) return cache.get(fam);
  const side = SIDES[fam]();
  const { front: f, rear: r } = buildFrontRear(fam);
  const views = {
    left: toSvg(side),
    right: toSvg(side, { mirror: true }),
    front: toSvg(f),
    rear: toSvg(r),
  };
  cache.set(fam, views);
  return views;
};

export const DIAGRAM_FAMILIES = Object.keys(SIDES);

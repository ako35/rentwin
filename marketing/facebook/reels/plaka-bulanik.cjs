// node plaka-bulanik.cjs in.mp4 from to x y w h out.mp4  (720x1280 upright coords at "from")
const { spawnSync } = require("child_process"); const fs = require("fs");
const [inp, from, to, X, Y, BW, BH, out] = process.argv.slice(2); const W = 720, H = 1280;
let x = +X, y = +Y; const bw = +BW, bh = +BH, FS = W * H * 3;
const fps = spawnSync("ffprobe", ["-v","error","-select_streams","v","-show_entries","stream=r_frame_rate","-of","csv=p=0",inp]).stdout.toString().trim().replace(",","");
const raw = spawnSync("ffmpeg", ["-v","error","-ss",from,"-t",String(to-from),"-i",inp,"-f","rawvideo","-pix_fmt","rgb24","-"], { maxBuffer: 2 ** 31 - 1 }).stdout;
const n = Math.floor(raw.length / FS); console.log("kare", n, "fps", fps);
const lum = (f, px, py) => { const o = f * FS + (py * W + px) * 3; return raw[o] * .3 + raw[o + 1] * .59 + raw[o + 2] * .11; };
const M = 14, tw = bw + 2 * M, th = bh + 2 * M;
const patch = (f, px, py) => { const a = []; for (let j = 0; j < th; j += 2) for (let i = 0; i < tw; i += 2) { const xx = Math.min(W - 1, Math.max(0, px - M + i)), yy = Math.min(H - 1, Math.max(0, py - M + j)); a.push(lum(f, xx, yy)); } const m = a.reduce((s, v) => s + v, 0) / a.length; let e = 0; for (let k = 0; k < a.length; k++) { a[k] -= m; e += a[k] * a[k]; } e = Math.sqrt(e) || 1; return a.map((v) => v / e); };
let tpl = patch(0, x, y), pos = [[x, y]], minS = 1;
for (let f = 1; f < n; f++) { let best = [-2, x, y]; for (let dy = -14; dy <= 14; dy++) for (let dx = -14; dx <= 14; dx++) { const p = patch(f, x + dx, y + dy); let s = 0; for (let k = 0; k < p.length; k++) s += p[k] * tpl[k]; if (s > best[0]) best = [s, x + dx, y + dy]; } minS = Math.min(minS, best[0]); x = best[1]; y = best[2]; tpl = patch(f, x, y); pos.push([x, y]); }
console.log("son konum", x, y, "en düşük benzerlik", minS.toFixed(3));
const P = 12; // blur margin around the plate
for (let f = 0; f < n; f++) { const [px, py] = pos[f]; const x0 = Math.max(0, px - P), x1 = Math.min(W - 1, px + bw + P), y0 = Math.max(0, py - P), y1 = Math.min(H - 1, py + bh + P);
  const w = x1 - x0 + 1, h = y1 - y0 + 1; let b = new Float32Array(w * h * 3); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) for (let c = 0; c < 3; c++) b[(j * w + i) * 3 + c] = raw[f * FS + ((y0 + j) * W + x0 + i) * 3 + c];
  const R = 13; for (let pass = 0; pass < 3; pass++) { const t = new Float32Array(b.length); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) for (let c = 0; c < 3; c++) { let s = 0, k = 0; for (let d = -R; d <= R; d++) { const q = i + d; if (q >= 0 && q < w) { s += b[(j * w + q) * 3 + c]; k++; } } t[(j * w + i) * 3 + c] = s / k; } const u = new Float32Array(b.length); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) for (let c = 0; c < 3; c++) { let s = 0, k = 0; for (let d = -7; d <= 7; d++) { const q = j + d; if (q >= 0 && q < h) { s += t[(q * w + i) * 3 + c]; k++; } } u[(j * w + i) * 3 + c] = s / k; } b = u; }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const edge = Math.min(i, j, w - 1 - i, h - 1 - j), a = Math.min(1, edge / 7); for (let c = 0; c < 3; c++) { const o = f * FS + ((y0 + j) * W + x0 + i) * 3 + c; raw[o] = raw[o] * (1 - a) + b[(j * w + i) * 3 + c] * a; } } }
const r = spawnSync("ffmpeg", ["-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",`${W}x${H}`,"-r",fps,"-i","-","-c:v","libx264","-crf","12","-preset","slow","-pix_fmt","yuv420p",out], { input: raw.subarray(0, n * FS), maxBuffer: 1e9 }); console.log(r.stderr.toString() || "yazıldı " + out);

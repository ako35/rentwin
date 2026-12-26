// Kısa, telifsiz fon müziği üretir (tamamen kodla sentez, hazır örnek yok).
// node marketing/facebook/reels/muzik-uret.cjs <çıktı.wav> <saniye>   → spec içinde "voiceover": { "src": "<çıktı.wav>" }
const fs = require("fs");
const [out, secArg] = process.argv.slice(2);
const SR = 48000;
const BPM = 104;
const beat = 60 / BPM;
const secs = Number(secArg);
const N = Math.ceil(secs * SR);
const L = new Float64Array(N);
const R = new Float64Array(N);
const add = (i, v, pan = 0) => {
  if (i < 0 || i >= N) return;
  L[i] += v * (1 - Math.max(0, pan));
  R[i] += v * (1 + Math.min(0, pan));
};
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

// Dört akorluk döngü: Am9 – Fmaj7 – C – G (sıcak, sakin)
const chords = [
  { bass: 45, notes: [57, 60, 64, 67, 71] },
  { bass: 41, notes: [57, 60, 64, 65, 72] },
  { bass: 48, notes: [55, 60, 64, 67, 74] },
  { bass: 43, notes: [55, 59, 62, 67, 71] },
];
const bar = 4 * beat;

// Yumuşak elektrikli piyano: temel + 2. ve 3. harmonik, hızlı sönüm
const keys = (t0, midi, dur, vel, pan) => {
  const f = hz(midi);
  const s = Math.round(t0 * SR);
  const n = Math.round(dur * SR);
  for (let k = 0; k < n; k++) {
    const t = k / SR;
    const env = Math.min(1, t / 0.008) * Math.exp(-t * 2.1) * Math.min(1, (dur - t) / 0.08);
    const trem = 1 + 0.12 * Math.sin(2 * Math.PI * 4.2 * t);
    const v =
      Math.sin(2 * Math.PI * f * t + 1.1 * Math.exp(-t * 6) * Math.sin(2 * Math.PI * f * 2 * t)) +
      0.18 * Math.sin(2 * Math.PI * f * 3 * t) * Math.exp(-t * 5);
    add(s + k, v * env * trem * vel, pan);
  }
};
const bass = (t0, midi, dur, vel) => {
  const f = hz(midi);
  const s = Math.round(t0 * SR);
  const n = Math.round(dur * SR);
  for (let k = 0; k < n; k++) {
    const t = k / SR;
    const env = Math.min(1, t / 0.01) * Math.exp(-t * 1.6) * Math.min(1, (dur - t) / 0.05);
    add(s + k, Math.tanh(1.6 * (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(4 * Math.PI * f * t))) * env * vel);
  }
};
const kick = (t0, vel) => {
  const s = Math.round(t0 * SR);
  let ph = 0;
  for (let k = 0; k < 0.28 * SR; k++) {
    const t = k / SR;
    ph += (2 * Math.PI * (48 + 95 * Math.exp(-t * 34))) / SR;
    add(s + k, Math.sin(ph) * Math.exp(-t * 13) * vel);
  }
};
const snare = (t0, vel) => {
  const s = Math.round(t0 * SR);
  let lp = 0;
  for (let k = 0; k < 0.2 * SR; k++) {
    const t = k / SR;
    const w = rnd();
    lp += 0.45 * (w - lp);
    add(s + k, ((w - lp) * 0.6 + lp * 0.5) * Math.exp(-t * 22) * vel + Math.sin(2 * Math.PI * 185 * t) * Math.exp(-t * 28) * vel * 0.6);
  }
};
const hat = (t0, vel, pan) => {
  const s = Math.round(t0 * SR);
  let p = 0;
  for (let k = 0; k < 0.06 * SR; k++) {
    const t = k / SR;
    const w = rnd();
    add(s + k, (w - p) * Math.exp(-t * 80) * vel, pan);
    p = w;
  }
};

for (let b = 0; b * bar < secs; b++) {
  const t = b * bar;
  const c = chords[b % 4];
  // Akor: 1. vuruş ve 2,5. vuruşta, hafif arpejli
  c.notes.forEach((n, i) => {
    keys(t + i * 0.012, n, 1.6 * beat, 0.085, (i - 2) * 0.18);
    keys(t + 2.5 * beat + i * 0.01, n, 1.4 * beat, 0.065, (2 - i) * 0.18);
  });
  // Üstte küçük melodi
  [[1, 4], [1.5, 3], [3.5, 2]].forEach(([p, i]) => keys(t + p * beat, c.notes[i] + 12, 0.9 * beat, 0.05, 0.25));
  bass(t, c.bass, 1.4 * beat, 0.17);
  bass(t + 1.5 * beat, c.bass, 0.45 * beat, 0.12);
  bass(t + 2.5 * beat, c.bass + 12, 0.9 * beat, 0.11);
  // Davul: ilk vuruştan itibaren (Reels'in ilk saniyesi boş kalmasın)
  [0, 1.75, 2.5].forEach((p, i) => kick(t + p * beat, i ? 0.34 : 0.46));
  [1, 3].forEach((p) => snare(t + p * beat, 0.2));
  for (let h = 0; h < 8; h++) hat(t + (h * beat) / 2 + (h % 2 ? 0.018 : 0), h % 2 ? 0.075 : 0.045, h % 2 ? 0.3 : -0.2);
}

// Son 1 saniyede yumuşak bitiş, hafif doygunluk, normalize
let peak = 0;
for (let i = 0; i < N; i++) {
  const left = (N - i) / SR;
  const f = Math.min(1, left / 1.0);
  L[i] = Math.tanh(L[i] * 1.3) * f;
  R[i] = Math.tanh(R[i] * 1.3) * f;
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + N * 4, 4);
buf.write("WAVEfmt ", 8);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write("data", 36);
buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round((L[i] / peak) * 0.8 * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round((R[i] / peak) * 0.8 * 32767), 46 + i * 4);
}
fs.writeFileSync(out, buf);
console.log(out, secs, "sn, tepe", peak.toFixed(2));

#!/usr/bin/env node
// Turns real phone footage into a 1080x1920 Reels video: trims each clip,
// fits it to 9:16 (crop or blurred fill), puts short on-screen text on top,
// and ends with a Rentwin card. Silent on purpose: music is added in the
// Instagram / Facebook app, where trending sounds get more reach.
//
//   node marketing/facebook/reels/make-real-reel.cjs <spec.json>
//
// Spec (paths are relative to the spec file):
// {
//   "output": "reel-x.mp4",
//   "cover": { "at": 3.0, "output": "reel-x-kapak.jpg" },          // optional
//   "segments": [
//     { "src": "clip.mp4", "from": 1.2, "to": 7.0,
//       "layout": "crop" | "blurfill", "cropX": 0.5,                  // 0 = left, 1 = right
//       "texts": [ { "text": "Line 1\nLine 2", "from": 0, "to": 2.5,
//                    "pos": "top" | "middle" | "bottom", "size": "big" | "small" } ] }
//   ],
//   "endCard": { "seconds": 2.2, "lines": [ { "text": "...", "size": 60, "color": "#3eb846" } ] }
// }
// Needs ffmpeg/ffprobe on PATH. Fonts: Segoe UI Bold (Windows).

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const specPath = path.resolve(process.argv[2] || "");
if (!process.argv[2] || !fs.existsSync(specPath)) {
  console.error("Kullanım: node make-real-reel.cjs <spec.json>");
  process.exit(1);
}
const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
const base = path.dirname(specPath);
const rel = (p) => path.resolve(base, p);

const W = 1080;
const H = 1920;
const FPS = 30;
const FONT = "C:/Windows/Fonts/segoeuib.ttf";
const LOGO = path.resolve(__dirname, "../../../public/icon/web-app-manifest-512x512.png");

// ffmpeg runs inside a temp dir so drawtext can use plain file names
// (no Windows drive-letter colons to escape) and text files avoid quoting.
const work = fs.mkdtempSync(path.join(os.tmpdir(), "rw-reel-"));
fs.copyFileSync(FONT, path.join(work, "font.ttf"));
let textNo = 0;
const textFile = (text) => {
  const name = `t${textNo++}.txt`;
  fs.writeFileSync(path.join(work, name), text, "utf8");
  return name;
};

const Y = { top: "h*0.12", middle: "(h-text_h)/2", bottom: "h*0.80-text_h" };
const drawtext = ({ text, from, to, pos = "top", size = "big", color = "white", box = true }) =>
  [
    `drawtext=fontfile=font.ttf:textfile=${textFile(text)}`,
    `fontsize=${size === "small" ? 50 : typeof size === "number" ? size : 72}`,
    `fontcolor=${color.replace("#", "0x")}`,
    `line_spacing=12`,
    box ? `box=1:boxcolor=black@0.55:boxborderw=26` : null,
    `x=(w-text_w)/2:y=${Y[pos] || pos}`,
    from != null ? `enable='between(t\\,${from}\\,${to})'` : null,
  ]
    .filter(Boolean)
    .join(":");

// Each part (clip or end card) is encoded on its own and the parts are joined
// with the concat demuxer: one big filter graph would hold the end card's
// frames in memory until the clips finish.
// Low-memory x264 settings (the office PC often has <1 GB free): 2 threads,
// short lookahead. Quality at CRF 21 is unchanged; only encoding is slower.
const ENCODE = ["-an", "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-threads", "2", "-x264-params", "rc-lookahead=10",
  "-pix_fmt", "yuv420p", "-r", String(FPS), "-video_track_timescale", "15360"];
const parts = [];
const encodePart = (inputs, graph) => {
  const name = `part${parts.length}.mp4`;
  execFileSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", graph, "-map", "[out]", ...ENCODE, name], {
    cwd: work,
    stdio: "inherit",
  });
  parts.push(name);
};

spec.segments.forEach((seg) => {
  const chains = [];
  const trim = `[0:v]trim=start=${seg.from}:end=${seg.to},setpts=PTS-STARTPTS,fps=${FPS},format=yuv420p`;
  if ((seg.layout || "crop") === "blurfill") {
    chains.push(
      `${trim},split=2[b][f]`,
      `[b]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},gblur=sigma=40,eq=brightness=-0.12[bb]`,
      `[f]scale=${W}:-2[ff]`,
      `[bb][ff]overlay=(W-w)/2:(H-h)/2,setsar=1[l]`
    );
  } else {
    const x = seg.cropX == null ? 0.5 : seg.cropX;
    // Crop a 9:16 window out of the frame (works for landscape and portrait clips).
    chains.push(
      `${trim},crop='min(iw\\,ih*9/16)':'min(ih\\,iw*16/9)':'(iw-ow)*${x}':'(ih-oh)/2',scale=${W}:${H}:flags=lanczos,unsharp=5:5:0.6,setsar=1[l]`
    );
  }
  const texts = (seg.texts || []).map(drawtext);
  chains.push(texts.length ? `[l]${texts.join(",")}[out]` : `[l]null[out]`);
  encodePart(["-i", rel(seg.src)], chains.join(";"));
});

if (spec.endCard) {
  let y = 0.42;
  const lines = spec.endCard.lines.map((line) => {
    const out = drawtext({ ...line, from: null, pos: `h*${y.toFixed(3)}`, box: false });
    y += (line.size || 60) / H + 0.03;
    return out;
  });
  encodePart(
    ["-i", LOGO],
    [
      `color=c=0x0d1f14:s=${W}x${H}:r=${FPS}:d=${spec.endCard.seconds}[bg]`,
      `[0:v]scale=240:240[logo]`,
      `[bg][logo]overlay=(W-w)/2:H*0.26,${lines.join(",")},setsar=1[out]`,
    ].join(";")
  );
}

const output = rel(spec.output);
fs.writeFileSync(path.join(work, "parts.txt"), parts.map((p) => `file '${p}'`).join("\n"));
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "parts.txt", "-c", "copy", "-movflags", "+faststart", output], {
  cwd: work,
  stdio: "inherit",
});

if (spec.cover) {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(spec.cover.at), "-i", output, "-frames:v", "1", "-q:v", "2", rel(spec.cover.output)], { stdio: "inherit" });
}

fs.rmSync(work, { recursive: true, force: true });
const seconds = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", output]).toString().trim();
console.log(`${path.basename(output)}: ${Number(seconds).toFixed(1)} sn, ${(fs.statSync(output).size / 1e6).toFixed(1)} MB`);

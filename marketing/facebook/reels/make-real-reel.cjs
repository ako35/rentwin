#!/usr/bin/env node
// Turns real phone footage into a 1080x1920 Reels video: trims each clip,
// fits it to 9:16, cleans the picture up (light denoise, sharpening, a touch
// of contrast and colour), puts on-screen text and subtitles on top, and ends
// with a Rentwin card.
//
//   node marketing/facebook/reels/make-real-reel.cjs <spec.json>
//
// Spec (paths are relative to the spec file):
// {
//   "output": "reel-x.mp4",
//   "fps": 30,                                   // optional; 24 for a 24 fps phone clip
//   "cover": { "at": 3.0, "output": "reel-x-kapak.jpg" },          // optional
//   "segments": [
//     { "src": "clip.mp4", "from": 1.2, "to": 7.0,
//       "layout": "auto" | "crop" | "fit",   // default "auto" (see below)
//       "cropX": 0.5, "cropY": 0.5,            // crop: 0 = left/top, 1 = right/bottom
//       "zoom": 1.25,                          // fit: >1 fills more of the screen;
//                                              // crop: >1 zooms in around cropX/cropY
//       "audio": "keep" | "mute",              // keep = original sound, levelled
//       "stabilize": false,                    // true for shaky walkarounds
//       "texts": [ { "text": "Line 1\nLine 2", "from": 0, "to": 2.5,
//                    "pos": "top" | "middle" | "bottom" | "sub",
//                    "size": "big" | "small" | <px>, "accent": "word",
//                    "accentColor": "#ff4d4d",           // optional
//                    "style": "hook" } ] }               // hook = yellow box, dark text (tip videos' first line)
//   ],
//   "endCard": { "seconds": 2.2, "lines": [ { "text": "...", "size": 60, "color": "#3eb846" } ] },
//   "voiceover": { "src": "ses.mp3", "delay": 0.3 }  // optional; replaces the clips' sound
// }
//
// Why these defaults (December 2026 review of our Reels):
// - Clips sent as normal WhatsApp videos arrive as 720x1280 at ~3 Mbps (the
//   phone's original is 1080p/4K at 15-50 Mbps), so they are blown up 1.5x
//   and look soft. Ask the owner to send footage as a WhatsApp *document*
//   (or by cable / Google Drive): that keeps the original file. The script
//   warns when a source is below 1080 px wide.
// - "auto" crops a 9:16 window only when that needs <= 1.5x upscaling (a
//   vertical phone clip); a landscape clip is instead fitted whole over a
//   blurred copy of itself, since cropping 1280x720 would keep 405 px of
//   width and blow it up 2.7x. Rotation metadata is taken into account.
// - Text is drawn by headless Chrome in the site font (Plus Jakarta Sans) and
//   kept inside Instagram's safe area: nothing in the bottom ~480 px (caption
//   and buttons) or under the right-hand button column.
// - Encoded at CRF 18 with BT.709 tags and a 48 kHz stereo track (silent
//   unless "audio": "keep"), so Instagram's own re-encode has a clean source.
//
// Needs ffmpeg/ffprobe on PATH and Google Chrome.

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
const FPS = spec.fps || 30; // match the phone clip: converting 24 -> 30 repeats frames
const MAX_UPSCALE = 1.5;
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const LOGO = path.resolve(__dirname, "../../../public/icon/web-app-manifest-512x512.png");
const fileUrl = (p) => "file:///" + p.replace(/\\/g, "/");

const work = fs.mkdtempSync(path.join(os.tmpdir(), "rw-reel-"));
const inWork = (name) => path.join(work, name);

// ---------------------------------------------------------------- text art
// Every text item becomes a full-frame transparent PNG, overlaid with a short
// fade. One Chrome run per PNG keeps memory low on the office PC.
const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const FONT_LINK =
  '<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet">';
// Safe area: 90 px side margins, 170 px clear on the right for the like /
// comment / share column, nothing below y = 1440.
const POS = {
  top: "top:300px",
  middle: "top:50%;transform:translateY(-50%)",
  bottom: "bottom:540px",
  sub: "bottom:560px",
};
let artNo = 0;
const renderPng = (html, name) => {
  const htmlFile = inWork(`${name}.html`);
  fs.writeFileSync(htmlFile, html, "utf8");
  execFileSync(
    CHROME,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "--allow-file-access-from-files",
      "--default-background-color=00000000",
      `--screenshot=${inWork(`${name}.png`)}`,
      `--window-size=${W},${H}`,
      "--virtual-time-budget=6000",
      fileUrl(htmlFile),
    ],
    { stdio: "ignore" }
  );
  return `${name}.png`;
};
const textPng = ({ text, pos = "top", size = "big", accent, color, accentColor, style }) => {
  const px = typeof size === "number" ? size : size === "small" ? 46 : pos === "sub" ? 50 : 76;
  let body = escapeHtml(text).replace(/\n/g, "<br>");
  if (accent) body = body.split(escapeHtml(accent)).join(`<span class="a">${escapeHtml(accent)}</span>`);
  const isSub = pos === "sub";
  // "hook": the big yellow box with dark text that the most-watched car-tip Reels open with.
  const hook = style === "hook";
  const bg = hook ? "#ffd400" : `rgba(8,14,26,${isSub ? 0.62 : 0.72})`;
  const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8">${FONT_LINK}<style>
    html,body{margin:0;width:${W}px;height:${H}px;background:transparent;overflow:hidden}
    .w{position:absolute;left:90px;right:170px;${POS[pos] || POS.top};text-align:center}
    .t{display:inline-block;font-family:"Plus Jakarta Sans",sans-serif;font-weight:${isSub ? 700 : 800};
       font-size:${px}px;line-height:1.18;letter-spacing:-0.01em;color:${color || (hook ? "#111" : "#fff")};
       padding:${isSub ? "14px 26px" : "22px 34px"};border-radius:${isSub ? 18 : 28}px;
       background:${bg};box-shadow:0 8px 30px rgba(0,0,0,.35)}
    .a{color:${accentColor || (hook ? "#c1121f" : "#3eb846")}}
  </style></head><body><div class="w"><div class="t">${body}</div></div></body></html>`;
  return renderPng(html, `text${artNo++}`);
};

// ---------------------------------------------------------------- encoding
// Low-memory x264 settings (the office PC often has <1 GB free): 2 threads,
// short lookahead. CRF 18 keeps detail for Instagram's own re-encode.
const VIDEO = [
  "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-profile:v", "high", "-level", "4.1",
  "-threads", "2", "-x264-params", "rc-lookahead=10:keyint=60:min-keyint=30",
  "-pix_fmt", "yuv420p", "-r", String(FPS), "-video_track_timescale", "15360",
  "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
];
const AUDIO = ["-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2"];
const parts = [];
const encodePart = (inputs, graph, seconds) => {
  const name = `part${parts.length}.mp4`;
  execFileSync(
    "ffmpeg",
    ["-v", "error", "-y", ...inputs, "-filter_complex", graph, "-map", "[out]", "-map", "[aout]", ...VIDEO, ...AUDIO, "-t", String(seconds), name],
    { cwd: work, stdio: "inherit" }
  );
  parts.push(name);
};

const probe = (file) => {
  const out = JSON.parse(
    execFileSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", file]).toString()
  );
  const v = out.streams.find((s) => s.codec_type === "video");
  const rotation = Math.abs(Number((v.side_data_list || []).find((d) => d.rotation != null)?.rotation || v.tags?.rotate || 0));
  const swap = rotation === 90 || rotation === 270;
  return {
    width: swap ? v.height : v.width,
    height: swap ? v.width : v.height,
    hasAudio: out.streams.some((s) => s.codec_type === "audio"),
  };
};

// Gentle clean-up for phone footage that went through WhatsApp: a light
// temporal denoise (removes compression shimmer), a touch of contrast and
// colour. Kept subtle so the video still looks real.
const LOOK = "hqdn3d=1.5:1.2:4:4,eq=contrast=1.05:saturation=1.10:gamma=0.98";
const SHARPEN = "unsharp=5:5:0.55:3:3:0.0";

spec.segments.forEach((seg, index) => {
  const src = rel(seg.src);
  const info = probe(src);
  const dur = seg.to - seg.from;
  const cropUpscale = H / Math.min(info.height, (info.width * 16) / 9);
  if (Math.min(info.width, info.height) < 1080) {
    console.warn(
      `Uyarı: ${path.basename(src)} ${info.width}x${info.height}; düşük çözünürlük (WhatsApp sıkıştırması olabilir). ` +
        `Sahibinden videonun aslını "Belge" olarak ya da kabloyla göndermesini iste.`
    );
  }
  let layout = seg.layout === "blurfill" ? "fit" : seg.layout || "auto";
  if (layout === "auto") layout = cropUpscale <= MAX_UPSCALE ? "crop" : "fit";
  const cropZoom = layout === "crop" && seg.zoom > 1 ? seg.zoom : 1;
  if (layout === "crop" && cropUpscale * cropZoom > MAX_UPSCALE) {
    console.warn(
      `Uyarı: parça ${index + 1} (${path.basename(src)}, ${info.width}x${info.height}) dikey kırpılınca ` +
        `${(cropUpscale * cropZoom).toFixed(1)} kat büyüyor ve bulanık görünür. "layout": "fit" ya da daha az "zoom" daha net olur.`
    );
  }

  const inputs = ["-i", src];
  const chains = [];
  let trim = `[0:v]trim=start=${seg.from}:end=${seg.to},setpts=PTS-STARTPTS,fps=${FPS}`;

  if (seg.stabilize) {
    // Two-pass stabilisation; the transforms file stays in the work dir.
    execFileSync(
      "ffmpeg",
      ["-v", "error", "-y", "-ss", String(seg.from), "-t", String(dur), "-i", src,
        "-vf", "vidstabdetect=shakiness=6:accuracy=12:result=stab.trf", "-f", "null", "-"],
      { cwd: work, stdio: "inherit" }
    );
    trim += ",vidstabtransform=input=stab.trf:smoothing=18:zoom=3:optzoom=0";
  }
  trim += `,${LOOK},format=yuv420p`;

  if (layout === "fit") {
    const zoom = seg.zoom || 1.25;
    const fw = Math.round((W * zoom) / 2) * 2;
    chains.push(
      `${trim},split=2[b][f]`,
      `[b]scale=${W / 4}:${H / 4}:force_original_aspect_ratio=increase,crop=${W / 4}:${H / 4},gblur=sigma=12,scale=${W}:${H},eq=brightness=-0.10:saturation=0.9[bb]`,
      `[f]scale=${fw}:-2:flags=lanczos,crop='min(iw\\,${W})':ih,${SHARPEN}[ff]`,
      `[bb][ff]overlay=(W-w)/2:(H-h)/2,setsar=1[l]`
    );
  } else {
    const x = seg.cropX == null ? 0.5 : seg.cropX;
    const y = seg.cropY == null ? 0.5 : seg.cropY;
    chains.push(
      `${trim},crop='min(iw\\,ih*9/16)/${cropZoom}':'min(ih\\,iw*16/9)/${cropZoom}':'(iw-ow)*${x}':'(ih-oh)*${y}',scale=${W}:${H}:flags=lanczos,${SHARPEN},setsar=1[l]`
    );
  }

  // Text overlays: each PNG is its own looped input with a 0.2 s fade.
  let last = "l";
  (seg.texts || []).forEach((t, i) => {
    const png = textPng(t);
    const from = t.from || 0;
    const to = t.to == null ? dur : Math.min(t.to, dur);
    const len = Math.max(0.3, to - from);
    inputs.push("-loop", "1", "-framerate", String(FPS), "-t", String(len), "-i", png);
    const n = inputs.filter((a) => a === "-i").length - 1;
    chains.push(
      `[${n}:v]format=rgba,fade=t=in:st=0:d=0.2:alpha=1,fade=t=out:st=${(len - 0.2).toFixed(2)}:d=0.2:alpha=1,setpts=PTS-STARTPTS+${from}/TB[t${i}]`,
      `[${last}][t${i}]overlay=0:0:eof_action=pass[v${i}]`
    );
    last = `v${i}`;
  });
  chains.push(`[${last}]null[out]`);

  if (seg.audio === "keep" && info.hasAudio) {
    chains.push(
      `[0:a]atrim=start=${seg.from}:end=${seg.to},asetpts=PTS-STARTPTS,highpass=f=80,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,aformat=channel_layouts=stereo[aout]`
    );
  } else {
    inputs.push("-f", "lavfi", "-t", String(dur), "-i", "anullsrc=r=48000:cl=stereo");
    const n = inputs.filter((a) => a === "-i").length - 1;
    chains.push(`[${n}:a]anull[aout]`);
  }
  encodePart(inputs, chains.join(";"), dur);
  console.log(`parça ${index + 1}: ${layout}${layout === "crop" ? ` (${(cropUpscale * cropZoom).toFixed(1)}x)` : ""}, ${dur.toFixed(1)} sn`);
});

if (spec.endCard) {
  const lines = spec.endCard.lines
    .map(
      (l) =>
        `<div style="font-size:${l.size || 60}px;color:${l.color || "#fff"};font-weight:${(l.size || 60) >= 60 ? 800 : 700};margin-top:18px">${escapeHtml(l.text)}</div>`
    )
    .join("");
  const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8">${FONT_LINK}<style>
    html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;
      background:radial-gradient(120% 80% at 50% 35%,#16301f 0%,#0d1f14 55%,#08130c 100%);
      font-family:"Plus Jakarta Sans",sans-serif;letter-spacing:-0.01em}
    .c{position:absolute;left:90px;right:90px;top:470px;text-align:center}
    img{width:230px;height:230px;border-radius:52px;box-shadow:0 14px 50px rgba(0,0,0,.45);margin-bottom:40px}
  </style></head><body><div class="c"><img src="${fileUrl(LOGO)}">${lines}</div></body></html>`;
  const png = renderPng(html, "endcard");
  const secs = spec.endCard.seconds;
  encodePart(
    ["-loop", "1", "-framerate", String(FPS), "-t", String(secs), "-i", png, "-f", "lavfi", "-t", String(secs), "-i", "anullsrc=r=48000:cl=stereo"],
    `[0:v]format=yuv420p,fade=t=in:st=0:d=0.25,setsar=1[out];[1:a]anull[aout]`,
    secs
  );
}

const output = rel(spec.output);
fs.writeFileSync(inWork("parts.txt"), parts.map((p) => `file '${p}'`).join("\n"));
const joined = spec.voiceover ? inWork("joined.mp4") : output;
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "parts.txt", "-c", "copy", "-movflags", "+faststart", joined], {
  cwd: work,
  stdio: "inherit",
});
// "voiceover": { "src": "ses.mp3", "delay": 0.3 } — an AI or recorded voice laid over the
// whole video (the clips' own sound is replaced), levelled to -14 LUFS like Instagram.
if (spec.voiceover) {
  const delayMs = Math.round((spec.voiceover.delay || 0) * 1000);
  execFileSync(
    "ffmpeg",
    ["-v", "error", "-y", "-i", joined, "-i", rel(spec.voiceover.src),
      "-filter_complex", `[1:a]adelay=${delayMs}|${delayMs},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,aformat=channel_layouts=stereo,apad[a]`,
      "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", output],
    { stdio: "inherit" }
  );
}

if (spec.cover) {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(spec.cover.at), "-i", output, "-frames:v", "1", "-q:v", "2", rel(spec.cover.output)], { stdio: "inherit" });
}

fs.rmSync(work, { recursive: true, force: true });
const seconds = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", output]).toString().trim();
console.log(`${path.basename(output)}: ${Number(seconds).toFixed(1)} sn, ${(fs.statSync(output).size / 1e6).toFixed(1)} MB`);

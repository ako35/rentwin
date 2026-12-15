import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";

// Finger/mouse signature canvas (pointer events). The ref exposes
// isEmpty(), clear() and toBlob() -> PNG cropped to the ink, so the signature
// sits tight in the document box instead of floating in white space.
const SignaturePad = forwardRef(function SignaturePad({ onChange }, ref) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const last = useRef(null);
  const bounds = useRef(null);
  const [empty, setEmpty] = useState(true);

  const setup = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    const { width, height } = canvas.getBoundingClientRect();
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = "#0b1f4a";
    bounds.current = null;
    setEmpty(true);
    onChange?.(true);
  }, [onChange]);

  useEffect(() => {
    setup();
  }, [setup]);

  const point = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const grow = ({ x, y }) => {
    const b = bounds.current || { minX: x, minY: y, maxX: x, maxY: y };
    bounds.current = { minX: Math.min(b.minX, x), minY: Math.min(b.minY, y), maxX: Math.max(b.maxX, x), maxY: Math.max(b.maxY, y) };
  };

  const down = (e) => {
    e.preventDefault();
    canvasRef.current.setPointerCapture?.(e.pointerId);
    drawing.current = true;
    const p = point(e);
    last.current = p;
    const ctx = canvasRef.current.getContext("2d");
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.1, 0, Math.PI * 2);
    ctx.fillStyle = "#0b1f4a";
    ctx.fill();
    grow(p);
  };

  const move = (e) => {
    if (!drawing.current) return;
    e.preventDefault();
    const p = point(e);
    const ctx = canvasRef.current.getContext("2d");
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
    grow(p);
    if (empty) {
      setEmpty(false);
      onChange?.(false);
    }
  };

  const up = () => {
    drawing.current = false;
  };

  useImperativeHandle(ref, () => ({
    isEmpty: () => empty,
    clear: setup,
    toBlob: () =>
      new Promise((resolve) => {
        const src = canvasRef.current;
        const ratio = src.width / src.getBoundingClientRect().width;
        const b = bounds.current;
        const pad = 8;
        const sx = Math.max(0, Math.floor((b.minX - pad) * ratio));
        const sy = Math.max(0, Math.floor((b.minY - pad) * ratio));
        const sw = Math.min(src.width - sx, Math.ceil((b.maxX - b.minX + pad * 2) * ratio));
        const sh = Math.min(src.height - sy, Math.ceil((b.maxY - b.minY + pad * 2) * ratio));
        const out = document.createElement("canvas");
        out.width = sw;
        out.height = sh;
        out.getContext("2d").drawImage(src, sx, sy, sw, sh, 0, 0, sw, sh);
        out.toBlob(resolve, "image/png");
      }),
  }));

  return (
    <canvas
      ref={canvasRef}
      className="sign-pad"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={up}
    />
  );
});

export default SignaturePad;

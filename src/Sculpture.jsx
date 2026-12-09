import { useEffect, useRef } from "react";

const TAU = 2 * Math.PI;
const SAMPLES = 396;
const STRANDS = 56;
const COUNT = SAMPLES * STRANDS;
const LAYERS = 48;

// Sweep an elliptical cross section along a trefoil. The narrow axis
// twists independently so the rows of dots alternately fan out and fold.
function buildKnot() {
  const xyz = new Float32Array(COUNT * 3);
  let offset = 0;
  for (let i = 0; i < SAMPLES; i++) {
    const t = (TAU * i) / SAMPLES;
    const x = Math.sin(t) + 2 * Math.sin(2 * t);
    const y = Math.cos(t) - 2 * Math.cos(2 * t);
    const z = -1.04 * Math.sin(3 * t);
    const dx = Math.cos(t) + 4 * Math.cos(2 * t);
    const dy = -Math.sin(t) + 4 * Math.sin(2 * t);
    const dz = -3.12 * Math.cos(3 * t);
    const horizontal = Math.hypot(dx, dy);
    const length = Math.hypot(horizontal, dz);
    const nx = -dy / horizontal;
    const ny = dx / horizontal;
    const twist = 1.1 * Math.sin(3 * t + 0.45);
    const c = Math.cos(twist);
    const s = Math.sin(twist);
    for (let j = 0; j < STRANDS; j++) {
      const a = (TAU * j) / STRANDS;
      const u = 0.65 * Math.cos(a);
      const v = 0.33 * Math.sin(a);
      const n = u * c - v * s;
      const b = u * s + v * c;
      xyz[offset++] = x + nx * n - ((ny * dz) / length) * b;
      xyz[offset++] = y + ny * n + ((nx * dz) / length) * b;
      xyz[offset++] = z + (horizontal / length) * b;
    }
  }
  return xyz;
}

export default function Sculpture({ paused = false }) {
  const canvasRef = useRef(null);
  const playback = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const xyz = buildKnot();
    const px = new Float32Array(COUNT);
    const py = new Float32Array(COUNT);
    const heads = new Int32Array(LAYERS);
    const depthMap = new Float32Array(160 * 160);
    const cells = new Int32Array(COUNT);
    const depths = new Float32Array(COUNT);
    const next = new Int32Array(COUNT);
    const colors = Array.from({ length: LAYERS }, (_, i) => {
      const f = i / (LAYERS - 1);
      return `rgba(${Math.round(68 - 65 * f)},${Math.round(127 - 77 * f)},${Math.round(255 - 37 * f)},${0.41 + 0.59 * f})`;
    });
    let width = 0,
      height = 0,
      yaw = 0,
      pitch = 0,
      phase = 0;
    let frame = 0,
      previous = 0,
      drag = null,
      visible = false,
      stopped = true;

    function draw() {
      if (!width || !height) return;
      const rx = pitch + 0.18 * Math.sin(phase * 1.7 + 0.5);
      const ry = yaw + 0.31 * Math.cos(phase * 1.3 + 0.7);
      const rz = phase - 0.29;
      const cx = Math.cos(rx),
        sx = Math.sin(rx);
      const cy = Math.cos(ry),
        sy = Math.sin(ry);
      const cz = Math.cos(rz),
        sz = Math.sin(rz);
      let left = Infinity,
        right = -Infinity,
        top = Infinity,
        bottom = -Infinity;
      heads.fill(-1);
      depthMap.fill(-Infinity);
      for (let i = 0, k = 0; i < COUNT; i++, k += 3) {
        const x = xyz[k] * cz - xyz[k + 1] * sz;
        const y = xyz[k] * sz + xyz[k + 1] * cz;
        const z = xyz[k + 2] * cy - x * sy;
        const depth = z * cx + y * sx;
        const perspective = 14 / (14 - depth);
        const a = (px[i] = (x * cy + xyz[k + 2] * sy) * perspective);
        const b = (py[i] = (y * cx - z * sx) * perspective);
        left = Math.min(left, a);
        right = Math.max(right, a);
        top = Math.min(top, b);
        bottom = Math.max(bottom, b);
        // A coarse depth buffer hides the far side of each crossing.
        const cell = Math.floor((a + 5) * 16) + 160 * Math.floor((b + 5) * 16);
        cells[i] = cell;
        depths[i] = depth;
        depthMap[cell] = Math.max(depthMap[cell], depth);
        const layer = Math.max(
          0,
          Math.min(LAYERS - 1, Math.floor((depth / 4.8 + 0.5) * LAYERS)),
        );
        next[i] = heads[layer];
        heads[layer] = i;
      }

      const scale =
        0.967 * Math.min(width / (right - left), height / (bottom - top));
      const ox = (width - (right + left) * scale) / 2;
      const oy = (height - (bottom + top) * scale) / 2;
      ctx.clearRect(0, 0, width, height);
      // Draw from back to front, batching dots of the same depth into one path.
      for (let layer = 0; layer < LAYERS; layer++) {
        const radius = scale * (0.012 + (0.017 * layer) / (LAYERS - 1));
        ctx.fillStyle = colors[layer];
        ctx.beginPath();
        for (let i = heads[layer]; i !== -1; i = next[i]) {
          const cell = cells[i];
          const front = Math.max(
            depthMap[cell],
            depthMap[cell - 1],
            depthMap[cell + 1],
            depthMap[cell - 160],
            depthMap[cell + 160],
          );
          if (front - depths[i] > 0.45) continue;
          const x = ox + px[i] * scale;
          const y = oy + py[i] * scale;
          ctx.moveTo(x + radius, y);
          ctx.arc(x, y, radius, 0, TAU);
        }
        ctx.fill();
      }
    }

    function animate(now) {
      frame = requestAnimationFrame(animate);
      if (previous && now - previous < 30) return;
      if (previous) phase += Math.min(70, now - previous) * 0.000082;
      previous = now;
      draw();
    }

    function sync() {
      if (visible && !document.hidden && !stopped && !drag) {
        if (!frame) frame = requestAnimationFrame(animate);
      } else {
        cancelAnimationFrame(frame);
        previous = frame = 0;
      }
    }
    playback.current = (value) => {
      stopped = value;
      sync();
    };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.width = Math.round(canvas.clientWidth * dpr);
      height = canvas.height = Math.round(canvas.clientHeight * dpr);
      draw();
    }
    function start(event) {
      if (event.button !== 0 || drag) return;
      canvas.setPointerCapture(event.pointerId);
      drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        yaw,
        pitch,
      };
      canvas.style.cursor = "grabbing";
      sync();
    }
    function move(event) {
      if (drag?.id !== event.pointerId) return;
      const speed =
        Math.PI /
        Math.max(1, Math.min(canvas.clientWidth, canvas.clientHeight));
      yaw = drag.yaw + (event.clientX - drag.x) * speed;
      pitch = drag.pitch - (event.clientY - drag.y) * speed;
      draw();
    }
    function end(event) {
      if (drag?.id !== event.pointerId) return;
      drag = null;
      canvas.style.cursor = "grab";
      sync();
    }

    const resizeObserver = new ResizeObserver(resize);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    resizeObserver.observe(canvas);
    intersection.observe(canvas);

    document.addEventListener("visibilitychange", sync);
    canvas.addEventListener("pointerdown", start);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("lostpointercapture", end);
    return () => {
      cancelAnimationFrame(frame);
      playback.current = null;
      resizeObserver.disconnect();
      intersection.disconnect();

      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("pointerdown", start);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("lostpointercapture", end);
    };
  }, []);

  useEffect(() => {
    playback.current?.(paused);
  }, [paused]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        cursor: "grab",
        touchAction: "pan-y",
      }}
    />
  );
}

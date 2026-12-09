import { useEffect, useRef } from "react";

const TAU = 2 * Math.PI;
const palette = [
  "#081747",
  "#0f2692",
  "#133fe6",
  "#185dff",
  "#408dff",
  "#5edbff",
  "#d3faff",
  "#4927cf",
  "#7747ff",
  "#ad8bff",
];

// Each fibre follows a wavy path from the pupil to the limbus. Nearby
// fibres share folds and a raised, irregular ridge called the collarette.
function createIris() {
  let seed = 741;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const groups = palette.map(() => []);
  for (let i = 0; i < 660; i++) {
    const a = (TAU * (i + random())) / 660;
    const ridge =
      0.31 +
      0.055 * Math.sin(9 * a) +
      0.026 * Math.sin(23 * a) +
      0.018 * Math.sin(57 * a);
    const violet = Math.sin(a - 0.7) + 0.35 * Math.sin(5 * a) + random() > 1.05;
    const brightness =
      random() * 2 + Math.sin(35 * a) * 0.55 + 0.45 * Math.cos(13 * a);
    const end = 0.92 + 0.08 * random();
    const bend = random() * 0.06 - 0.03;
    for (let j = 0; j < 46; j++) {
      const t = (j + random()) / 46;
      const crest = Math.exp(-(((t - ridge) / 0.065) ** 2));
      const fold =
        Math.sin(22 * a + 7 * t) * 0.014 + Math.sin(47 * a - 11 * t) * 0.007;
      const angle =
        a +
        fold +
        (bend + 0.022 * Math.sin(14 * a + 16 * t)) * Math.sin(Math.PI * t) +
        (random() - 0.5) * 0.009;
      const scatter = t > 0.9 ? random() ** 5 * 0.17 : 0;
      const radius = t * end + scatter;
      const z =
        0.12 * Math.sin(Math.PI * t) +
        crest * 0.067 +
        1.4 * fold +
        0.034 * random();
      const shine =
        brightness +
        1.3 * random() +
        1.4 * crest +
        0.6 * Math.sin(17 * t + 9 * a) +
        0.55 * Math.cos(6 * t - 3 * a);
      let color = Math.max(0, Math.min(6, Math.floor(shine + 0.95)));
      if (violet && color > 1 && color < 6)
        color = 7 + Math.floor((color - 1) * 0.65);
      groups[color].push(Math.cos(angle), Math.sin(angle), radius, z);
    }
  }
  return groups.map((points) => new Float32Array(points));
}

function disk(ctx, radius, stops) {
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  for (const [position, color] of stops) gradient.addColorStop(position, color);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, TAU);
  ctx.fill();
}

export default function Sculpture({ paused = false, dark = false }) {
  const canvasRef = useRef(null);
  const playback = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const fibres = createIris();
    let width = 0,
      height = 0,
      yaw = 0,
      pitch = 0,
      phase = 0;
    let frame = 0,
      previous = 0,
      drag = null,
      visible = false,
      stopped = true,
      night = false;

    function draw() {
      if (!width || !height) return;
      const radius = Math.min(width, height) * 0.448;
      const tilt = 0.2 + pitch + 0.075 * Math.sin(phase * 0.78);
      const turn = -0.29 + yaw + 0.13 * Math.sin(phase * 0.47);
      const sx = Math.sin(tilt),
        cx = Math.cos(tilt);
      const sy = Math.sin(turn),
        cy = Math.cos(turn);
      const pupil =
        0.32 + 0.021 * Math.sin(phase * 1.85) + 0.009 * Math.sin(phase * 3.6);
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.scale(radius, radius);
      ctx.rotate(-0.34);
      ctx.transform(cy, sx * sy, 0, cx, 0, 0);

      disk(ctx, 1.11, [
        [0, "#0a1658"],
        [0.46, "#092265"],
        [0.68, "#0c2e8a"],
        [0.79, "#071f6a"],
        [0.838, "#102878e6"],
        [0.895, "#244aff28"],
        [1, "#384aff00"],
      ]);
      ctx.save();
      ctx.rotate(phase * 0.045);
      // Depth parallax relative to the inclined base disc, in local axes.
      const parallaxX = sy / cy;
      const parallaxY = -sx / (cx * cy);
      const cos = Math.cos(phase * 0.045),
        sin = Math.sin(phase * 0.045);
      const dx = parallaxX * cos + parallaxY * sin;
      const dy = parallaxY * cos - parallaxX * sin;
      fibres.forEach((points, index) => {
        const size = index === 6 ? 0.0039 : 0.0056;
        ctx.fillStyle = palette[index];
        ctx.globalAlpha = index === 6 ? 0.92 : 0.82;
        ctx.beginPath();
        for (let k = 0; k < points.length; k += 4) {
          const r = pupil + (1 - pupil) * points[k + 2];
          const x = r * points[k] + dx * points[k + 3];
          const y = r * points[k + 1] + dy * points[k + 3];
          ctx.moveTo(x + size, y);
          ctx.arc(x, y, size, 0, TAU);
        }
        ctx.fill();
      });
      ctx.restore();
      disk(ctx, 1, [
        [0, "#00000000"],
        [0.75, "#09144600"],
        [0.91, "#060e4d77"],
        [1, "#15187600"],
      ]);
      disk(ctx, pupil + 0.045, [
        [0, "#010312"],
        [0.67, "#03071c"],
        [0.82, "#07132e"],
        [0.87, "#050c29"],
        [1, "#04183b00"],
      ]);
      ctx.translate(-0.2 - 0.14 * sy, -0.24 + 0.08 * sx);
      disk(ctx, 0.42, [
        [0, night ? "#a5caff77" : "#a5caff55"],
        [0.5, "#78b8ff19"],
        [1, "#98d3ff00"],
      ]);
      ctx.rotate(-0.3);
      ctx.scale(1, 0.42);
      disk(ctx, 0.077, [
        [0, "#ffffffdc"],
        [0.55, "#cbecff99"],
        [1, "#c3e5ff00"],
      ]);
      ctx.restore();
    }
    function animate(now) {
      frame = requestAnimationFrame(animate);
      if (previous && now - previous < 30) return;
      if (previous) phase += Math.min(70, now - previous) * 0.00072;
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
    playback.current = (value, theme) => {
      night = theme;
      draw();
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
      yaw = Math.max(
        -0.5,
        Math.min(1.08, drag.yaw + (event.clientX - drag.x) * speed),
      );
      pitch = Math.max(
        -0.8,
        Math.min(0.48, drag.pitch - (event.clientY - drag.y) * speed),
      );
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
    playback.current?.(paused, dark);
  }, [paused, dark]);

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

// Draws people and their paths. Used at the top of the home page and on the
// tracking project page. Positions are pixels of the 768 x 576 video.

const VIDEO = { width: 768, height: 576, fps: 10, frames: 795 };
const COLORS = ["#d6006e", "#0054d1", "#d94a00", "#6424cf", "#007a70", "#a3001b"];

// The square in the video: two lawns and a lamp post.
const LOWER_LAWN = [[-900, 60], [0, 193], [180, 248], [330, 300], [470, 372], [600, 440], [768, 520], [1100, 700], [1100, 1400], [-900, 1400]];
const UPPER_LAWN = [[-900, -20], [0, 58], [300, 72], [395, 96], [300, 158], [0, 132], [-900, 60]];

function shape(ctx, points, color) {
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

/**
 * canvas: where to draw. tracks: [[id, [[frame, x, feet, width, height], ...]], ...]
 * now: frame number. view: function that returns { scale, x, y, box }.
 * Returns how many people are visible in this frame.
 */
function drawScene(canvas, tracks, now, view) {
  const ctx = canvas.getContext("2d");
  const { scale, x, y, box } = view();
  const dpr = devicePixelRatio || 1;
  if (canvas.width !== Math.round(box.width * dpr) || canvas.height !== Math.round(box.height * dpr)) {
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, box.width, box.height);
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * x, dpr * y);

  shape(ctx, UPPER_LAWN, "#a9c2b0");
  shape(ctx, LOWER_LAWN, "#2c5e45");
  ctx.fillStyle = "#8b9a9f";
  ctx.fillRect(429, 45, 4, 342);

  ctx.lineJoin = ctx.lineCap = "round";
  let people = 0;

  for (const [id, steps] of tracks) {
    const color = COLORS[id % COLORS.length];
    const seen = steps.filter(([frame]) => frame <= now);
    if (!seen.length) continue;
    const latest = seen[seen.length - 1];
    const age = now - latest[0];

    // The line stays for a while after a person has left.
    const strength = Math.max(0, 1 - age / 220);
    if (!strength) continue;
    ctx.beginPath();
    seen.slice(-160).forEach(([, cx, feet]) => ctx.lineTo(cx, feet));
    ctx.globalAlpha = strength;
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.globalAlpha = 1;

    if (age > 3) continue;
    people += 1;
    const [, cx, feet, w, h] = latest;
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.16;
    ctx.fillRect(cx - w / 2, feet - h, w, h);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3.6;
    ctx.strokeRect(cx - w / 2, feet - h, w, h);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - w / 2, feet - h, w, h);

    ctx.font = "700 13px Overpass, sans-serif";
    const label = String(id);
    const width = ctx.measureText(label).width + 8;
    ctx.fillRect(cx - w / 2 - 1, feet - h - 17, width, 17);
    ctx.fillStyle = "#fff";
    ctx.fillText(label, cx - w / 2 + 3, feet - h - 4);
  }
  return people;
}

/** Connects a play button and a slider. draw(frame) is called for every frame. */
function createPlayer(button, slider, start, draw) {
  let time = start;
  let playing = false;
  let last = 0;

  function show() {
    const now = Math.floor(time);
    slider.value = now;
    draw(now);
  }
  function tick(stamp) {
    if (!playing) return;
    time += Math.min((stamp - last) / 1000, 0.1) * VIDEO.fps;
    last = stamp;
    if (time >= VIDEO.frames) time = 0;
    show();
    requestAnimationFrame(tick);
  }
  function setPlaying(on) {
    playing = on;
    button.textContent = on ? "Pause" : "Play";
    if (on) requestAnimationFrame((stamp) => { last = stamp; tick(stamp); });
  }
  button.addEventListener("click", () => setPlaying(!playing));
  slider.addEventListener("input", () => {
    setPlaying(false);
    time = Number(slider.value);
    show();
  });
  addEventListener("resize", show);
  document.fonts?.ready.then(show);
  show();
  return { show, setPlaying };
}

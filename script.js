// Draws the output of my tracker at the top of the page.
// The data is in tracks.js. Positions are pixels of the 768 x 576 video.

const canvas = document.getElementById("scene");
const slider = document.getElementById("time");
const button = document.getElementById("play");
const info = document.getElementById("info");
const ctx = canvas.getContext("2d");

const VIDEO = { width: 768, height: 576, fps: 10, frames: 795 };
const COLORS = ["#d6006e", "#0054d1", "#d94a00", "#6424cf", "#007a70", "#a3001b"];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

let time = 640; // Starts at a busy moment.
let playing = !calm;
let last = 0;

// The square in the video: two lawns and a lamp post.
const LOWER_LAWN = [[-900, 60], [0, 193], [180, 248], [330, 300], [470, 372], [600, 440], [768, 520], [1100, 700], [1100, 1400], [-900, 1400]];
const UPPER_LAWN = [[-900, -20], [0, 58], [300, 72], [395, 96], [300, 158], [0, 132], [-900, 60]];

function view() {
  const box = canvas.getBoundingClientRect();
  const stacked = matchMedia("(max-width: 78rem)").matches;
  // On a wide screen the scene sits on the right, and the text on the lawn.
  const scale = stacked ? box.width / VIDEO.width : Math.max(box.width * 0.66 / VIDEO.width, box.height / VIDEO.height * 0.9);
  return {
    scale,
    x: stacked ? 0 : box.width - VIDEO.width * scale,
    y: stacked ? 0 : 30,
    box,
  };
}

function shape(points, color) {
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function draw() {
  const { scale, x, y, box } = view();
  const dpr = devicePixelRatio || 1;
  if (canvas.width !== Math.round(box.width * dpr) || canvas.height !== Math.round(box.height * dpr)) {
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, box.width, box.height);
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * x, dpr * y);

  shape(UPPER_LAWN, "#a9c2b0");
  shape(LOWER_LAWN, "#2c5e45");
  ctx.fillStyle = "#8b9a9f";
  ctx.fillRect(429, 45, 4, 342);

  const now = Math.floor(time);
  ctx.lineJoin = ctx.lineCap = "round";
  let people = 0;

  for (const [id, steps] of TRACKS) {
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

  slider.value = now;
  info.textContent = `Frame ${now + 1} of ${VIDEO.frames}, ${people} ${people === 1 ? "person" : "people"}`;
}

function tick(stamp) {
  if (!playing) return;
  time += Math.min((stamp - last) / 1000, 0.1) * VIDEO.fps;
  last = stamp;
  if (time >= VIDEO.frames) time = 0;
  draw();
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
  draw();
});
addEventListener("resize", draw);
document.fonts?.ready.then(draw);
draw();
setPlaying(playing);

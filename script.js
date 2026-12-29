// The scene at the top of the home page. The data is in tracks.js, the drawing
// code in scene.js.

const canvas = document.getElementById("scene");
const info = document.getElementById("info");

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

const player = createPlayer(
  document.getElementById("play"), document.getElementById("time"),
  640, // Starts at a busy moment.
  (now) => {
    const people = drawScene(canvas, TRACKS, now, view);
    info.textContent = `Frame ${now + 1} of ${VIDEO.frames}, ${people} ${people === 1 ? "person" : "people"}`;
  },
);
player.setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);

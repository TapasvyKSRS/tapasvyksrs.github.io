// Compares three versions of the tracker on the same video. The data is in
// versions.js, the drawing code in ../scene.js.

const VERDICTS = {
  mog2: "Background subtraction gave out 60 IDs for 19 people. People in a group share one box, the lamp post cuts people in two, and somebody who stands still disappears.",
  first: "Better boxes, but the first tracker still changed IDs 109 times. Some people have two boxes at once.",
  final: "Duplicates are gone, and most people keep one number for as long as they are visible: 26 IDs for 19 people.",
};

const canvas = document.getElementById("scene");
const info = document.getElementById("info");
const verdict = document.getElementById("verdict");
let version = "final";

function view() {
  const box = canvas.getBoundingClientRect();
  return { scale: box.width / VIDEO.width, x: 0, y: -box.width / VIDEO.width * 40, box };
}

const player = createPlayer(
  document.getElementById("play"), document.getElementById("time"), 300,
  (now) => {
    const boxes = drawScene(canvas, VERSIONS[version], now, view);
    info.textContent = `Frame ${now + 1} of ${VIDEO.frames}, ${boxes} ${boxes === 1 ? "box" : "boxes"}`;
  },
);

for (const input of document.querySelectorAll("[name=version]")) {
  if (input.checked) version = input.value; // Browsers can remember a choice.
  input.addEventListener("change", () => {
    version = input.value;
    verdict.textContent = VERDICTS[version];
    player.show();
  });
}
verdict.textContent = VERDICTS[version];
player.show();

// Freeze the current orbit behind a postcard, without resetting game progress.
const letter = $("greeting");
function paintHorizon() {
  const canvas = $("horizon"),
    c = canvas.getContext("2d");
  const { width: w, height: h } = canvas;
  c.clearRect(0, 0, w, h);
  let sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#030a1c");
  sky.addColorStop(0.58, "#0a2144");
  sky.addColorStop(1, "#09132a");
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  if ($("nebula").width) {
    c.save();
    c.globalAlpha = 0.65;
    c.globalCompositeOperation = "screen";
    c.drawImage($("nebula"), 0, -90, w, 850);
    c.restore();
  }
  for (let i = 0; i < 530; i++) {
    const x = ((i * 0.61803399) % 1) * w,
      y = ((i * i * 0.03651) % 1) * h;
    dot(c, x, y, 0.35 + (1.46 * (i % 7)) / 7, rgb(white, 0.16 + (0.72 * (i % 19)) / 19));
  }
  for (const [x, y, d] of [
    [101, 143, 13],
    [905, 194, 16],
    [240, 283, 8],
    [785, 61, 8],
    [1029, 291, 12],
    [327, 75, 5],
  ])
    star(c, x, y, d, ivory);
  c.save();
  c.translate(560, 1432);
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.arc(0, 0, 1146 + 14 * i, Math.PI * 1.3, Math.PI * 1.7);
    c.strokeStyle = rgb(gold, 0.25 + 0.12 * i);
    c.lineWidth = i === 0 ? 2 : 1;
    c.stroke();
  }
  c.restore();
  const y = 332;
  glow(c, w / 2, y, 445, gold, 0.76, 0.55);
  glow(c, w / 2, y, 497, ice, 0.41, 0.37);
  c.save();
  c.beginPath();
  c.arc(w / 2, y + 1100, 1100, 0, TAU);
  c.clip();
  c.fillStyle = "#122945";
  c.fillRect(0, y, w, h);
  if (renderPlanet) c.drawImage(planet, w / 2 - 1111, y - 11, 2222, 2222);
  const shade = c.createLinearGradient(0, y, 0, h);
  shade.addColorStop(0, "#379fff25");
  shade.addColorStop(0.36, "#092b5d89");
  shade.addColorStop(1, "#071429");
  c.fillStyle = shade;
  c.fillRect(0, y, w, h);
  c.restore();
  c.save();
  c.beginPath();
  c.arc(w / 2, y + 1100, 1100, Math.PI * 1.3, Math.PI * 1.7);
  c.strokeStyle = "#a4ecff";
  c.shadowBlur = 22;
  c.shadowColor = "#38caff";
  c.lineWidth = 4;
  c.stroke();
  c.restore();
  flare(c, w / 2, y - 5, 310, 1.26);
}
$("brand").onclick = () => {
  if (dialogOpen()) return;
  paintHorizon();
  letter.showModal();
  letter.scrollTop = 0;
};
$("letter-close").onclick = () => letter.close();
letter.addEventListener("click", (e) => {
  const r = letter.getBoundingClientRect();
  if (
    e.target === letter &&
    (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  )
    letter.close();
});
window.addEventListener("load", () => {
  if (letter.open) requestAnimationFrame(paintHorizon);
});

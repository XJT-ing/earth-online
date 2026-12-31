"use strict";
const dialogOpen = () => Boolean(document.querySelector("dialog[open]"));
const stage = $("stage"),
  back = $("space").getContext("2d"),
  front = $("fx").getContext("2d"),
  modal = $("modal"),
  article = modal.querySelector("article");
let W,
  H,
  X,
  Y,
  R,
  D,
  wide,
  mode = "intro",
  age = 0,
  t = 0,
  lon = 0.334,
  lat = 0.47,
  velocity = 0,
  progress = 0,
  power = 0,
  sun = 0,
  scan = 3,
  flash = 0,
  size = 1,
  aim = 0,
  charging = false,
  grip = null,
  last = 0,
  lastGl = -10,
  stars = [],
  sparks = [],
  waves = [],
  spots = [],
  moon = [],
  sat = [],
  spin = 0,
  found = new Set(),
  clicks = [],
  timers = {};
const rand = (a, b) => a + (b - a) * Math.random(),
  pick = (a) => a[Math.floor(Math.random() * a.length)],
  gold = "255,187,86",
  ice = "97,190,255",
  ivory = "255,240,187",
  white = "255,255,255";
const rgb = (c, a) => "rgba(" + c + "," + clamp(a) + ")";
function resize() {
  W = stage.clientWidth;
  H = stage.clientHeight;
  D = Math.min(devicePixelRatio, 2, Math.sqrt(2700000 / (W * H)));
  wide = H <= 520 && W > H;
  X = wide ? W * 0.36 : W * 0.5;
  Y = H * (wide ? 0.57 : 0.493);
  // Match the first-frame poster, leaving room for the rings on portrait screens.
  R =
    H >= W
      ? Math.min(W * 0.37, H * 0.225)
      : Math.min(W * (wide ? 0.232 : 0.405), H * (wide ? 0.34 : 0.245));
  for (let c of [front, back]) {
    let e = c.canvas;
    e.width = W * D;
    e.height = H * D;
    e.style.width = W + "px";
    e.style.height = H + "px";
    c.setTransform(D, 0, 0, D, 0, 0);
  }
  if (!software) planet.width = planet.height = Math.min(1440, Math.ceil(2.1 * R * D));
  stars = Array.from({ length: Math.min(2000, (W * H) / 692 + 260) | 0 }, () => [
    rand(0, W),
    rand(0, H),
    rand(0.19, 1.12),
    rand(0, TAU),
    Math.random(),
  ]);
  lastGl = -10;
  // Drawing the nebula is optional and expensive on mobile CPUs.
  clearTimeout(timers.sky);
  timers.sky = setTimeout(makeSky, 100);
}
window.addEventListener("resize", () => {
  if (renderPlanet) resize();
});
function glow(c, x, y, r, color, a = 1, aspect = 1) {
  if (r <= 0 || a <= 0.002) return;
  c.save();
  c.translate(x, y);
  c.scale(1, aspect);
  let g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  for (let [k, v] of [
    [0, 1],
    [0.12, 0.69],
    [0.42, 0.235],
    [0.74, 0.048],
    [1, 0],
  ])
    g.addColorStop(k, rgb(color, v * a));
  c.fillStyle = g;
  c.fillRect(-r, -r, r * 2, r * 2);
  c.restore();
}
function dot(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}
function line(c, x, y, u, v, color, l = 1) {
  c.strokeStyle = color;
  c.lineWidth = l;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
  c.stroke();
}
function star(c, x, y, r, col, a = 1) {
  glow(c, x, y, r * 1.8, col, 0.38 * a);
  c.fillStyle = rgb(col, a);
  c.beginPath();
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x + 0.08 * r, y - 0.12 * r, x + 0.8 * r, y);
  c.quadraticCurveTo(x + 0.09 * r, y + 0.1 * r, x, y + r);
  c.quadraticCurveTo(x - 0.07 * r, y + 0.12 * r, x - 0.8 * r, y);
  c.quadraticCurveTo(x - 0.09 * r, y - 0.1 * r, x, y - r);
  c.fill();
}
function background(r) {
  let c = back;
  c.clearRect(0, 0, W, H);
  c.globalCompositeOperation = "lighter";
  glow(c, X - r, Y + 0.25 * r, r * 1.8, "10,55,121", 0.51);
  glow(c, X + r * 1.12, Y - r * 0.34, r * 1.7, "30,65,137", 0.41);
  for (let [x, y, s, a, k] of stars) {
    let v = (0.57 + 0.33 * Math.sin(a + t * 1.36)) * (0.35 + 0.65 * k);
    if (k > 0.986) star(c, x, y, s * 4 + 1, k > 0.992 ? ivory : ice, v);
    else {
      c.fillStyle = rgb(k > 0.7 ? white : "164,206,255", v);
      c.fillRect(x, y, s, s);
    }
  }
  for (let i = 0; i < 3; i++) {
    let a = ((t + 3.17 * i) % 9) / 1.7;
    if (a > 1) continue;
    let x = W * (0.33 + i * 0.36) - a * 0.48 * W,
      y = H * (0.12 + i * 0.22) + a * 0.21 * W,
      l = Math.min(130, W * 0.19);
    let g = c.createLinearGradient(x, y, x + l, y - l * 0.44);
    g.addColorStop(0, rgb(white, Math.sin(a * Math.PI) * 0.95));
    g.addColorStop(1, rgb(ice, 0));
    line(c, x, y, x + l, y - l * 0.44, g, 1);
    glow(c, x, y, 5, white, 0.68);
  }
  let u = clamp((t % 50) / 50);
  moon = [
    Math.max(25, X - r * 1.005 + R * 0.055 * Math.cos(t * 0.22)),
    Math.max(0.285 * H, Y - r * 0.868 + R * 0.034 * Math.sin(t * 0.24)),
  ];
  c.save();
  c.globalCompositeOperation = "source-over";
  c.translate(...moon);
  let mr = Math.max(11, r * 0.1);
  glow(c, 0, 0, mr * 1.7, ice, 0.23);
  c.beginPath();
  c.arc(0, 0, mr, 0, TAU);
  c.clip();
  if (textures[3]) c.drawImage(textures[3], -mr * 2.5 + mr * u, -mr, mr * 4, mr * 2);
  let sh = c.createRadialGradient(-mr * 0.63, mr * 0.4, 0, -mr * 0.61, mr * 0.44, 1.76 * mr);
  sh.addColorStop(0, "#030918");
  sh.addColorStop(0.61, "#05112afc");
  sh.addColorStop(0.83, "#17223b99");
  sh.addColorStop(1, "#f9e9d448");
  c.fillStyle = sh;
  c.fillRect(-mr, -mr, mr * 2, mr * 2);
  c.restore();
  // Atmospheric scattering just outside the limb.
  let g = c.createRadialGradient(X, Y, r * 0.98, X, Y, r * 1.45);
  for (let [p, a] of [
    [0, 1],
    [0.05, 0.79],
    [0.083, 0.44],
    [0.17, 0.21],
    [0.42, 0.08],
    [1, 0],
  ])
    g.addColorStop(p, rgb("33,136,255", a * (0.77 + power * 0.5)));
  c.fillStyle = g;
  c.fillRect(X - 1.45 * r, Y - 1.45 * r, r * 2.9, r * 2.9);
  glow(c, X + r * 0.35, Y - 0.76 * r, r * 1.45, ice, 0.32);
}
function orbit(c, r, near) {
  c.save();
  c.translate(X, Y);
  c.rotate(-0.226 + Math.sin(t * 0.15) * 0.025 + aim * 0.1);
  let A = r * (1.48 + power * 0.11),
    B = r * (0.343 + power * 0.11),
    start = near ? 0 : Math.PI;
  c.globalCompositeOperation = "lighter";
  function ellipse(a, b, clr, w) {
    c.strokeStyle = clr;
    c.lineWidth = w;
    c.beginPath();
    c.ellipse(0, 0, a, b, 0, start, start + Math.PI);
    c.stroke();
  }
  ellipse(A, B, rgb(gold, 0.72 + power * 0.2), 1.1);
  ellipse(A * 1.047, B * 1.15, rgb(ivory, 0.25), 0.5);
  ellipse(A * 0.968, B * 0.91, rgb(ice, 0.61), 0.92);
  ellipse(A, B, rgb(gold, 0.1), 6);
  orbitLights(c, A, B, near);
  for (let i = 0; i < 365; i++) {
    const v = (i * TAU) / 365 + t * 0.009,
      si = Math.sin(v),
      co = Math.cos(v);
    if (si >= 0 !== near) continue;
    let l = i % 5 ? 2.1 : i % 15 ? 4.5 : 8.5,
      p = i < progress * 365;
    line(
      c,
      A * co,
      B * si,
      (A + l) * co,
      (B + l) * si,
      rgb(p ? ivory : gold, (p ? 0.96 : 0.58) * (i % 5 ? 0.65 : 1)),
      p ? 1 : 0.8,
    );
  }
  for (let i = 0; i < 7; i++) {
    let v = (i * TAU) / 7 + 0.91 + t * (0.032 + power * 0.32),
      si = Math.sin(v);
    if (si >= 0 !== near) continue;
    let x = A * Math.cos(v),
      y = B * si;
    glow(c, x, y, 10, gold, 0.7);
    dot(c, x, y, i % 3 ? 1.5 : 2.5, "#fff3d2");
    if (i % 3 === 0) star(c, x, y, 8, ivory);
  }
  c.restore();
}
function satellite(r) {
  const c = front,
    a = t * 0.095 - 0.84;
  let x = X + 1.18 * r * Math.cos(a),
    y = Y + 1.1 * r * Math.sin(a);
  if (Math.hypot(x - X, y - Y) < r * 1.06) {
    x = X + 1.15 * r * Math.cos(a);
    y = Y + 1.15 * r * Math.sin(a);
  }
  x = clamp(x, 29, W - 29);
  y = clamp(y, H * 0.29, H * 0.725);
  sat = [x, y];
  c.save();
  c.translate(x, y);
  c.rotate(0.45 + Math.sin(a) * 0.24);
  c.scale(clamp(r / 196, 0.78, 1.28), clamp(r / 196, 0.78, 1.28));
  line(c, -21, 0, 21, 0, "#bbcadd", 2);
  for (let i of [-1, 1]) {
    c.save();
    c.scale(i, 1);
    c.fillStyle = "#173767";
    c.strokeStyle = "#8cb9e4";
    c.lineWidth = 0.8;
    c.fillRect(7, -5, 15, 10);
    c.strokeRect(7, -5, 15, 10);
    for (let m = 11; m < 22; m += 4) line(c, m, -5, m, 5, "#6592c6", 0.6);
    line(c, 7, 0, 22, 0, "#b3d5ef", 0.6);
    c.restore();
  }
  c.fillStyle = "#d9ae65";
  c.fillRect(-4, -7, 8, 13);
  c.fillStyle = "#fae7c6";
  c.fillRect(-5, -7, 5, 13);
  line(c, 0, 6, 0, 12, "#eee");
  star(c, 0, 11, 3 + 4 * (0.5 + 0.5 * Math.cos(11 * t)), ivory);
  c.restore();
}
function flare(c, x, y, r, h) {
  c.save();
  c.globalCompositeOperation = "lighter";
  glow(c, x, y, r * 1.55, gold, h * 0.37);
  glow(c, x, y, r * 0.53, "255,143,47", 0.69 * h);
  glow(c, x, y, r * 0.216, ivory, h);
  glow(c, x, y, r * 1.7, gold, 0.55 * h, 0.018);
  glow(c, x, y, r * 0.63, white, 0.92 * h, 0.021);
  glow(c, x, y, r * 0.08, white, h);
  star(c, x, y, r * 0.071, white, h);
  for (let [v, k] of [
    [0.5, 0.038],
    [0.86, 0.059],
    [1.58, 0.14],
    [1.63, 0.06],
  ])
    glow(c, x + (X - x) * v, y + (Y - y) * v, k * r, v > 1 ? ice : gold, h * 0.14);
  c.restore();
}
function wave(x, y, color = gold) {
  waves.push({ x, y, c: color, t });
}
function burst(x, y, n = 84, col = gold, force = 1) {
  for (let i = 0; i < n; i++) {
    let a = rand(0, TAU),
      v = rand(0.09, 1) * R * force;
    sparks.push({
      x,
      y,
      dx: Math.cos(a) * v,
      dy: Math.sin(a) * v,
      life: rand(0.55, 1.7),
      t,
      c: i % 5 ? col : white,
      w: rand(0.7, 2.3),
    });
  }
  if (sparks.length > 870) sparks.splice(0, sparks.length - 870);
}
function fireworks(x, y) {
  let col = pick([gold, ivory, ice, "243,135,188", "141,255,226"]);
  chrysanthemum(x, y, col);
  tone(140, 0.22, 0.09, 37);
}
function fxDraw(r) {
  let c = front;
  c.globalCompositeOperation = "lighter";
  for (let w of waves) {
    let a = (t - w.t) / 1.44;
    if (a >= 1) continue;
    let rr = R * 2.2 * (1 - (1 - a) ** 3);
    c.strokeStyle = rgb(w.c, 0.85 * (1 - a) ** 3);
    c.lineWidth = 1 + a * 6;
    c.beginPath();
    c.arc(w.x, w.y, rr, 0, TAU);
    c.stroke();
  }
  waves = waves.filter((w) => t - w.t < 1.44);
  sparks = sparks.filter((p) => t - p.t < p.life);
  for (let p of sparks) {
    let a = t - p.t,
      f = 1 - a / p.life,
      v = 1 - Math.exp(-a * 2.4),
      u = 1 - Math.exp(-Math.max(0, a - 0.039) * 2.4);
    line(
      c,
      p.x + p.dx * u,
      p.y + p.dy * u + a * a * 42,
      p.x + p.dx * v,
      p.y + p.dy * v + a * a * 42 + a * 2,
      rgb(p.c, f * 0.95),
      p.w,
    );
  }
  if (power > 0) {
    for (let i = 0; i < 240; i++) {
      let q = (t * 0.55 + i * 0.617) % 1,
        a = i * 2.39996 + q * q * 1.82,
        tg = r * (1 + 2 * (1 - q) ** 2);
      let x = X + Math.cos(a) * tg,
        y = Y + Math.sin(a) * tg;
      line(
        c,
        x,
        y,
        x + Math.cos(a - 0.7) * q * 18,
        y + Math.sin(a - 0.7) * q * 18,
        rgb(i % 3 ? gold : ice, power * q),
        1.35,
      );
    }
    for (let i = 0; i < 3; i++) {
      c.save();
      c.translate(X, Y);
      c.rotate((i * TAU) / 3 + t * (0.4 + power));
      c.beginPath();
      c.arc(0, 0, r * 1.082, 0, 1.84);
      c.strokeStyle = rgb(ivory, power * 0.86);
      c.lineWidth = 2.6;
      c.stroke();
      c.restore();
    }
    let a = -1.57 + aim;
    star(c, X + Math.cos(a) * r * 1.082, Y + Math.sin(a) * r * 1.082, 17, ivory);
  }
  if (mode === "dawn" && age > 0.22 && age < 3) {
    let f = age - 0.22;
    for (let i = 0; i < 210; i++) {
      let a = i * 2.39996 + 0.17 * f,
        rad = R * (((i * 1.3113) % 1) * 0.37 + f * (0.31 + ((i * 0.618033) % 2)));
      line(
        c,
        X + Math.cos(a) * rad,
        Y + Math.sin(a) * rad,
        X + Math.cos(a) * rad * 1.19,
        Y + Math.sin(a) * rad * 1.19,
        rgb(i % 2 ? gold : ice, 0.86 * clamp(1 - f * 0.49)),
        1.55,
      );
    }
    for (let i = 0; i < 4; i++) {
      let a = (f - i * 0.14) / 1.65;
      if (a < 0 || a > 1) continue;
      c.beginPath();
      c.ellipse(X, Y, r * (0.75 + a * 3), r * (0.75 + a * 2.55), 0, 0, TAU);
      c.strokeStyle = rgb(ivory, (1 - a) ** 3);
      c.lineWidth = 2 + (1 - a) * 4;
      c.stroke();
    }
  }
  if (flash > 0) glow(c, X, Y - r * 0.63, Math.max(W, H) * 1.25, ivory, flash);
  c.globalCompositeOperation = "source-over";
}
let sound = false,
  ac;
function tone(f, d, v = 0.06, to = f, delay = 0) {
  if (!sound || !ac) return;
  let o = ac.createOscillator(),
    gain = ac.createGain(),
    s = ac.currentTime + delay;
  o.frequency.setValueAtTime(f, s);
  o.frequency.exponentialRampToValueAtTime(to, s + d);
  gain.gain.setValueAtTime(0.0001, s);
  gain.gain.exponentialRampToValueAtTime(v, s + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, s + d);
  o.connect(gain).connect(ac.destination);
  o.start(s);
  o.stop(s + d + 0.01);
}
function toggleSound() {
  if (!sound) {
    try {
      ac ??= new (window.AudioContext || window.webkitAudioContext)();
      ac.resume();
    } catch {
      $("effects").textContent = "此设备不支持音效";
      return;
    }
  } else ac?.suspend();
  sound = !sound;
  $("effects").textContent = sound ? "游戏音效已开启" : "游戏音效已关闭";
  $("effects").setAttribute("aria-pressed", String(sound));
  if (sound) tone(880, 0.52);
}
function note(id, str, len) {
  clearTimeout(timers[id]);
  let e = $(id);
  e.textContent = str;
  e.style.opacity = str ? 1 : 0;
  timers[id] = setTimeout(() => (e.style.opacity = 0), len);
}
const toast = (s, d = 2200) => note("msg", s, d);
let shown = "";
function clock(str) {
  if (shown === str) return;
  shown = str;
  if (str === "2027") {
    $("time").setAttribute("aria-label", str);
    $("time").className = "year";
    $("time").textContent = str;
    return;
  }
  let d = [
    "M5 20Q5 3 20 3T35 20V44Q35 61 20 61T5 44Z",
    "M11 12L22 3V61",
    "M4 17Q5 3 20 3Q35 3 35 17Q35 25 25 35L4 60H36",
    "M5 13Q9 3 21 3Q35 3 35 17Q35 31 19 31Q36 31 36 46Q36 61 20 61Q6 61 4 49",
    "",
    "M34 4H9L6 31Q10 25 20 25Q35 25 35 42Q35 61 20 61Q7 61 4 49",
    "M33 11Q29 3 20 3Q4 3 4 33Q4 61 20 61Q35 61 35 43Q35 25 20 25Q5 25 5 43",
    "M4 4H36L12 60",
    "M20 31C0 31 0 3 20 3S40 31 20 31C-2 31-2 61 20 61S42 31 20 31",
    "M7 53Q11 61 20 61Q36 61 36 31Q36 3 20 3Q5 3 5 21Q5 39 20 39Q35 39 35 21",
  ];
  $("time").className = "";
  $("time").setAttribute("aria-label", str);
  let x = 0,
    out = "";
  for (let ch of str) {
    out +=
      '<g transform="translate(' +
      x +
      ',0)">' +
      (ch === ":"
        ? '<circle cx="11" cy="22" r="2.25" fill="currentColor" stroke="none"/><circle cx="11" cy="47" r="2.25" fill="currentColor" stroke="none"/>'
        : '<path d="' + d[+ch] + '"/>') +
      "</g>";
    x += ch === ":" ? 23 : 45;
  }
  $("time").innerHTML =
    '<svg viewBox="0 0 ' +
    (x - 5) +
    ' 65" stroke-width="2.55" style="stroke-width:2.55">' +
    out +
    "</svg>";
}
function setMode(m) {
  mode = stage.dataset.mode = m;
  age = 0;
  grip = null;
  $("guide").hidden = !["intro", "idle", "push"].includes(m);
  $("result").hidden = m !== "save";
  $("skillBox").hidden = m !== "ready";
  $("bless").hidden = m !== "explore";
  $("dock").hidden = m !== "explore";
  $("top").style.opacity = m === "save" ? ".35" : 1;
  $("line").hidden = m !== "push";
  if (m === "push") {
    clock("23:59:59");
    $("line").textContent = "正在唤醒地球";
    $("hint").textContent = "继续滑动";
    tone(1210, 0.75);
  }
  if (m === "save") {
    toast("");
    wave(X, Y);
    burst(X, Y, 148, gold, 1.65);
    tone(392, 0.84, 0.085, 784);
  }
  if (m === "ready") {
    $("skillLabel").textContent = "长按蓄力，点亮 2027";
  }
  if (m === "dawn") {
    greetingSeen = false;
    toast("");
    power = 1;
    charging = false;
    velocity = 0;
    clock("00:00:00");
    $("date").textContent = "2027 . 01 . 01";
    tone(98, 2, 0.35, 30, 0.24);
    tone(230, 1.6, 0.1, 930, 0.28);
    tone(1750, 2.5, 0.046, 360, 0.3);
    navigator.vibrate?.([26, 70, 65]);
  }
  if (m === "explore") {
    welcomePlayer();
  }
}
let nextFire = 0;
function update(dt) {
  let prev = age;
  age += dt;
  t += dt;
  if (mode === "intro") {
    clock("23:59:5" + (6 + Math.min(3, Math.floor(age / 0.78))));
    lon -= dt * 0.013;
    if (age > 2.35) setMode("idle");
  } else if (mode === "push") {
    progress = Math.min(1, progress + dt * (0.23 + Math.abs(velocity) * 0.3));
    scan = -1.55 + 3.1 * progress;
    $("hint").textContent = "2026　·　" + Math.round(progress * 365) + " / 365";
    if (progress >= 1 && age > 1.9) {
      progress = 1;
      scan = 3;
      setMode("save");
    }
  } else if (mode === "save") {
    size = 1 - 0.1 * Math.sin((Math.PI * age) / 3.5);
    if (prev < 1.5 && age >= 1.5) toast("又坚持了一年，辛苦啦");
    if (age >= 3.5) {
      size = 1;
      setMode("ready");
    }
  } else if (mode === "ready") {
    let old = power;
    power = clamp(power + dt * (charging ? 0.81 : -1.95));
    size = 1 - power * 0.138;
    if (charging) {
      $("skillLabel").textContent =
        power >= 1 ? "松开，迎接 2027" : "蓄力 " + Math.round(power * 100) + "%　·　左右瞄准";
      if (old < 1 && power === 1) {
        tone(988, 0.64, 0.09);
        navigator.vibrate?.(25);
      }
    }
    $("skill").style.setProperty("--load", power * 100 + "%");
  } else if (mode === "dawn") {
    power = 1 - smooth((age - 0.22) / 0.55);
    sun = smooth((age - 0.25) / 2.9);
    size = 0.862 + 0.41 * smooth((age - 0.22) / 0.76) - 0.32 * smooth((age - 1) / 2.35);
    flash = 1.1 * Math.exp(-(((age - 0.47) / 0.245) ** 2));
    if (prev < 0.28 && age >= 0.28) {
      burst(X, Y, 275, ivory, 2.85);
      wave(X, Y);
    }
    if (prev < 1.32 && age >= 1.32) {
      $("date").textContent = "元旦快乐";
      clock("2027");
    }
    if (prev < 3.65 && age >= 3.65) {
      $("bless").hidden = false;
    }
    if (age > 7.2) {
      size = 0.952;
      setMode("explore");
    }
  } else if (mode === "explore") {
    size += (zoom - size) * (1 - Math.exp(-dt * 12));
    lon -= dt * 0.005;
    aim *= Math.exp(-dt * 0.8);
  }
  if (((mode === "dawn" && age > 2) || (mode === "explore" && age < 3)) && nextFire < t) {
    fireworks(X + rand(-0.43, 0.43) * Math.min(W, 2.9 * R), Y - rand(-0.63, 1.29) * R);
    nextFire = t + rand(0.38, 0.72);
  }
  if (!grip && !pinch) {
    lon += velocity * dt;
    velocity *= Math.exp(-dt * 3.9);
    if (Math.abs(velocity) < 0.001) velocity = 0;
  }
  if (mode === "save" || mode === "ready" || mode === "dawn") lon -= dt * (0.009 + power * 0.125);
}
function paint() {
  let r = R * size;
  front.clearRect(0, 0, W, H);
  background(r);
  halo(r);
  orbit(back, r, false);
  let a =
      0.62 * (1 - sun) + aim * Math.max(power, sun * 0.78, mode === "dawn" ? 1 - sun * 0.22 : 0),
    x = X + Math.sin(a) * r,
    y = Y - Math.cos(a) * r * (0.999 + sun * 0.063);
  glow(back, x, y, r * (1.11 + sun * 0.72), gold, 0.52 + sun * 0.42 + power * 0.64);
  let z = r * 2.02;
  planet.style.width = z + "px";
  planet.style.height = z + "px";
  planet.style.transform = "translate3d(" + (X - z / 2) + "px," + (Y - z / 2) + "px,0)";
  if (
    (!software && (mode !== "idle" || t - lastGl > 0.065)) ||
    t - lastGl > (grip || mode === "dawn" || mode === "push" ? 0.043 : 0.09)
  ) {
    const args = [
      lon,
      lat,
      t,
      sun,
      scan,
      power,
      flash,
      aim * Math.max(power, sun * 0.78, mode === "dawn" ? 1 - sun * 0.22 : 0),
    ];
    try {
      renderPlanet(...args);
    } catch (error) {
      if (software) throw error;
      useCanvas();
      renderPlanet(...args);
    }
    lastGl = t;
  }
  flare(
    front,
    x,
    y,
    r * (0.85 + power * 0.18 + sun * 0.37 + flash * 0.74),
    0.88 + power * 0.12 + sun * 0.12 + flash,
  );
  orbit(front, r, true);
  satellite(r);
  effects(r, x, y);
  if (mode === "save") {
    for (let i = 0; i < 365; i++) {
      let p = smooth((age - (i / 365) * 0.85) / 1.42),
        a = i * 2.4 + p * 4,
        b = r * (1.3 - 1.23 * p);
      dot(front, X + Math.cos(a) * b, Y + Math.sin(a) * b, 1.35, rgb(ivory, 1 - p * 0.85));
    }
    let k = smooth((age - 0.45) / 1.3) * (1 - smooth((age - 2.96) / 0.53));
    front.save();
    front.translate(X, Y);
    front.scale(k, k);
    glow(front, 0, 0, r * 1.22, gold, 0.76);
    medallion(front, r);
    front.rotate(age * 0.93);
    for (let i = 0; i < 4; i++) {
      front.rotate(Math.PI / 2);
      front.beginPath();
      front.arc(0, 0, r * 0.43, 0.1, 1.47);
      front.strokeStyle = "#ffeab0";
      front.lineWidth = 1.7;
      front.stroke();
      star(front, r * 0.43, 0, 9, ivory);
    }
    front.restore();
  }
  if (mode === "explore") drawSpots(r);
  drawPetals();
  fxDraw(r);
}
function loop(ms) {
  let dt = Math.min(0.15, (ms - last) / 1000);
  last = ms;
  if (!dialogOpen() && !document.hidden && dt >= 1 / 90) {
    update(dt);
    paint();
  } else if (dt < 1 / 90) {
    last -= dt * 1000;
  }
  requestAnimationFrame(loop);
}
function getPt(e) {
  return [e.clientX, e.clientY];
}
function begin(e) {
  if (!playing) return;
  if (mode === "explore" && zoomBegin(e)) return;
  if (e.button > 0 || grip || dialogOpen() || e.target.closest("header,#dock")) return;
  const [x, y] = getPt(e),
    skill = e.target.closest("#skill");
  if (mode === "ready" && skill) {
    charging = true;
    aim = 0;
    toast("");
    tone(100, 1.36, 0.11, 730);
  } else if (!["intro", "idle", "push", "explore", "ready"].includes(mode)) return;
  grip = {
    id: e.pointerId,
    x,
    y,
    ox: x,
    oy: y,
    t,
    ts: t,
    s: 0,
    skill: !!skill,
    btn: e.target.closest("#track"),
  };
  stage.setPointerCapture(e.pointerId);
}
function move(e) {
  if (mode === "explore" && zoomMove(e)) return;
  let g = grip;
  if (!g || g.id !== e.pointerId) return;
  let [x, y] = getPt(e),
    dx = x - g.x,
    dy = y - g.y;
  if (g.skill) {
    aim = clamp((x - g.ox) / R, -0.76, 0.76);
    return;
  }
  g.s += Math.hypot(dx, dy);
  if (g.s > 5) {
    if (mode === "intro" || mode === "idle") {
      setMode("push");
      grip = g;
    }
    let d = ((dx / R) * 0.154) / size;
    lon -= d;
    lat = clamp(lat + (dy / R) * 0.48, -1.22, 1.22);
    velocity = clamp(-d / Math.max(t - g.ts, 0.017), -0.44, 0.44);
    if (mode === "push") {
      progress = clamp(progress + (Math.abs(dx) / R) * 0.68 + (Math.abs(dy) / R) * 0.25);
      spin += Math.abs(dx);
      if (dx < 0 && spin < R * 0.25) toast("往回看一眼，再继续向前。", 1300);
    }
    if (g.s > 3.7 * R && g.s < 4.6 * R) toast("转慢一点，其他玩家要晕啦");
    if (Math.random() < 0.45) burst(x, y, 3, ice, 0.1);
  }
  g.x = x;
  g.y = y;
  g.ts = t;
}
function release(e) {
  if (mode === "explore" && zoomEnd(e)) return;
  let g = grip;
  if (!g || g.id !== e.pointerId) return;
  grip = null;
  if (g.skill) {
    charging = false;
    if (power >= 0.97 && e.type === "pointerup") {
      setMode("dawn");
    } else $("skillLabel").textContent = "再按久一点，蓄满后松开";
    return;
  }
  if (e.type !== "pointerup" || g.s > 7) return;
  let x = g.x,
    y = g.y;
  velocity = 0;
  if (mode === "explore") explore(x, y, t - g.t);
  else if (g.btn && (mode === "idle" || mode === "intro")) {
    setMode("push");
    progress = 0.22;
    velocity = -0.4;
  } else if (mode === "ready") toast("按住下方发光的技能，蓄满后松手");
  else {
    wave(x, y, ice);
    clicks = clicks.filter((n) => t - n < 1.5);
    clicks.push(t);
    toast(clicks.length >= 3 ? "请勿拍打服务器" : "试试左右滑动地球");
  }
}
stage.onpointerdown = begin;
stage.onpointermove = move;
stage.onpointerup = stage.onpointercancel = stage.onlostpointercapture = release;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    charging = false;
    grip = null;
    if (mode === "ready") $("skillLabel").textContent = "长按蓄力，点亮 2027";
  }
});
stage.oncontextmenu = (e) => e.preventDefault();
document.onkeydown = (e) => {
  if (!playing || dialogOpen() || e.repeat || (e.target.closest("button") && e.key === "Enter"))
    return;
  if (e.key === " " || e.key.startsWith("Arrow") || e.key === "Enter") {
    e.preventDefault();
    if (mode === "idle" || mode === "intro") {
      setMode("push");
      progress = 0.27;
      velocity = -0.34;
    } else if (mode === "ready" && e.key === " ") {
      charging = true;
      tone(100, 1.34, 0.11, 730);
    } else if (mode === "explore") fireworks(X, Y);
  }
};
document.onkeyup = (e) => {
  if (e.key === " " && mode === "ready" && charging) {
    charging = false;
    if (power >= 0.96) setMode("dawn");
    else $("skillLabel").textContent = "长按蓄力，点亮 2027";
  }
};
$("again").onclick = () => {
  toast("");
  aim = 0;
  lat = 0.47;
  lon = 0.334;
  velocity = 0;
  size = 1;
  progress = sun = power = flash = spin = 0;
  scan = 3;
  special = -1;
  started = -12;
  pinch = null;
  zoom = 0.952;
  charging = false;
  touches.clear();
  flowers = [];
  sparks = [];
  waves = [];
  card = null;
  found.clear();
  $("count").textContent = "0 / 7";
  $("giftLabel").textContent = "抽新年天赋";
  $("date").textContent = "2026 . 12 . 31";
  $("hint").textContent = "滑动地球，迎接 2027";
  setMode("intro");
};
let playing = false;
const scriptsReady = new Promise((done) => {
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", done, { once: true });
  else done();
});
Promise.all([loaded, scriptsReady])
  .then(async () => {
    if (!textures[0] && window.earthHD) {
      textures[0] = await readMap("assets/textures/2k_earth_daymap.jpg", 5000);
    }
    if (!textures[0]) throw Error("Earth day map unavailable");
    startPlanet();
    resize();
    if (!R) throw Error("Empty viewport");
    // A swipe against uninitialized geometry corrupts longitude.
    planet.classList.remove("poster");
    paint();
    playing = true;
    requestAnimationFrame(loop);
    setTimeout(enhancePlanet, 450);
  })
  .catch((error) => {
    planet.removeAttribute("style");
    planet.classList.add("poster");
    $("line").hidden = false;
    $("line").textContent = "轻触这里重新连接";
    $("hint").textContent = "重新加载";
    $("guide").style.pointerEvents = "auto";
    $("guide").onclick = () => location.reload();
    console.error(error);
  });

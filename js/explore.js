// Seeded star nurseries; generated once per screen size, no full-screen per-frame noise.
function makeSky() {
  const el = $("nebula"),
    c = el.getContext("2d"),
    scale = Math.min(1.25, 990 / Math.max(W, H));
  const w = (el.width = (W * scale) | 0),
    h = (el.height = (H * scale) | 0),
    d = c.createImageData(w, h);
  let seed = 2027;
  function rnd() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const table = Float32Array.from({ length: 65536 }, rnd);
  function noise(x, y) {
    x += 512;
    y += 512;
    let i = Math.floor(x),
      j = Math.floor(y),
      a = x - i,
      b = y - j;
    a = a * a * (3 - 2 * a);
    b = b * b * (3 - 2 * b);
    let k = (i + (j << 8)) & 65535;
    return (
      (table[k] * (1 - a) + table[(k + 1) & 65535] * a) * (1 - b) +
      (table[(k + 256) & 65535] * (1 - a) + table[(k + 257) & 65535] * a) * b
    );
  }
  function fbm(x, y, n) {
    let sum = 0,
      p = 0.54;
    while (n--) {
      sum += p * noise(x, y);
      let z = x;
      x = 1.72 * x - 1.21 * y;
      y = 1.21 * z + 1.72 * y;
      p *= 0.51;
    }
    return sum;
  }
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      let x = i / w - 0.5,
        y = j / h - 0.5,
        m = x * 3 - y * 0.6,
        n = y * 5 + x * 1.74;
      let a = fbm(m + 32, n * 1.5, 5),
        b = fbm(n * 1.4 - 3, m + 8, 5);
      let v = fbm(m * 2 + a * 3, n * 3.1 + b * 2, 8);
      let q = n + 0.32 * (a - 0.5) + 0.34 * Math.sin(m * 2.2) - 0.13,
        s = Math.exp(-q * q * 2.8) + 0.28 * Math.exp(-q * q * 0.68);
      let f = Math.pow(Math.max(0, (v - 0.31) * 2.52), 2.18) * s * (0.86 + rnd() * 0.24);
      let r = 0.5 + 0.5 * Math.cos(m * 3.1 + v * 4),
        l = 0.5 + 0.5 * Math.sin(n * 1.2 + m * 5);
      d.data[k++] = f * (12 + r * 25 + l * 4);
      d.data[k++] = f * (29 + l * 44);
      d.data[k++] = f * (57 + r * 46 + l * 28);
      d.data[k++] = 255;
    }
  c.putImageData(d, 0, 0);
  for (let i = 0; i < (w * h) / 40; i++) {
    let x = rnd(),
      y = 0.49 - (x - 0.5) * 0.376 + (rnd() + rnd() + rnd() - 1.5) * 0.23,
      l = rnd();
    c.fillStyle = rgb(l > 0.88 ? ivory : "171,204,255", 0.12 + 0.45 * rnd());
    c.fillRect(x * w, y * h, l * 0.94 + 0.15, l * 0.94 + 0.15);
  }
}
function orbitLights(c, A, B, near) {
  const phase = near ? 0 : Math.PI;
  for (let i = 0; i < 3; i++) {
    let a = (t * (0.21 + 0.5 * power) + i * 2.12 + 0.91) % TAU;
    for (let j = 0; j < 30; j++) {
      let u = (a - j * 0.014 + TAU) % TAU;
      if (u < phase || u > phase + Math.PI) continue;
      let x = A * Math.cos(u),
        y = B * Math.sin(u),
        cc = i === 1 ? ice : gold;
      line(
        c,
        x,
        y,
        A * Math.cos(u - 0.015),
        B * Math.sin(u - 0.015),
        rgb(cc, 0.84 * (1 - j / 30) ** 2),
        2.2 - j * 0.059,
      );
      if (!j) {
        glow(c, x, y, 21, cc, 0.6);
        star(c, x, y, 6, white);
      }
    }
  }
}
function halo(r) {
  let c = back;
  c.save();
  c.translate(X, Y);
  c.globalCompositeOperation = "lighter";
  // Secondary inclined orbital planes and ion wakes.
  for (let j = 0; j < 3; j++) {
    c.save();
    c.rotate([-0.76, 0.42, -0.29][j] + aim * 0.14);
    let a = r * (1.46 + 0.118 * j),
      b = r * (0.53 + j * 0.055);
    c.beginPath();
    c.ellipse(0, 0, a, b, 0, 0, TAU);
    c.lineWidth = 0.65;
    c.strokeStyle = rgb(ice, 0.2 + power * 0.29);
    c.stroke();
    let angle = (j * 2.7 + 0.19 + t * (0.125 + power * 0.78)) % TAU;
    for (let i = 0; i < 21; i++) {
      let u = angle - i * 0.022,
        x = Math.cos(u) * a,
        y = Math.sin(u) * b;
      line(
        c,
        x,
        y,
        Math.cos(u - 0.023) * a,
        Math.sin(u - 0.023) * b,
        rgb(ice, 0.72 * (1 - i / 21) ** 2),
        1.5,
      );
      if (!i) {
        glow(c, x, y, 13, ice, 0.7);
        dot(c, x, y, 1.8, "white");
      }
    }
    c.restore();
  }
  c.rotate(t * 0.022);
  for (let j = 0; j < 12; j++) {
    c.rotate(TAU / 12);
    c.beginPath();
    c.arc(0, 0, r * (1.093 + (j % 3) * 0.012), 0, 0.31);
    c.strokeStyle = rgb(ice, 0.25 + 0.44 * power);
    c.lineWidth = j % 3 === 1 ? 0.5 : 1;
    c.stroke();
    for (let k = 0; k < 7; k++) {
      let a = 0.33 + k * 0.017,
        x = Math.sin(a),
        y = Math.cos(a);
      line(c, y * r * 1.1, x * r * 1.1, y * (r * 1.1 + 3), x * (r * 1.1 + 3), rgb(ice, 0.47), 1);
    }
  }
  c.restore();
}
function effects(r, sx, sy) {
  let c = front;
  c.save();
  c.globalCompositeOperation = "lighter";
  if (mode === "ready" || mode === "dawn") {
    let p = power;
    if (p > 0.01) {
      c.translate(X, Y);
      for (let k = 0; k < 2; k++) {
        c.save();
        c.rotate(t * (k ? -0.48 : 0.48));
        let col = k ? ice : gold;
        for (let j = 0; j < 8; j++) {
          c.rotate(Math.PI / 4);
          let a = r * (1.07 + (1 - p) * 0.54 + 0.097 * k);
          for (let i = 0; i < 3; i++) {
            c.beginPath();
            c.arc(0, 0, a + i * 2, 0.12, 0.7);
            c.lineWidth = i === 1 ? 2 : 0.65;
            c.strokeStyle = rgb(col, p * (0.37 + 0.28 * i));
            c.stroke();
          }
          c.beginPath();
          c.moveTo(a - 7, 0);
          c.lineTo(a, 4);
          c.lineTo(a + 9, 0);
          c.lineTo(a, -4);
          c.closePath();
          c.strokeStyle = rgb(ivory, p);
          c.stroke();
        }
        c.restore();
      }
      c.translate(-X, -Y);
      if (charging)
        for (let j = 0; j < 5; j++) {
          const b = (j * TAU) / 5 + t * 0.32;
          let x = X + r * 1.03 * Math.cos(b),
            y = Y + r * 1.03 * Math.sin(b);
          c.beginPath();
          c.moveTo(x, y);
          c.bezierCurveTo(
            X + r * 1.72 * Math.cos(b + 0.63),
            Y + r * 1.72 * Math.sin(b + 0.63),
            sx + Math.sin(b) * r * 0.58,
            sy + Math.cos(b) * r * 0.73,
            sx,
            sy,
          );
          c.strokeStyle = rgb(j % 2 ? ice : gold, p * 0.53);
          c.lineWidth = 1.1;
          c.stroke();
          glow(c, x, y, 16, j % 2 ? ice : gold, p * 0.91);
        }
    }
  }
  if (mode === "dawn" && age > 0.23) {
    let q = age - 0.23,
      v = smooth(q / 0.64) * (1 - smooth((q - 1.35) / 2.7));
    // radial shafts through the upper cloud deck
    c.save();
    c.translate(sx, sy);
    for (let i = 0; i < 48; i++) {
      let a = i * 2.399 + t * 0.07,
        len = r * (0.33 + 1.63 * ((i * 0.712) % 1)),
        w = 0.006 + 0.063 * ((i * 0.334) % 1);
      let g = c.createLinearGradient(0, 0, len * Math.cos(a), len * Math.sin(a));
      g.addColorStop(0, rgb(ivory, v * 0.47));
      g.addColorStop(1, rgb(gold, 0));
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(len * Math.cos(a - w), len * Math.sin(a - w));
      c.lineTo(len * Math.cos(a + w), len * Math.sin(a + w));
      c.fill();
    }
    c.restore();
    let a = smooth(q / 1.78),
      y = Y + r * (a * 2.22 - 1.05),
      ww = Math.sqrt(Math.max(0, r * r - (Y - y) ** 2));
    if (ww > 0) {
      glow(c, X, y, ww * 1.52, ivory, 0.84, 0.035);
      glow(c, X, y, ww * 1.5, gold, 0.42, 0.15);
      star(c, X - ww, y, 11, white);
      star(c, X + ww, y, 11, white);
    }
    for (let j = 0; j < 90; j++) {
      let u = (q * 0.36 + j * 0.634) % 1;
      let x = W * ((0.213 * j + 0.037 * Math.sin(t + j)) % 1);
      let y = H * (1 - u);
      dot(
        c,
        x,
        y,
        0.6 + 1.38 * ((j * 0.342) % 1),
        rgb(j % 2 ? gold : ivory, (0.6 + 0.27 * Math.sin(j + t * 3)) * v),
      );
    }
  }
  if (mode === "explore") explorationEffects(r);
  c.restore();
}
function openPanel(label, title, body, action = "继续探索", handler = () => modal.close()) {
  article.innerHTML =
    '<div class="rule">' +
    label +
    "</div><h1>" +
    title +
    "</h1>" +
    body +
    (action ? '<button id="actionBtn" class="action">' + action + "</button>" : "");
  if (!modal.open) modal.showModal();
  if (action) $("actionBtn").onclick = handler;
  modal.scrollTop = 0;
}
$("close").onclick = () => modal.close();
modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    let box = modal.getBoundingClientRect();
    if (
      e.clientX < box.left ||
      e.clientX > box.right ||
      e.clientY < box.top ||
      e.clientY > box.bottom
    )
      modal.close();
  }
});
$("help").onclick = () => {
  openPanel(
    "EARTH ONLINE",
    "玩法说明",
    '<p class="list">01　横向滑动地球，点亮一圈刻度。<br>02　按住太阳按钮，左右拖动瞄准。<br>03　蓄力满后松手，迎接 2027。</p><p class="list">跨年后，双指缩放地球，点星光、月亮和卫星寻找彩蛋。轻点夜空放烟花，长按星空还有惊喜。</p><button id="effects" class="option" aria-pressed="' +
      sound +
      '">游戏音效' +
      (sound ? "已开启" : "已关闭") +
      '</button><details><summary>素材署名</summary><small>地球、云层、银河与月球贴图来自<br><a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener">Solar System Scope</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a><br>经实时着色、投影与光照处理</small></details>',
    "回到游戏",
  );
  $("effects").onclick = toggleSound;
};
const eggs = [
  ["极光之约", "触碰北方的青色星光", "把今晚的极光，借给明天赶路的你。"],
  ["万家灯火", "点亮地球上的金色星光", "这颗星球上有很多盏灯，愿总有一盏为你而留。"],
  ["捕获流星", "接住右上方的流星", "把愿望留在心里。流星愿意等你。"],
  ["月球来信", "找一找左上角的月亮", "月亮绕了这么远的路，托我告诉你，慢一点也没关系。"],
  ["同频共振", "找到卫星，调到新年的频率", "即使宇宙充满噪声，也愿你听见所有善意的信号。"],
  ["引力异常", "长按地球外的星空一秒", "让黑洞吞掉去年的烦恼，给好事腾点位置。"],
  ["未知星体", "集齐六颗星，轻触地心", "在这么大的宇宙里，偏偏我们在同一颗星球上相遇。"],
];
let special = -1,
  started = -12,
  hole = [],
  card = null;
function drawSpots(r) {
  let c = front,
    u = Math.sin(t * 0.7) * 0.14;
  spots = [
    [X - r * 0.24, Y - r * 0.64],
    [X + r * (0.39 + 0.2 * Math.sin(lon * TAU)), Y + r * 0.38],
    [Math.min(W - 27, X + r * (0.93 - u)), Math.max(H * 0.28, Y - r * (0.96 - u * 0.6))],
    moon,
    sat,
  ];
  if (found.size >= 6) spots[6] = [X, Y];
  c.save();
  c.globalCompositeOperation = "lighter";
  spots.forEach(([x, y], i) => {
    let a = found.has(i) ? 0.19 : 0.78 + 0.2 * Math.sin(t * 3 + i),
      color = i === 0 ? "69,255,201" : i === 1 ? gold : i === 6 ? "243,184,255" : ice;
    if (i === 2) {
      let g = c.createLinearGradient(x, y, x + 62, y - 42);
      g.addColorStop(0, rgb(ivory, 0.94));
      g.addColorStop(1, rgb(ice, 0));
      line(c, x, y, x + 62, y - 42, g, 1.4);
    }
    if (i <= 2 || i === 6) {
      glow(c, x, y, i === 6 ? 44 : 23, color, a * 0.77);
      star(c, x, y, i === 6 ? 24 : 12, color, a);
      star(c, x, y, 7, white);
    }
    if (!found.has(i)) {
      c.strokeStyle = rgb(color, a * 0.72);
      c.lineWidth = 1;
      c.beginPath();
      c.arc(x, y, (i >= 3 ? 23 : 14) + 3 * Math.cos(t * 3 + i), 0, TAU);
      c.stroke();
    }
  });
  c.restore();
}
function explorationEffects(r) {
  let a = t - started;
  if (a > 5) return;
  let fade = smooth(a / 0.47) * (1 - smooth((a - 2.2) / 2.8)),
    c = front;
  if (special === 0) {
    for (let j = 0; j < 155; j++) {
      let v = j / 155,
        x = X + (v - 0.5) * r * 2.55,
        y =
          Y -
          r *
            (0.78 +
              0.14 * Math.sin(7 * v + t) +
              0.046 * Math.sin(29 * v - t * 1.4) -
              0.49 * (v - 0.5) ** 2);
      let h = r * (0.28 + 0.09 * Math.sin(15 * v) + 0.05 * Math.sin(j * 11 + t));
      const g = c.createLinearGradient(x, y, x, y - h);
      g.addColorStop(0, "#2affbc00");
      g.addColorStop(0.17, rgb("29,251,168", 0.31 * fade));
      g.addColorStop(0.57, rgb("72,163,251", 0.17 * fade));
      g.addColorStop(1, "#902aff00");
      line(c, x, y, x + 0.07 * r, y - h, g, Math.max(2, r * 0.023));
    }
  } else if (special === 5) {
    c.save();
    c.translate(...hole);
    c.rotate(-0.44);
    c.scale(fade, fade);
    glow(c, 0, 0, r * 0.6, "163,81,255", 0.82);
    for (let j = 0; j < 100; j++) {
      let u = j * 2.39 + a * 2.7,
        d = r * (0.13 + 0.46 * (1 - ((j * 0.121 + t * 0.48) % 1)) ** 2);
      line(
        c,
        d * Math.cos(u),
        d * 0.6 * Math.sin(u),
        d * Math.cos(u + 0.24),
        d * 0.6 * Math.sin(u + 0.24),
        rgb(j % 3 ? ice : gold, 0.9),
        1.7,
      );
    }
    c.globalCompositeOperation = "source-over";
    dot(c, 0, 0, r * 0.11, "#000310");
    c.restore();
  } else if (special === 6) {
    for (let j = 0; j < 75; j++) {
      let b = j * 2.399,
        v = r * (0.3 + 1.17 * ((j * 0.618) % 1)) * smooth(a / 2);
      star(c, X + Math.cos(b) * v, Y + Math.sin(b) * v, 6, ivory, fade);
    }
  }
}
function getEgg(i) {
  special = i;
  started = t;
  const prior = found.has(i);
  found.add(i);
  $("count").textContent = found.size + " / 7";
  tone(893, 0.62, 0.07, 1500);
  toast(eggs[i][2], 4300);
  if (i === 1 || i === 6) {
    for (let k = 0; k < 5; k++)
      setTimeout(() => fireworks(X + rand(-R, R), Y + rand(-R * 0.89, R * 0.8)), k * 370);
  }
  if (i === 2) {
    burst(...spots[i], 106, ivory, 0.9);
    openPanel(
      "WISH · 2027",
      "流星停住了",
      "<p>闭上眼睛，想一个新年愿望。<br>想好了，就把流星送回夜空。</p>",
      "放飞心愿",
      () => {
        modal.close();
        fireworks(...spots[2]);
        toast("愿你的愿望，有一天成为日常。");
      },
    );
  }
  if (i === 3)
    openPanel(
      "FROM THE MOON",
      "月球来信",
      "<p>给地球上的你</p><p>" + eggs[i][2] + "</p><p>下次抬头，记得跟我打个招呼。</p>",
    );
  if (found.size === 6 && !prior) toast("最后一颗星，藏在地球正中间。", 5500);
  if (i === 6)
    openPanel(
      "7 / 7 · 隐藏成就",
      "宇宙级好友",
      "<p>" + eggs[i][2] + "</p><p>新的一年，还要一起玩。</p>",
      "点亮整片星空",
      () => {
        modal.close();
        started = t;
      },
    );
}
function explore(x, y, duration) {
  if (duration > 0.68 && Math.hypot(x - X, y - Y) > R) {
    hole = [x, y];
    getEgg(5);
    return;
  }
  let which = -1,
    dist = 35;
  spots.forEach(([a, b], i) => {
    let l = Math.hypot(x - a, y - b);
    if (l < dist) {
      dist = l;
      which = i;
    }
  });
  if (which === 4) {
    radio();
    return;
  }
  if (which >= 0) {
    getEgg(which);
    return;
  }
  fireworks(x, y);
}
function radio() {
  openPanel(
    "SAT · 01",
    "捕获未知信号",
    '<canvas id="scope" style="position:static;width:100%;height:84px" width="530" height="150"></canvas><p id="freq"></p><input id="tune" aria-label="卫星频率" type="range" min="2000" max="2040" value="2006"><p id="decoded">拖动滑块，调到新年的频率。</p>',
    "返回地球",
  );
  let solved = false;
  function tune() {
    let n = +$("tune").value,
      offset = Math.abs(n - 2027),
      a = $("scope").getContext("2d");
    a.clearRect(0, 0, 530, 150);
    $("freq").textContent = (n / 1000).toFixed(3) + " GHz";
    let last = 75;
    for (let i = 1; i < 530; i++) {
      let y =
        75 +
        Math.sin(i * 0.055) * 38 +
        Math.min(33, offset * 3) * Math.cos(i * 37.2 + Math.random() * 9);
      line(a, i - 1, last, i, y, offset ? "#72baff" : "#8fffea", 2);
      last = y;
    }
    if (offset <= 1 && !solved) {
      solved = true;
      $("tune").value = 2027;
      $("tune").disabled = true;
      tune();
      tone(1030, 0.68);
      $("decoded").innerHTML =
        "<strong>HAPPY NEW YEAR</strong><br>即使宇宙充满噪声，也愿你听见所有善意的信号。";
      getEgg(4);
      $("actionBtn").textContent = "收到信号";
    }
  }
  $("tune").oninput = tune;
  tune();
}
$("egg").onclick = () =>
  openPanel(
    "COLLECTION",
    "星图　" + found.size + " / 7",
    eggs
      .map(
        ([a, b], i) =>
          '<div class="entry"><b>' +
          (found.has(i) ? "✦ " : "") +
          a +
          "</b><span>" +
          (found.has(i) ? "已点亮" : b) +
          "</span></div>",
      )
      .join(""),
  );
const pool = [
  ["人生顺风局", "今年偶尔也能躺赢一次。"],
  ["满血复活", "每次好觉，都给你一次满血重启。"],
  ["双向奔赴", "喜欢的事，恰好也选择你。"],
  ["逆风翻盘", "就算开局不顺，也有漂亮的下一手。"],
  ["永不掉星", "每一点努力，都能留在你的星空里。"],
  ["神级队友", "不管开黑还是做实验，总能遇到靠谱的人。"],
  ["自带复活甲", "允许自己重新开始，不限次数。"],
  ["显存自由", "每次登录，都有一张空闲的 GPU。"],
  ["一次收敛", "愿实验和人生，都少走一点弯路。"],
  ["无损传输", "每一份真心，都能抵达，也有回音。"],
  ["好运常驻", "所有不经意的相遇，都有惊喜掉落。"],
];
function drawCard() {
  const el = document.createElement("canvas");
  el.width = 840;
  el.height = 1110;
  const c = el.getContext("2d");
  c.fillStyle = "#040b1b";
  c.fillRect(0, 0, 840, 1110);
  c.drawImage($("nebula"), 0, 0, 840, 1110);
  for (let i = 0; i < 1000; i++)
    dot(c, rand(0, 840), rand(0, 1110), rand(0.3, 1.9), rgb(ivory, Math.random()));
  glow(c, 420, 401, 375, ice, 0.53);
  c.drawImage(planet, 201, 182, 438, 438);
  c.save();
  c.translate(420, 401);
  c.rotate(-0.26);
  for (let j = 0; j < 4; j++) {
    c.strokeStyle = rgb(gold, 0.76 - j * 0.16);
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(0, 0, 298 + j * 10, 80 + j * 7, 0, -0.7, Math.PI + 0.68);
    c.stroke();
  }
  star(c, 268, 36, 29, ivory);
  c.restore();
  flare(c, 420, 183, 260, 1);
  c.strokeStyle = "#ffda9890";
  c.lineWidth = 2;
  c.strokeRect(22, 22, 796, 1066);
  c.textAlign = "center";
  c.fillStyle = "#fdd391";
  c.font = "600 25px Arial";
  c.fillText("E A R T H    O N L I N E     /     2 0 2 7", 420, 101);
  c.font = "32px sans-serif";
  c.fillText("✦　新年限定天赋　✦", 420, 722);
  c.fillStyle = "#fff3d1";
  c.font = "bold 75px serif";
  c.fillText(card[0], 420, 842, 707);
  c.fillStyle = "#e2edff";
  c.font = "35px sans-serif";
  c.fillText(card[1], 420, 931, 712);
  c.font = "24px sans-serif";
  c.fillStyle = "#eabf80";
  c.fillText("被 动 技 能　 /　 永 久 生 效", 420, 1032);
  return el.toDataURL("image/jpeg", 0.95);
}
function showCard() {
  let src = drawCard();
  article.innerHTML =
    '<div style="height:14px"></div><div class="present"><img alt="2027 年度天赋 ' +
    card[0] +
    '" src="' +
    src +
    '"></div><p style="margin:.62em 0 0"><small>长按图片保存，或 <a href="' +
    src +
    '" download="EarthOnline2027.jpg">下载天赋卡</a></small></p><button class="action" id="redeem">返回星球</button>';
  if (!modal.open) modal.showModal();
  $("redeem").onclick = () => modal.close();
}
$("gift").onclick = () => {
  if (card) {
    showCard();
    return;
  }
  openPanel(
    "2027 · LIMITED",
    "新年补给已送达",
    '<svg class="chest" viewBox="0 0 100 100"><path d="M10 27 50 8 90 27V72L50 93 10 72ZM10 27l40 20 40-20M50 47v46M27 20l42 20v42M72 19 32 39v43M10 36l40 21 40-21"/><path d="M50 34 54 44 63 47 54 50 50 62 46 50 37 47 46 44Z" fill="#fff6ce"/></svg><p>这一次，看看你的被动技能。</p>',
    "开启补给箱",
    () => {
      $("actionBtn").disabled = true;
      card = pick(pool);
      $("giftLabel").textContent = "我的天赋";
      tone(310, 0.89, 0.09, 1290);
      article
        .querySelector(".chest")
        .animate(
          [
            { scale: 1 },
            { scale: 0.81, rotate: "-12deg", offset: 0.45 },
            {
              scale: 2.4,
              rotate: "20deg",
              opacity: 0,
              filter: "brightness(8) drop-shadow(0 0 30px gold)",
            },
          ],
          { duration: 730, fill: "forwards" },
        );
      setTimeout(() => {
        if (modal.open && article.querySelector(".chest")) showCard();
      }, 720);
    },
  );
};

// Two-finger inspection and free-spin share the same camera.
let zoom = 0.952,
  pinch = null,
  touches = new Map(),
  flowers = [];
function spacing() {
  let [a, b] = touches.values();
  return Math.max(10, Math.hypot(a[0] - b[0], a[1] - b[1]));
}
function zoomBegin(e) {
  if (e.target.closest("header,#dock") || e.pointerType !== "touch" || touches.size > 1)
    return false;
  touches.set(e.pointerId, getPt(e));
  if (touches.size === 2) {
    pinch = { d: spacing(), z: zoom };
    stage.setPointerCapture(e.pointerId);
    grip = null;
    velocity = 0;
    return true;
  }
  return false;
}
function zoomMove(e) {
  if (!touches.has(e.pointerId)) return false;
  touches.set(e.pointerId, getPt(e));
  if (!pinch) return false;
  zoom = clamp((pinch.z * spacing()) / pinch.d, 0.76, Math.min(1.42, (H * 0.285) / R));
  return true;
}
function zoomEnd(e) {
  touches.delete(e.pointerId);
  if (pinch) {
    pinch = null;
    return true;
  }
  return false;
}
stage.addEventListener(
  "wheel",
  (e) => {
    if (mode === "explore" && !dialogOpen()) {
      e.preventDefault();
      zoom = clamp(zoom - e.deltaY * 0.001, 0.76, Math.min(1.42, (H * 0.285) / R));
    }
  },
  { passive: false },
);
function chrysanthemum(x, y, col) {
  let n = software ? 48 : 80,
    scale = rand(0.35, 0.68) * R;
  let buds = [];
  for (let j = 0; j < n; j++) {
    let z = 1 - (2 * j) / n,
      a = j * 2.39996 + rand(0, 0.076),
      v = Math.sqrt(1 - z * z) * scale * rand(0.83, 1.15);
    buds.push([Math.cos(a) * v, Math.sin(a) * v, j % 7 ? col : ivory, rand(0.93, 1.68)]);
  }
  flowers.push({ x, y, t, buds, col });
  if (flowers.length > 5) flowers.shift();
}
function drawPetals() {
  if (!flowers.length) return;
  flowers = flowers.filter((f) => t - f.t < 1.75);
  let c = front;
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let f of flowers) {
    let a = t - f.t;
    glow(c, f.x, f.y, R * 0.33, f.col, Math.max(0, 1 - a * 2.2));
    for (let [dx, dy, color, life] of f.buds) {
      if (a > life) continue;
      let q = a / life,
        k = 1 - Math.exp(-a * 3.6),
        x = f.x + dx * k,
        y = f.y + dy * k + R * 0.134 * a * a,
        v = 1 - smooth((q - 0.24) / 0.76);
      let h = Math.max(0, a - 0.12),
        z = 1 - Math.exp(-h * 3.6);
      let endX = f.x + dx * z,
        endY = f.y + dy * z + R * 0.134 * h * h;
      line(c, endX, endY, x, y, rgb(color, v * 0.83), 1.35);
      if (q < 0.55) {
        let b = Math.max(0, a - 0.245);
        line(
          c,
          f.x + dx * (1 - Math.exp(-b * 3.6)),
          f.y + dy * (1 - Math.exp(-b * 3.6)) + R * 0.134 * b * b,
          endX,
          endY,
          rgb(color, v * 0.37),
          0.9,
        );
      }
      dot(c, x, y, 1.2 + v * 0.42, rgb(color, v * (0.72 + 0.27 * Math.cos(a * 27 + dx))));
    }
  }
  c.restore();
}
function medallion(c, r) {
  c.save();
  c.scale(r / 155, r / 155);
  let foil = c.createLinearGradient(-24, -65, 20, 69);
  ["#fff8bd", "#e7a54d", "#ffe8a6", "#aa5512", "#ffe69e"].forEach((v, i) =>
    foil.addColorStop(i * 0.25, v),
  );
  c.lineWidth = 1.6;
  c.strokeStyle = foil;
  for (let s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    for (let j = 0; j < 4; j++) {
      let x = 119 - j * 14,
        y = -31 + 18 * j;
      c.beginPath();
      c.moveTo(20, y + 20);
      c.lineTo(x, y);
      c.lineTo(x - 17, y + 14);
      c.lineTo(33, y + 25);
      c.closePath();
      c.fillStyle = foil;
      c.fill();
      line(c, x - 6, y + 2, 52, y + 16, "#fff3c6", 1.1);
    }
    c.restore();
  }
  c.beginPath();
  for (let j = 0; j < 6; j++) {
    let a = (j * TAU) / 6;
    c.lineTo(62 * Math.sin(a), 62 * Math.cos(a));
  }
  c.closePath();
  c.fillStyle = "#071832";
  c.fill();
  c.stroke();
  c.lineWidth = 1;
  c.strokeStyle = "#f7c272";
  c.beginPath();
  c.arc(0, 0, 46, 0, TAU);
  c.stroke();
  glow(c, 0, -13, 45, gold, 0.45);
  star(c, 0, -17, 23, ivory);
  c.textAlign = "center";
  c.font = "italic bold 22px Arial";
  c.fillStyle = foil;
  c.fillText("MVP", 0, 21);
  for (let i = -1; i <= 1; i++) star(c, 17 * i, 31, 4, ivory);
  c.restore();
}

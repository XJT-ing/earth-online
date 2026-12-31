// Package a standalone, offline HTML page with no external dependencies.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const read = (path) => readFileSync(resolve(root, path), "utf8");
const target = resolve(process.argv[2] ?? resolve(root, "dist/Earth-Online-2027.html"));
const images = {};
for (const filename of readdirSync(resolve(root, "assets/textures"))) {
  if (!/^2k_.*\.jpg$/.test(filename)) continue;
  const data = readFileSync(resolve(root, "assets/textures", filename));
  images[filename.slice(3, -4)] = "data:image/jpeg;base64," + data.toString("base64");
}
const { stars_milky_way, ...earthAssets } = images;
let html = read("index.html");
html = html.replace(/<link rel="stylesheet" href="([^"]+)"\s*\/?>/g, (_, file) => {
  const css = read(file).replace("textures/2k_stars_milky_way.jpg", stars_milky_way);
  return "<style>" + css + "</style>";
});
html = html.replace(
  /<script src="([^"]+)"><\/script>/g,
  (_, file) => "<script>" + read(file) + "</script>",
);
html = html.replace(
  "</head>",
  () => "<script>window.earthAssets=" + JSON.stringify(earthAssets) + "</script></head>",
);
if (html.match(/data:image\/jpeg;base64,/g)?.length !== 5 || html.includes("<script src="))
  throw Error("Incomplete offline bundle");
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, html);
console.log(target);

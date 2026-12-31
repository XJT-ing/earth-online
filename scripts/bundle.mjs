// Publish a self-contained first frame. Only the optional 2K upgrades need the network.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const read = (path) => readFileSync(resolve(root, path), "utf8");
const web = process.argv[2] === "--web";
const target = web
  ? resolve(root, "index.html")
  : resolve(process.argv[2] ?? resolve(root, "dist/Earth-Online-2027.html"));
function jpeg(name, preview = web) {
  const prefix = preview ? "assets/preview/" : "assets/textures/2k_";
  return "data:image/jpeg;base64," + readFileSync(resolve(root, prefix + name + ".jpg"), "base64");
}
const images = {};
for (const name of ["earth_daymap", "earth_nightmap", "earth_clouds", "moon"]) {
  images[name] = jpeg(name);
}
let html = read("index.template.html");
html = html.replace(/<link rel="stylesheet" href="([^"]+)"\s*\/?>/g, (_, file) => {
  const css = read(file)
    .replace("preview/poster.jpg", () => jpeg("poster", true))
    .replace("textures/2k_stars_milky_way.jpg", () => jpeg("stars_milky_way"));
  return "<style>" + css + "</style>";
});
html = html.replace(
  '<script src="js/planet.js">',
  () =>
    "<script>window.earthAssets=" +
    JSON.stringify(images) +
    ";window.earthHD=" +
    web +
    ';</script>\n    <script src="js/planet.js">',
);
html = html.replace(
  /<script src="([^"]+)"><\/script>/g,
  (_, file) => "<script>" + read(file) + "</script>",
);
if (html.match(/data:image\/jpeg;base64,/g)?.length !== 6 || html.includes("<script src="))
  throw Error("Incomplete bundle");
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, html);
console.log(target, Buffer.byteLength(html), "bytes");

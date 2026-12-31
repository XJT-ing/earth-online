# EARTH ONLINE · 2027

一张可以旋转地球、点亮日出、收集彩蛋的元旦贺卡。倒计时为剧情模拟，随时可以重玩。

[在线体验](https://xjt-ing.github.io/earth-online/) · [兼容模式](https://xjt-ing.github.io/earth-online/?mode=compat)（仅用 Canvas 2D，无需另行下载高清贴图）

<img src="assets/qr.png" width="192" alt="扫码打开 Earth Online 2027" />

## 体验

- 跨年烟花结束后会自动展开新年贺卡。轻点贺卡收起，随时可点左上角 **EARTH ONLINE** 重读。
- 滑动地球，点亮 365 道刻度。按住太阳按钮，左右调整方向，蓄满后松手。
- 跨年后点按星空放烟花，探索七个彩蛋，或抽取并保存新年天赋卡。
- 页面默认静音。点右上角的 **？** 可单独开启游戏音效或查看贴图署名。

## 本地运行

项目是纯静态网页，无需安装依赖。在仓库根目录启动本地 HTTP 服务。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器打开 [本地预览](http://127.0.0.1:8000/)。修改 `index.template.html`、`js/` 或 `assets/` 后，用 Node.js 18+ 重新生成并提交 `index.html`。

```sh
node scripts/bundle.mjs --web
```

线上入口内嵌首帧、轻量贴图、样式和脚本。首帧绘制成功后才允许滑动。WebGL 不可用、首帧透明或上下文丢失时，切换为 Canvas 2D。高清昼夜和云层贴图从同站的 `assets/textures/` 逐张加载，失败时保留轻量版。

## 导出离线版

使用 Node.js 18 或更高版本运行下列命令。脚本会内嵌全部贴图、脚本和样式，输出 `dist/Earth-Online-2027.html`，可用浏览器直接打开。

```sh
node scripts/bundle.mjs
```

## 项目结构

| 路径 | 内容 |
| --- | --- |
| `index.template.html` | 页面结构和贺卡正文 |
| `index.html` | 生成的线上入口 |
| `assets/preview/` | 缩小的首屏贴图及球面预渲染图 |
| `assets/style.css` | 手势提示、时钟、游戏界面与屏幕适配 |
| `assets/greeting.css` | 贺卡版式 |
| `assets/textures/` | 昼夜地球、云层、月球和银河贴图 |
| `js/planet.js` | WebGL 球面着色与 Canvas 备用渲染 |
| `js/game.js` | 时间线、轨道、手势、粒子和音效 |
| `js/explore.js` | 探索、烟花、调频和天赋卡 |
| `js/greeting.js` | 贺卡地平线绘制与弹窗控制 |
| `scripts/bundle.mjs` | 单文件导出 |

## 贴图署名

地球日景、夜景、云层、月球和银河的五张 2K 贴图来自 [Solar System Scope](https://www.solarsystemscope.com/textures/)，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 许可。页面在渲染时进行了投影、着色、光照和合成处理。

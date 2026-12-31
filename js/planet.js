// Orthographic unit sphere. Longitude and cloud offsets are measured in turns.
const TAU = Math.PI * 2,
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  smooth = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  },
  $ = (id) => document.getElementById(id);
const maps = ["earth_daymap", "earth_nightmap", "earth_clouds", "moon"];
const textures = [];
function readMap(src, timeout) {
  return new Promise((resolve) => {
    const im = new Image();
    const finish = (value) => {
      clearTimeout(timer);
      im.onload = im.onerror = null;
      resolve(value);
    };
    const timer = setTimeout(() => finish(null), timeout);
    im.onload = () => finish(im.naturalWidth ? im : null);
    im.onerror = () => finish(null);
    im.src = src;
  });
}
// The Moon is decorative. A missing cloud or night layer is a black texture.
const loading = maps.map(async (name, j) => {
  const src = window.earthAssets?.[name] ?? "assets/preview/" + name + ".jpg";
  const im = await readMap(src, window.earthAssets ? 2500 : 6000);
  if (!im && (j === 1 || j === 2)) {
    const blank = document.createElement("canvas");
    blank.width = blank.height = 2;
    textures[j] = blank;
  } else textures[j] = im;
});
const loaded = Promise.all(loading.slice(0, 3));
const vsrc = "attribute vec2 pos;varying vec2 uv;void main(){uv=pos;gl_Position=vec4(pos,0.,1.);}";
const fsrc = `precision highp float;
varying vec2 uv;
uniform sampler2D dayTex,cityTex,cloudTex;
uniform vec4 u; // lon, lat, drift, sun rise
uniform vec4 fx; // time, scan, charge, flash
const float tau=6.2831853;
void main(){
 vec2 p=uv*1.01;
 float r=length(p);
 if(r>=1.){gl_FragColor=vec4(0.);return;}
 vec3 n=vec3(p,sqrt(max(0.,1.-dot(p,p))));
 float t=u.y;
 vec3 m=vec3(n.x,n.y*cos(t)+n.z*sin(t),n.z*cos(t)-n.y*sin(t));
 vec2 q=vec2(atan(m.x,m.z)/tau+.5+u.x,.5-asin(clamp(m.y,-1.,1.))/3.14159265);
 float dawn=u.w, burst=fx.w;
 float angle=.62*(1.-dawn)+fx.x;
 vec3 sun=normalize(vec3(sin(angle),cos(angle),mix(-.75,.38,dawn)));
 float s=dot(n,sun),ph=smoothstep(-.15,.21,s);
 float rim=1.-n.z;
 vec3 day=texture2D(dayTex,q,-.55).rgb;
 vec3 night=texture2D(cityTex,q,-.65).rgb;
 vec2 cq=q+vec2(u.z,0.);
 float c=texture2D(cloudTex,cq,-.48).r;
 float shadow=texture2D(cloudTex,cq+vec2(.0013,-.0015)).r;
 float sea=1.-smoothstep(.0,.12,day.r-day.b+.1);
 float city=max(0.,night.r-night.b*.44-.034);
 vec3 lamps=vec3(3.75,1.72,.42)*pow(city,.84)+vec3(.12,.14,.29)*night.g;
 vec3 litBlur=texture2D(cityTex,q,2.25).rgb;
 float glow=max(0.,litBlur.r-litBlur.b*.44-.031);
 lamps+=vec3(2.66,1.21,.24)*glow;
 lamps+=vec3(1.,.49,.13)*max(0.,texture2D(cityTex,q,-1.).r-.28)*.5;
 vec3 dark=vec3(.002,.012,.045)+day*vec3(.056,.163,.366)+night.b*vec3(.022,.122,.28)+lamps*(1.-c*.48);
 vec3 base=mix(day*vec3(.72,.86,.92),vec3(.009,.087,.18)+day*vec3(.12,.40,.74),sea);
 vec3 lit=base*(.43+.8*sqrt(max(0.,s)))*(1.-.58*shadow);
 lit+=vec3(.012,.081,.152)*sea+vec3(.9,.79,.53)*pow(max(0.,dot(reflect(-sun,n),vec3(0.,0.,1.))),25.)*sea;
 vec3 col=mix(dark,lit,ph);
 float twilight=exp(-abs(s-.01)*9.);
 vec3 clouds=mix(vec3(.047,.104,.187)+.08*rim,vec3(1.,.996,.98)*(.62+.38*max(0.,s)),ph);
 clouds+=vec3(.44,.20,.025)*twilight;
 col=mix(col,clouds,clamp(c*1.23,0.,.97));
 col+=vec3(.075,.16,.245)*twilight*(.42+c)+vec3(.13,.07,.012)*twilight*ph;
 float edge=pow(rim,2.8), facing=pow(max(0.,dot(n.xy,sun.xy)/length(sun.xy)),7.);
 vec3 air=mix(vec3(.042,.37,.99),vec3(.29,.74,1.),ph);
 col+=air*(edge*(.9+.7*ph)+pow(rim,8.)*1.05)+vec3(.37,.77,1.)*pow(rim,20.);
 col+=vec3(1.,.56,.19)*facing*(.30+burst+dawn*.37+fx.z*.66)*(.31+edge*2.);
 float band=abs(p.x-.28*p.y-fx.y);
 if(band<.41){
   vec2 cell=fract(q*vec2(260.,130.))-.5;
   float grid=1.-smoothstep(.1,.32,length(cell));
   vec3 point=vec3(.09,.69,.99)*grid*(.45+day.r+c+.6*city)+lamps*.55;
   col=mix(col,point,.89*(1.-smoothstep(.02,.4,band)));
   col+=vec3(.31,.88,1.)*exp(-band*92.);
 }
 col+=vec3(.21,.086,.01)*fx.z*pow(rim,1.6);
 // curl of blue-green airglow at the poles, energy spilling along the terminator
 float pole=abs(m.y)+.025*sin(q.x*48.+u.z*900.)+.009*sin(q.x*88.);
 float arc=exp(-abs(pole-.899)*50.)*.35+exp(-abs(pole-.9)*125.)*.35;
 col+=vec3(.02,.95,.69)*arc*(.55+.25*sin(q.x*95.+u.z*1300.))*(1.-ph)*(.55+fx.z);
 float pulse=smoothstep(.18,.94,fx.z);
 vec2 ll=q*vec2(72.,36.);
 vec2 mesh=abs(fract(ll)-.5);
 col+=vec3(.28,.72,1.)*pulse*(.11+.35*rim)*smoothstep(.471,.498,max(mesh.x,mesh.y));
 col+=vec3(1.,.56,.07)*burst*exp(-abs(s)*4.);

 gl_FragColor=vec4(col,1.-smoothstep(.996,1.,r));
}`;
function gpu(canvas) {
  const g = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: false,
    antialias: false,
    preserveDrawingBuffer: true,
  });
  if (!g) throw Error("no GL");
  const prog = g.createProgram();
  for (const [type, src] of [
    [g.VERTEX_SHADER, vsrc],
    [g.FRAGMENT_SHADER, fsrc],
  ]) {
    const s = g.createShader(type);
    g.shaderSource(s, src);
    g.compileShader(s);
    if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s));
    g.attachShader(prog, s);
  }
  g.linkProgram(prog);
  if (!g.getProgramParameter(prog, g.LINK_STATUS)) throw Error("link");
  g.useProgram(prog);
  const loc = (k) => g.getUniformLocation(prog, k),
    buf = g.createBuffer(),
    i = g.getAttribLocation(prog, "pos");
  g.bindBuffer(g.ARRAY_BUFFER, buf);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  g.vertexAttribPointer(i, 2, g.FLOAT, false, 0, 0);
  g.enableVertexAttribArray(i);
  const handles = [];
  function upload(j, image) {
    const handle = g.createTexture();
    if (!handle) return false;
    g.activeTexture(g.TEXTURE0 + j);
    g.bindTexture(g.TEXTURE_2D, handle);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, image);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.generateMipmap(g.TEXTURE_2D);
    if (g.getError() !== g.NO_ERROR || g.isContextLost()) {
      g.deleteTexture(handle);
      g.bindTexture(g.TEXTURE_2D, handles[j] || null);
      return false;
    }
    if (handles[j]) g.deleteTexture(handles[j]);
    handles[j] = handle;
    return true;
  }
  ["dayTex", "cityTex", "cloudTex"].forEach((k, j) => {
    if (!upload(j, textures[j])) throw Error("Texture upload failed");
    g.uniform1i(loc(k), j);
  });
  let a = loc("u"),
    b = loc("fx");
  let first = true;
  const draw = (lon, lat, time, sun, scan, power, flash, aim) => {
    g.viewport(0, 0, canvas.width, canvas.height);
    g.uniform4f(a, lon, lat, time * 0.00042, sun);
    g.uniform4f(b, aim, scan, power, flash);
    g.drawArrays(g.TRIANGLES, 0, 3);
    if (first) {
      const pixel = new Uint8Array(4);
      g.readPixels(canvas.width >> 1, canvas.height >> 1, 1, 1, g.RGBA, g.UNSIGNED_BYTE, pixel);
      if (!pixel[3] || g.getError() !== g.NO_ERROR) throw Error("Empty WebGL frame");
      first = false;
    }
  };
  draw.upgrade = upload;
  return draw;
}
// Canvas renderer for browsers without WebGL. Cache spherical projection between vertical drags.
function cpu(canvas) {
  const ctx = canvas.getContext("2d"),
    w = (canvas.width = canvas.height = 448),
    out = ctx.createImageData(w, w),
    d = out.data;
  const [day, night, cloud] = textures.slice(0, 3).map((im) => {
    const a = document.createElement("canvas");
    a.width = 1024;
    a.height = 512;
    let c = a.getContext("2d");
    c.drawImage(im, 0, 0, a.width, a.height);
    const data = c.getImageData(0, 0, a.width, a.height).data;
    a.width = a.height = 1;
    return data;
  });
  let x = [],
    y = [],
    z = [],
    ids = [];
  for (let j = 0; j < w * w; j++) {
    let X = ((((j % w) + 0.5) * 2) / w - 1) * 1.01,
      Y = (1 - ((((j / w) | 0) + 0.5) * 2) / w) * 1.01,
      Z = 1 - X * X - Y * Y;
    if (Z <= 0) continue;
    x.push(X);
    y.push(Y);
    z.push(Math.sqrt(Z));
    ids.push(j * 4);
    d[j * 4 + 3] = 255;
  }
  const uv = new Int32Array(x.length),
    light = new Float32Array(x.length),
    rim = Float32Array.from(z, (k) => (1 - k) ** 3);
  let oldLat, oldSun;
  return (lon, lat, t, sun, scan, pow) => {
    let shift = (lon * 1024) | 0,
      dr = (t * 0.43) | 0;
    if (lat !== oldLat) {
      let C = Math.cos(lat),
        S = Math.sin(lat);
      for (let j = 0; j < x.length; j++) {
        uv[j] =
          (clamp(
            (256 - (Math.asin(clamp(y[j] * C + z[j] * S, -1, 1)) * 512) / Math.PI) | 0,
            0,
            511,
          ) <<
            10) +
          (((512 + (Math.atan2(x[j], z[j] * C - y[j] * S) * 1024) / TAU) | 0) & 1023);
      }
      oldLat = lat;
    }
    if (sun !== oldSun) {
      for (let j = 0; j < x.length; j++)
        light[j] = smooth(
          (x[j] * (0.54 - 0.44 * sun) +
            y[j] * (0.78 + 0.14 * sun) +
            z[j] * (-0.66 + 0.98 * sun) +
            0.15) /
            0.36,
        );
      oldSun = sun;
    }
    for (let j = 0; j < x.length; j++) {
      let i = ids[j],
        k = uv[j],
        a = ((k & ~1023) | ((k + shift) & 1023)) * 4,
        b = light[j],
        c = cloud[((k & ~1023) | ((k + shift + dr) & 1023)) * 4] / 255,
        l = Math.max(0, night[a] - night[a + 2] * 0.44 - 9) * (1 - b),
        r = rim[j],
        f = 1 - b,
        h = Math.max(0, 1 - Math.abs(x[j] - y[j] * 0.28 - scan) * 8);
      d[i] = day[a] * (0.06 + b * 0.76) + 4.4 * l + (20 + 200 * b) * c + r * 54;
      d[i + 1] = day[a + 1] * (0.12 + b * 0.85) + 2.4 * l + (38 + 177 * b) * c + r * 156 + 140 * h;
      d[i + 2] =
        13 + day[a + 2] * (0.27 + b * 0.96) + 0.49 * l + (59 + 150 * b) * c + r * 310 + 165 * h;
    }
    ctx.putImageData(out, 0, 0);
  };
}
let renderPlanet,
  software = false,
  planet = $("earth");
function useCanvas() {
  software = true;
  const n = planet.cloneNode();
  planet.replaceWith(n);
  planet = n;
  renderPlanet = cpu(n);
}
function startPlanet() {
  if (new URLSearchParams(window.location.search).get("mode") === "compat") return useCanvas();
  try {
    renderPlanet = gpu(planet);
    planet.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      if (e.target === planet) {
        useCanvas();
        lastGl = -10;
      }
    });
  } catch {
    useCanvas();
  }
}
// Keep the previous texture until its replacement is ready on the GPU.
async function enhancePlanet() {
  if (!window.earthHD || navigator.connection?.saveData) return;
  const renderer = renderPlanet;
  for (const j of [0, 1, 2]) {
    if (renderer !== renderPlanet || !renderer.upgrade) break;
    const image = await readMap("assets/textures/2k_" + maps[j] + ".jpg", 15000);
    if (!image || renderer !== renderPlanet) continue;
    try {
      renderer.upgrade(j, image);
    } catch {
      useCanvas();
      lastGl = -10;
      break;
    }
  }
}

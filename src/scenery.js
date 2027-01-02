/*
 * Draws the places behind the page. Each picture comes with a depth map, so near rocks slide further than far
 * skies when the mouse moves or the page scrolls. Returns null where that would be slow, and the page then uses
 * plain pictures instead.
 */
const VERTEX = `#version 300 es
in vec2 p; out vec2 v; void main() { v = vec2(p.x, -p.y) * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v;
out vec4 color;
uniform sampler2D picA, farA, picB, farB;
uniform vec4 fitA, fitB;
uniform vec3 softA, softB;
uniform vec2 look;
uniform float pushA, pushB, mixed, hasA, time;

/* How out of focus this part of the screen is: the side the text is on, or the lower part on phones */
float focus(vec3 soft) {
  float side = soft.x < -0.5 ? smoothstep(0.66, 0.34, v.x) : soft.x > 0.5 ? smoothstep(0.34, 0.66, v.x) : 1.0;
  return soft.y * mix(side, smoothstep(0.22, 0.5, v.y), soft.z);
}

/* Walk from the nearest layer back until the ray meets the picture */
vec3 place(sampler2D pic, sampler2D depth, vec4 fit, float push, vec3 soft, out float near) {
  vec2 at = v * fit.xy + fit.zw;
  vec2 away = (v - 0.5) * fit.xy;
  vec2 spot = at;
  float last = 0.0;
  near = 0.0;
  for (int i = 0; i <= 16; i++) {
    float z = 1.0 - float(i) / 16.0;
    vec2 to = at + look * (z - 0.3) * vec2(0.021, 0.014) - away * push * (0.2 + z * 0.8);
    float d = textureLod(depth, to, 0.0).r;
    if (d >= z - 0.03) {
      float w = i == 0 ? 0.0 : clamp((d - z + 0.03) / max(0.0625, d - z + 0.03 + last), 0.0, 1.0);
      spot = to + look * 0.0625 * w * vec2(0.021, 0.014) - away * push * 0.05 * w;
      near = d;
      break;
    }
    last = z - 0.03 - d;
    spot = to;
  }
  spot = clamp(spot, 0.002, 0.998);
  vec3 c = textureLod(pic, spot, 0.0).rgb;
  float blur = focus(soft);
  if (blur > 0.01) {
    float lod = blur * 4.2;
    vec2 r = vec2(0.0042, 0.0074) * blur;
    vec3 b = textureLod(pic, spot + r, lod).rgb + textureLod(pic, spot - r, lod).rgb + textureLod(pic, spot + vec2(r.x, -r.y), lod).rgb + textureLod(pic, spot + vec2(-r.x, r.y), lod).rgb;
    c = mix(c, b * 0.25, smoothstep(0.0, 0.3, blur));
  }
  /* Lights breathe a little */
  float light = dot(c, vec3(0.21, 0.72, 0.07));
  return c * (1.0 + smoothstep(0.66, 1.0, light) * 0.07 * sin(time * 1.2 + spot.x * 9.0));
}

void main() {
  float nearA = 0.0, nearB;
  vec3 b = place(picB, farB, fitB, pushB, softB, nearB);
  /* The next place arrives sky first, then its near ground */
  float m = smoothstep(0.0, 1.0, mixed * 1.75 - nearB * 0.75);
  vec3 a = hasA > 0.5 && m < 1.0 ? place(picA, farA, fitA, pushA, softA, nearA) : vec3(0.0);
  float shade = 1.0 - 0.34 * smoothstep(0.24, 0.0, v.y) - 0.42 * smoothstep(0.7, 1.0, v.y);
  float cover = mix(m, 1.0, hasA);
  color = vec4(mix(a * hasA, b, m) * shade, cover);
}`;

function program(gl) {
  const made = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(made, shader);
  }
  gl.linkProgram(made);
  return gl.getProgramParameter(made, gl.LINK_STATUS) ? made : null;
}

export function createScenery(canvas, places) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: "high-performance",
    failIfMajorPerformanceCaveat: true,
  });
  const made = gl && program(gl);
  if (!made) return null;
  gl.useProgram(made);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(made, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(made, "p"), 2, gl.FLOAT, false, 0, 0);
  const at = (name) => gl.getUniformLocation(made, name);
  const spots = Object.fromEntries(
    ["picA", "farA", "picB", "farB", "fitA", "fitB", "softA", "softB", "look", "pushA", "pushB", "mixed", "hasA", "time"].map((name) => [name, at(name)]),
  );
  ["picA", "farA", "picB", "farB"].forEach((name, unit) => gl.uniform1i(spots[name], unit));

  const shelf = places.map(() => ({ state: "empty", fade: 0 }));
  let quality = Math.min(window.devicePixelRatio || 1, 1.5);
  let tall = false;
  let dead = false;

  function texture(image, layers) {
    const made = gl.createTexture();
    gl.activeTexture(gl.TEXTURE7);
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, layers ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    if (layers) gl.generateMipmap(gl.TEXTURE_2D);
    return made;
  }

  async function read(file) {
    const image = new Image();
    image.src = file;
    await image.decode();
    return image;
  }

  function load(i) {
    const slot = shelf[i];
    if (slot.state !== "empty") return;
    slot.state = "loading";
    const name = places[i].pic + (tall ? "-tall" : "");
    const shape = tall;
    Promise.all([read(`/places/${name}.webp`), read(`/places/${name}-depth.webp`)])
      .then(([pic, far]) => {
        if (dead || shape !== tall) return void (slot.state = "empty");
        Object.assign(slot, { pic: texture(pic, true), far: texture(far, false), wide: pic.naturalWidth / pic.naturalHeight, state: "ready", fade: 0 });
      })
      .catch(() => (slot.state = "failed"));
  }

  function drop(i) {
    const slot = shelf[i];
    if (slot.state !== "ready") return;
    gl.deleteTexture(slot.pic);
    gl.deleteTexture(slot.far);
    Object.assign(slot, { state: "empty", fade: 0 });
  }

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = Math.round(w * quality);
    canvas.height = Math.round(h * quality);
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (tall !== w < h) {
      tall = w < h;
      shelf.forEach((slot, i) => drop(i));
    }
  }

  /* Cover the screen, keep the chosen spot in view, and leave a margin for the movement */
  function fit(i) {
    const screen = canvas.width / canvas.height;
    const { wide } = shelf[i];
    const w = Math.min(1, screen / wide) * 0.95;
    const h = Math.min(1, wide / screen) * 0.95;
    const focus = tall ? 0.5 : places[i].focus;
    return [w, h, Math.min(0.975 - w, Math.max(0.025, focus - w / 2)), (1 - h) / 2];
  }

  /* Which side goes soft, and how much */
  const lens = (i, soft) => [places[i].text, places[i].text ? soft[i] : soft[i] * 0.45, tall ? 1 : 0];

  function bind(unit, slot) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, slot.pic);
    gl.activeTexture(gl.TEXTURE1 + unit);
    gl.bindTexture(gl.TEXTURE_2D, slot.far);
  }

  /** top: the place dissolving in. mixed: how far along it is. push: how far the camera has moved into each. soft: how far each is out of focus. */
  function draw({ top, mixed, push, soft, look, time, dt }) {
    const b = shelf[top];
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (b?.state === "ready") b.fade = Math.min(1, b.fade + dt * 2.2);
    const under = top > 0 && shelf[top - 1].state === "ready" ? shelf[top - 1] : null;
    const over = b?.state === "ready" ? b : under;
    if (!over) return;
    const first = over === b;
    bind(2, over);
    gl.uniform4fv(spots.fitB, fit(first ? top : top - 1));
    gl.uniform1f(spots.pushB, push[first ? top : top - 1]);
    gl.uniform3f(spots.softB, ...lens(first ? top : top - 1, soft));
    gl.uniform1f(spots.mixed, first ? Math.min(mixed, b.fade) : 1);
    const has = first && under && Math.min(mixed, b.fade) < 1;
    gl.uniform1f(spots.hasA, has ? 1 : 0);
    bind(0, has ? under : over);
    if (has) {
      gl.uniform4fv(spots.fitA, fit(top - 1));
      gl.uniform1f(spots.pushA, push[top - 1]);
      gl.uniform3f(spots.softA, ...lens(top - 1, soft));
    }
    gl.uniform2f(spots.look, look.x, look.y);
    gl.uniform1f(spots.time, time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  return {
    load,
    drop,
    draw,
    resize,
    /* Called when frames run long: draw fewer pixels */
    ease() {
      if (quality <= 0.6) return false;
      quality *= 0.75;
      resize();
      return true;
    },
    end() {
      dead = true;
      shelf.forEach((slot, i) => drop(i));
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

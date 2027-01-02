/* The map's planets: real spheres, lit and slowly turning, drawn with one small shader. */
const VERTEX = `#version 300 es
in vec2 p; uniform vec2 screen; uniform vec3 body; uniform float reach; out vec2 q;
void main() { q = p * reach; vec2 at = (body.xy + vec2(q.x, -q.y) * body.z) / screen * 2.0 - 1.0; gl_Position = vec4(at.x, -at.y, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 q; out vec4 o;
uniform sampler2D skin; uniform vec3 glow, sun; uniform vec2 spin; uniform vec4 look; uniform float kind, lod, hot, time, ring, pitch;
const float PI = 3.14159265;

float triangle(vec2 p, float r) { const float k = 1.7320508; p.x = abs(p.x) - r; p.y += r / k; if (p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.0; p.x -= clamp(p.x, -2.0 * r, 0.0); return -length(p) * sign(p.y); }

void main() {
  float d = length(q), edge = fwidth(d), inside = smoothstep(1.0 + edge, 1.0 - edge, d);
  vec3 c = vec3(0.0); float a = 0.0;

  if (kind > 1.5) { /* eclipse */
    float turn = atan(q.y, q.x), rays = 0.62 + 0.38 * sin(turn * 9.0 + 2.6 * sin(turn * 4.0 + time * 0.25));
    c = glow * (exp(-abs(d - 1.0) * 30.0) * 1.5 + (1.0 - inside) * exp(-(d - 1.0) * 2.9) * rays * (0.62 + 0.3 * hot)) * smoothstep(2.4, 1.5, d);
    o = vec4(c, inside * 0.94);
    return;
  }

  vec3 n = vec3(q, sqrt(max(0.0, 1.0 - d * d))), m = n;
  m.yz = mat2(cos(pitch), sin(pitch), -sin(pitch), cos(pitch)) * m.yz;
  m.xy = mat2(cos(spin.y), sin(spin.y), -sin(spin.y), cos(spin.y)) * m.xy;
  float lat = asin(clamp(m.y, -1.0, 1.0)), lon = atan(m.x, m.z) + spin.x;
  vec3 base = textureLod(skin, vec2(lon / (2.0 * PI), 0.5 - lat / PI), lod).rgb;

  if (kind > 0.5) { /* Earth, seen as a horizon */
    vec3 rim = mix(vec3(1.0, 0.64, 0.34), vec3(0.26, 0.5, 1.0), smoothstep(0.03, 0.4, abs(q.x)));
    float fade = smoothstep(0.74, 0.985, q.y) * smoothstep(0.62, 0.2, abs(q.x));
    c = mix(base * vec3(0.92, 0.9, 0.78), rim * 0.75, 0.16 + 0.34 * smoothstep(0.93, 1.0, d)) * (0.06 + 0.86 * fade) + rim * exp(-(1.0 - min(d, 1.0)) * 34.0) * 0.7 * fade;
    vec3 halo = rim * exp(-max(d - 1.0, 0.0) * 21.0) * 0.62 * smoothstep(0.72, 0.1, abs(q.x)) * smoothstep(0.55, 0.9, q.y);
    float body = inside * smoothstep(0.6, 0.8, q.y);
    o = vec4(c * body + halo * (1.0 - inside), body);
    return;
  }

  float light = dot(n, sun), day = smoothstep(-0.18, 0.85, light), rim = pow(1.0 - n.z, 2.7);
  c = base * (0.035 + 1.2 * day) * mix(1.0, 0.42, look.x);
  if (look.y > 0.5) { /* grid lines on the night side */
    vec2 g = abs(fract(vec2(lon, lat) * 9.0 / PI) - 0.5), w = fwidth(vec2(lon, lat) * 9.0 / PI);
    float line = max(smoothstep(0.5 - w.x * 1.6 - 0.015, 0.5, g.x), smoothstep(0.5 - w.y * 1.6 - 0.015, 0.5, g.y));
    c += glow * line * (0.5 + 0.35 * hot) * smoothstep(0.55, -0.25, light);
  }
  if (look.z > 0.5) { /* the way into the Traveler */
    vec2 t = vec2(q.x, q.y + 0.1); float s = triangle(t, 0.44);
    float lace = 0.0; vec2 f = t * 3.4; for (int i = 0; i < 4; i++) { f = abs(f) - vec2(0.62, 0.5); f = mat2(0.5, 0.866, -0.866, 0.5) * f * 1.35; lace += exp(-abs(f.x) * 9.0) * 0.5; }
    vec3 pink = mix(vec3(0.78, 0.42, 0.86), vec3(1.0, 0.86, 1.0), clamp(lace * 0.75, 0.0, 1.0));
    c = mix(c, pink, smoothstep(0.02, -0.02, s) * 0.72);
    c += vec3(0.85, 0.45, 0.9) * exp(-abs(s) * 9.0) * (0.34 + 0.08 * sin(time * 1.1));
  }
  c += glow * rim * (0.2 + 1.15 * smoothstep(-0.45, 0.7, light)) * (1.0 + hot * 0.6);
  a = inside; c *= inside;
  vec2 way = d > 0.0 ? q / d : vec2(0.0);
  c += (1.0 - inside) * glow * exp(-(d - 1.0) * 6.2) * (0.05 + 0.44 * smoothstep(-0.7, 0.9, dot(way, normalize(sun.xy)))) * (1.0 + hot * 1.1) * smoothstep(1.8, 1.4, d);
  if (ring > 0.0) {
    vec2 r = mat2(0.94, 0.342, -0.342, 0.94) * q; float e = length(vec2(r.x, r.y / 0.24)), w = fwidth(e);
    float line = smoothstep(w * 1.4, 0.0, abs(e - ring) - 0.006) + 0.5 * smoothstep(w * 1.4, 0.0, abs(e - ring * 1.07));
    line *= (r.y < 0.0 ? 1.0 : 1.0 - inside) * 0.75; c += vec3(0.62, 0.78, 1.0) * line;
  }
  o = vec4(c, a);
}`;

const SUN = [-0.42, 0.5, 0.757];

export function createPlanets(canvas) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false });
  if (!gl) return null;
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
  if (!gl.getProgramParameter(made, gl.LINK_STATUS)) return null;
  gl.useProgram(made);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(made, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const spots = {};
  for (let i = 0; i < gl.getProgramParameter(made, gl.ACTIVE_UNIFORMS); i++) {
    const { name } = gl.getActiveUniform(made, i);
    spots[name] = gl.getUniformLocation(made, name);
  }
  const skins = new Map();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);

  function skin(name) {
    if (skins.has(name)) return skins.get(name);
    const slot = { texture: null, wide: 0 };
    skins.set(name, slot);
    const image = new Image();
    slot.ready = new Promise((done) => {
      image.onerror = done;
      image.onload = () => {
        slot.texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, slot.texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        slot.wide = image.naturalWidth;
        done();
      };
    });
    image.src = `/map/${name}.webp`;
    return slot;
  }

  return {
    load: (names) => Promise.all(names.map((name) => skin(name).ready)),
    resize() {
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    /** bodies: x, y, r in page pixels, and how each one looks */
    draw(bodies, time) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(spots.screen, canvas.width, canvas.height);
      gl.uniform1f(spots.time, time);
      for (const { x, y, r, ball, hot = 0 } of bodies) {
        const eclipse = ball.kind === "eclipse";
        const earth = ball.kind === "earth";
        const slot = eclipse ? null : skin(ball.skin);
        if (slot && !slot.texture) continue;
        if (slot) gl.bindTexture(gl.TEXTURE_2D, slot.texture);
        gl.uniform3f(spots.body, x * ratio, y * ratio, r * ratio * (1 + hot * 0.07));
        gl.uniform1f(spots.reach, eclipse ? 2.4 : earth ? 1.25 : 1.8);
        gl.uniform1f(spots.kind, eclipse ? 2 : earth ? 1 : 0);
        gl.uniform3fv(spots.glow, ball.glow ?? [0.4, 0.6, 1]);
        gl.uniform3fv(spots.sun, ball.sun ?? SUN);
        gl.uniform2f(spots.spin, (ball.from ?? 0) + time * (ball.speed ?? 0.045), ball.tilt ?? 0);
        gl.uniform4f(spots.look, ball.dark ?? 0, ball.grid ?? 0, ball.portal ?? 0, 0);
        gl.uniform1f(spots.pitch, ball.pitch ?? 0);
        gl.uniform1f(spots.ring, ball.ring ?? 0);
        gl.uniform1f(spots.hot, hot);
        gl.uniform1f(spots.lod, slot ? Math.max(0, Math.log2(slot.wide / (2 * Math.PI * r * ratio))) : 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    },
    end: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

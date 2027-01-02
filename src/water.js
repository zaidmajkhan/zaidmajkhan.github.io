/**
 * A pool seen from above: a small wave simulation on the GPU, then one shading
 * pass that bends a tiled floor, caustics, and two lane ropes through it.
 */
const VERT = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv=p*.5+.5; gl_Position=vec4(p,0,1); }`;

const STEP = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 px;
void main(){ vec4 c=texture(t,uv);
  float a=.25*(texture(t,uv+vec2(px.x,0)).r+texture(t,uv-vec2(px.x,0)).r+texture(t,uv+vec2(0,px.y)).r+texture(t,uv-vec2(0,px.y)).r);
  c.g+=(a-c.r)*1.9; c.g*=.986; c.r=(c.r+c.g)*.999; o=c; }`;

const DROP = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 at; uniform vec2 size; uniform float radius; uniform float force;
void main(){ vec4 c=texture(t,uv); float d=max(0.,1.-length((uv-at)*size)/radius); c.r+=force*(.5-.5*cos(d*3.14159)); o=c; }`;

const SHADE = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D t; uniform vec2 px; uniform vec2 size; uniform float time; uniform vec2 rope; uniform float down; uniform float from;
vec2 h2(vec2 p){ p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
float web(vec2 p,float s){ vec2 i=floor(p),f=fract(p); float a=8.,b=8.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); vec2 q=h2(i+g); q=.5+.42*sin(time*s+6.2831*q); float d=length(g+q-f); if(d<a){b=a;a=d;} else if(d<b) b=d; }
  float e=b-a; return exp(-e*7.)*.42+exp(-e*26.)*.58; }
float caustic(vec2 p){ vec2 w=p+.22*vec2(sin(p.y*1.7+time*.55),cos(p.x*1.5-time*.45)); float a=web(w,.62),b=web(w*1.37+vec2(3.7,1.9)+time*.04,.8); return a*.62+b*.34+a*b*.9; }
vec2 swell(vec2 p){ vec2 g=vec2(0); g+=vec2(1.,.35)*cos(dot(p,vec2(.021,.007))+time*.9)*.5; g+=vec2(-.4,1.)*cos(dot(p,vec2(-.009,.026))-time*.75)*.45; g+=vec2(.7,.7)*cos(dot(p,vec2(.041,.037))+time*1.5)*.22; return g; }
void main(){
  vec2 P=vec2(uv.x,1.-uv.y)*size;
  float l=texture(t,uv-vec2(px.x,0)).r,r=texture(t,uv+vec2(px.x,0)).r,d=texture(t,uv-vec2(0,px.y)).r,u=texture(t,uv+vec2(0,px.y)).r,c=texture(t,uv).r;
  vec2 g=vec2(r-l,d-u); vec2 n=g*3.2+swell(P)*.05; float lap=(l+r+u+d)*.25-c;
  vec2 F=P+n*95.; float cell=38.; vec2 id=floor(F/cell),f=abs(fract(F/cell)-.5)*cell;
  float grout=smoothstep(cell*.5-1.7,cell*.5-.6,max(f.x,f.y)); float tint=h2(id).x;
  vec3 col=mix(vec3(.008,.205,.140),vec3(.022,.345,.240),tint*.55+.25); col=mix(col,vec3(.20,.52,.39),grout*.5);
  float deep=smoothstep(-.1,1.05,P.y/size.y); col*=mix(1.08,.62,deep);
  float ca=caustic(F/92.)*.82+clamp(lap*26.,-.25,1.3); col+=vec3(.62,.95,.66)*ca*mix(.44,.20,deep);
  vec3 N=normalize(vec3(-n*1.5,1.));
  vec2 R=N.xy; float soft=smoothstep(.055,.16,R.x*-.6+R.y*.8)*.24; float glint=pow(max(dot(N,normalize(vec3(-.42,-.5,.76))),0.),90.)*.9;
  col+=vec3(1.,.93,.74)*(soft+glint);
  for(int k=0;k<2;k++){ float at=k==0?rope.x:rope.y; vec2 q=down>.5?P.yx:P; q+=(down>.5?n.yx:n)*26.; float s=26.; float side=q.x-at; if(down<.5&&P.y<from) continue; float along=q.y/s; float e=fract(along)-.5;
    float sh=length(vec2(side-12.,(fract((q.y-15.)/s)-.5)*s*.92)); col*=1.-.38*smoothstep(15.,5.,sh);
    vec2 b=vec2(side,e*s)/10.8; float m=dot(b,b); if(m<1.){ vec3 bn=vec3(b,sqrt(1.-m)); vec3 base=mod(floor(along),4.)<1.?vec3(.89,.62,.25):vec3(.95,.91,.80); float li=.38+.75*max(dot(bn,normalize(vec3(-.5,-.6,.65))),0.); vec3 bc=base*li+vec3(1.)*pow(max(dot(bn,normalize(vec3(-.35,-.45,.82))),0.),40.)*.7; col=mix(col,bc,smoothstep(1.,.82,m)); } }
  float bot=smoothstep(0.,170.,size.y-P.y); col=mix(vec3(.031,.082,.059),col,bot);
  o=vec4(col,1.);
}`;

function program(gl, frag) {
  const shader = (type, source) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, shader(gl.FRAGMENT_SHADER, frag));
  gl.bindAttribLocation(p, 0, "p");
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const cache = {};
  return { use: () => gl.useProgram(p), at: (name) => (cache[name] ??= gl.getUniformLocation(p, name)) };
}

export function createWater(canvas) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) return null;
  gl.getExtension("OES_texture_float_linear");
  const step = program(gl, STEP);
  const drop = program(gl, DROP);
  const shade = program(gl, SHADE);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  let size = [1, 1];
  let grid = [1, 1];
  let pair = [];
  const target = () => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, grid[0], grid[1], 0, gl.RGBA, gl.HALF_FLOAT, null);
    for (const [key, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, key, value);
    const buffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { texture, buffer };
  };
  const pass = (prog, set) => {
    prog.use();
    gl.bindTexture(gl.TEXTURE_2D, pair[0].texture);
    gl.bindFramebuffer(gl.FRAMEBUFFER, pair[1].buffer);
    gl.viewport(0, 0, grid[0], grid[1]);
    set();
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    pair.reverse();
  };

  return {
    resize(width, height) {
      if (width === size[0] && height === size[1]) return;
      size = [width, height];
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      const cell = Math.max(4, Math.max(width, height) / 300);
      grid = [Math.round(width / cell), Math.round(height / cell)];
      pair.forEach((one) => {
        gl.deleteTexture(one.texture);
        gl.deleteFramebuffer(one.buffer);
      });
      pair = [target(), target()];
    },
    /** x and y in CSS pixels from the top left */
    drop(x, y, radius = 26, force = 0.12) {
      pass(drop, () => {
        gl.uniform2f(drop.at("at"), x / size[0], 1 - y / size[1]);
        gl.uniform2f(drop.at("size"), size[0], size[1]);
        gl.uniform1f(drop.at("radius"), radius);
        gl.uniform1f(drop.at("force"), force);
      });
    },
    draw(time, ropes, across, from) {
      for (let i = 0; i < 2; i += 1) pass(step, () => gl.uniform2f(step.at("px"), 1 / grid[0], 1 / grid[1]));
      shade.use();
      gl.bindTexture(gl.TEXTURE_2D, pair[0].texture);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(shade.at("px"), 1 / grid[0], 1 / grid[1]);
      gl.uniform2f(shade.at("size"), size[0], size[1]);
      gl.uniform1f(shade.at("time"), time);
      gl.uniform2f(shade.at("rope"), ropes[0], ropes[1]);
      gl.uniform1f(shade.at("down"), across ? 1 : 0);
      gl.uniform1f(shade.at("from"), from);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

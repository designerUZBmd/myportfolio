import { MARK } from "./mark";

const VERTEX = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
out vec4 outColor;

uniform vec2 uRes;       // CSS px
uniform float uDpr;
uniform float uTime;

// Logotip
uniform vec3 uO;         // markaz x, y, masshtab
uniform vec3 uV;         // chap yuqori x, y, masshtab
uniform vec4 uEye;       // markaz x, y, burchak, ochiqlik
uniform vec2 uLook;      // ko'z qarashi, -1..1
uniform float uBaseline; // harflar shu chiziqdan pastda ko'rinmaydi
uniform float uZoom;     // 0 hero, 1 to'liq ekran

// Rasmlar
uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform vec2 uSizeA;
uniform vec2 uSizeB;
uniform vec4 uBox;       // A rasmi qoplaydigan to'rtburchak: markaz, o'lcham
uniform float uFocusA;   // A rasmining vertikal markazi
uniform float uFocusB;
uniform float uDriftA;
uniform float uDriftB;

// Loyihalar orasidagi o'tish
uniform vec4 uRing;      // markaz x, y, radius, burchak
uniform float uBand;
uniform vec3 uBandColor;
uniform float uFlatB;    // 1 bo'lsa B o'rnida tekis rang
uniform vec3 uFlatColor;
uniform float uScrim;

const vec3 SKY = vec3(0.510, 0.851, 1.0);
const vec3 INK = vec3(0.043, 0.051, 0.071);
const vec3 WALL = vec3(0.086, 0.196, 0.910);

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

// f / |grad f|: chegara yaqinida aniq masofa beradi
float sdEllipse(vec2 p, vec2 r) {
  vec2 q = p / r;
  float k = length(q);
  return (k - 1.0) * k / max(length(q / r), 1e-5);
}

float sdSuper(vec2 p, vec2 r, float n) {
  vec2 q = abs(p) / r + 1e-5;
  float s = pow(q.x, n) + pow(q.y, n);
  float k = pow(s, 1.0 / n);
  vec2 g = pow(q, vec2(n - 1.0)) / r * pow(s, 1.0 / n - 1.0);
  return (k - 1.0) / max(length(g), 1e-5);
}

float sdV(vec2 p) {
  vec2 v[7] = vec2[7](
    vec2(370.66, 0.0), vec2(224.76, 309.61), vec2(145.91, 309.61), vec2(0.0, 0.0),
    vec2(85.68, 0.0), vec2(185.64, 212.0), vec2(284.98, 0.0));
  float d = dot(p - v[0], p - v[0]);
  float s = 1.0;
  for (int i = 0, j = 6; i < 7; j = i, i++) {
    vec2 e = v[j] - v[i];
    vec2 w = p - v[i];
    vec2 b = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
    d = min(d, dot(b, b));
    bvec3 c = bvec3(p.y >= v[i].y, p.y < v[j].y, e.x * w.y > e.y * w.x);
    if (all(c) || all(not(c))) s = -s;
  }
  return s * sqrt(d);
}

vec2 cover(vec2 p, vec4 box, vec2 size, vec2 view) {
  float k = max(box.z / size.x, box.w / size.y) * (1.0 + view.x);
  return (p - box.xy) / (size * k) + vec2(0.5, view.y);
}

// Chetiga yaqinlashgan sari yorug'lik sinadi va ranglarga ajraladi
vec3 lens(sampler2D tex, vec2 p, vec2 c, float r, float power, vec4 box, vec2 size, vec2 view) {
  float bend = power * r * r * r * r;
  vec2 d = p - c;
  vec3 col;
  col.r = texture(tex, cover(c + d * (1.0 - bend * 0.78), box, size, view)).r;
  col.g = texture(tex, cover(c + d * (1.0 - bend), box, size, view)).g;
  col.b = texture(tex, cover(c + d * (1.0 - bend * 1.22), box, size, view)).b;
  return col;
}

float aa(float d) { return clamp(0.5 - d * uDpr, 0.0, 1.0); }

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec3 col = SKY;

  // 1. Logotip
  if (uZoom < 1.0) {
    float above = aa(p.y - uBaseline);
    float dO = sdSuper(p - uO.xy, vec2(${MARK.o.rx.toFixed(2)}, ${MARK.o.ry.toFixed(2)}) * uO.z, ${MARK.o.power});
    float dV = sdV((p - uV.xy) / uV.z) * uV.z;
    col = mix(col, INK, max(aa(dO), aa(dV)) * above);
  }

  // 2. Ko'z: teshik, uning devori va ichidagi rasm
  vec2 er = vec2(${MARK.eye.rx.toFixed(2)}, ${MARK.eye.ry.toFixed(2)}) * uO.z;
  er.y *= max(uEye.w, 0.001);
  vec2 ep = rot(uEye.z) * (p - uEye.xy);
  float dE = sdEllipse(ep, er);
  float hole = aa(dE) * smoothstep(0.0, 0.04, uEye.w);
  hole *= mix(aa(p.y - uBaseline), 1.0, step(0.001, uZoom));
  if (uZoom >= 1.0) hole = 1.0;
  if (hole > 0.0) {
    vec2 depth = (vec2(0.0, 13.0) - uLook * vec2(17.0, 13.0)) * uO.z * (1.0 - uZoom);
    vec2 ip = rot(uEye.z) * (p - uEye.xy - depth);
    float dI = sdEllipse(ip, er);
    float r = clamp(length(ip / er), 0.0, 1.0);
    float power = 0.17 * (1.0 - smoothstep(0.25, 1.0, uZoom));
    vec3 img = lens(uTexA, p, uEye.xy + depth, r, power, uBox, uSizeA, vec2(uDriftA, uFocusA));
    img *= mix(1.0, 0.72, smoothstep(0.72, 1.0, r) * (1.0 - uZoom));
    vec3 wall = WALL * mix(0.55, 1.1, clamp((p.y - uEye.y) / max(er.x, 1.0) * 0.7 + 0.5, 0.0, 1.0));
    float inside = uZoom >= 1.0 ? 1.0 : aa(dI);
    col = mix(col, mix(wall, img, inside), hole);
  }

  // Matn o'qilishi uchun pastki soya
  float shade = smoothstep(0.3, 0.95, p.y / uRes.y);
  shade = (0.1 + shade * 0.9) * uScrim;
  col = mix(col, INK, shade);

  // 3. Keyingi loyiha "O" bo'lib ochiladi
  if (uRing.z > 0.0) {
    vec2 rr = vec2(1.0, ${(MARK.eye.ry / MARK.eye.rx).toFixed(4)}) * uRing.z;
    vec2 q = rot(uRing.w) * (p - uRing.xy);
    float dOut = sdEllipse(q, rr + uBand);
    float dIn = sdEllipse(q, rr);
    float r = clamp(length(q / rr), 0.0, 1.0);
    vec3 next = uFlatColor;
    if (uFlatB < 0.5) {
      float open = smoothstep(0.0, 1.0, uRing.z / length(uRes));
      next = lens(uTexB, p, uRing.xy, r, 0.19 * (1.0 - open), vec4(uRes * 0.5, uRes), uSizeB, vec2(uDriftB, uFocusB));
      next = mix(next, INK, shade);
    }
    // Halqa ortidagi rasm biroz qorayadi
    col *= mix(1.0, 0.55, exp(-max(dOut, 0.0) / (uRes.y * 0.22)));
    col = mix(col, uBandColor, aa(dOut));
    col = mix(col, next, aa(dIn));
  }

  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + uTime) * 43758.5453);
  col += (n - 0.5) / 255.0;
  outColor = vec4(col, 1.0);
}`;

const UNIFORMS = [
  "uRes", "uDpr", "uTime", "uO", "uV", "uEye", "uLook", "uBaseline", "uZoom",
  "uTexA", "uTexB", "uSizeA", "uSizeB", "uBox", "uFocusA", "uFocusB", "uDriftA", "uDriftB",
  "uRing", "uBand", "uBandColor", "uFlatB", "uFlatColor", "uScrim",
] as const;

type UniformName = (typeof UNIFORMS)[number];

interface StageTexture {
  texture: WebGLTexture;
  width: number;
  height: number;
}

export interface StageFrame {
  time: number;
  o: [number, number, number];
  v: [number, number, number];
  eye: [number, number, number, number];
  look: [number, number];
  baseline: number;
  zoom: number;
  a: number;
  b: number;
  box: [number, number, number, number];
  focusA: number;
  focusB: number;
  driftA: number;
  driftB: number;
  ring: [number, number, number, number];
  band: number;
  bandColor: [number, number, number];
  flatB: boolean;
  flatColor: [number, number, number];
  scrim: number;
}

/** Bitta to'liq ekranli shader. Kutubxonasiz, sahifaga qo'shimcha og'irlik bermaydi. */
export class StageRenderer {
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram;
  private loc = {} as Record<UniformName, WebGLUniformLocation | null>;
  private textures: (StageTexture | null)[] = [];
  private blank: StageTexture;
  private width = 1;
  private height = 1;
  private dpr = 1;
  private disposed = false;

  static create(canvas: HTMLCanvasElement): StageRenderer | null {
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      powerPreference: "high-performance",
    });
    if (!gl) return null;
    try {
      return new StageRenderer(gl);
    } catch (err) {
      console.error("Stage shader:", err);
      return null;
    }
  }

  private constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader) || "compile");
      }
      return shader;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || "link");
    }
    this.program = program;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    UNIFORMS.forEach((name) => {
      this.loc[name] = gl.getUniformLocation(program, name);
    });
    gl.uniform1i(this.loc.uTexA, 0);
    gl.uniform1i(this.loc.uTexB, 1);

    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([22, 50, 232, 255]));
    this.blank = { texture, width: 1, height: 1 };
  }

  resize(width: number, height: number, dpr: number) {
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    const canvas = this.gl.canvas as HTMLCanvasElement;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    this.gl.viewport(0, 0, canvas.width, canvas.height);
  }

  async load(index: number, url: string): Promise<void> {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.src = url;
    await image.decode();
    if (this.disposed) return;
    const { gl } = this;
    const texture = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    this.textures[index] = { texture, width: image.naturalWidth, height: image.naturalHeight };
  }

  render(f: StageFrame) {
    const { gl, loc } = this;
    const a = this.textures[f.a] ?? this.blank;
    const b = this.textures[f.b] ?? this.blank;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, a.texture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, b.texture);

    gl.uniform2f(loc.uRes, this.width, this.height);
    gl.uniform1f(loc.uDpr, this.dpr);
    gl.uniform1f(loc.uTime, f.time % 10);
    gl.uniform3f(loc.uO, ...f.o);
    gl.uniform3f(loc.uV, ...f.v);
    gl.uniform4f(loc.uEye, ...f.eye);
    gl.uniform2f(loc.uLook, ...f.look);
    gl.uniform1f(loc.uBaseline, f.baseline);
    gl.uniform1f(loc.uZoom, f.zoom);
    gl.uniform2f(loc.uSizeA, a.width, a.height);
    gl.uniform2f(loc.uSizeB, b.width, b.height);
    gl.uniform4f(loc.uBox, ...f.box);
    gl.uniform1f(loc.uFocusA, f.focusA);
    gl.uniform1f(loc.uFocusB, f.focusB);
    gl.uniform1f(loc.uDriftA, f.driftA);
    gl.uniform1f(loc.uDriftB, f.driftB);
    gl.uniform4f(loc.uRing, ...f.ring);
    gl.uniform1f(loc.uBand, f.band);
    gl.uniform3f(loc.uBandColor, ...f.bandColor);
    gl.uniform1f(loc.uFlatB, f.flatB ? 1 : 0);
    gl.uniform3f(loc.uFlatColor, ...f.flatColor);
    gl.uniform1f(loc.uScrim, f.scrim);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose() {
    this.disposed = true;
    this.textures.forEach((t) => t && this.gl.deleteTexture(t.texture));
    this.gl.deleteTexture(this.blank.texture);
    this.gl.deleteProgram(this.program);
  }
}

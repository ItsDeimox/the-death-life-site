// Vórtice do portão das almas, portado de fx/portal_vortex.gdshader:
// espiral de fbm em faixas de borda dura (toon ramp), poço escuro no centro
// e borda acesa. Desenha num círculo sobre a arte do portal do menu.
(() => {
  "use strict";
  const tela = document.querySelector(".vortice");
  if (!tela || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const gl = tela.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return;

  const VS = `attribute vec2 p; varying vec2 uv; void main(){ uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
  const FS = `
precision mediump float;
varying vec2 uv;
uniform float t;
const vec3 deep = vec3(0.04, 0.0, 0.09);
const vec3 fringe = vec3(0.24, 0.07, 0.45);
const vec3 body = vec3(0.55, 0.2, 0.95);
const vec3 core = vec3(0.95, 0.78, 1.0);
const vec3 alma = vec3(0.44, 0.94, 0.88);

float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++){ v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
// Faixas de borda dura, como toon_ramp do jogo.
vec3 ramp(float v){
  vec3 c = mix(fringe, body, step(0.12, v));
  return mix(c, core, step(0.3, v));
}
void main(){
  vec2 d = (uv - 0.5) * 2.0;
  float r = length(d);
  if (r > 1.0) { gl_FragColor = vec4(0.0); return; }
  float ang = atan(d.y, d.x);
  float swirl = ang + r * 2.6 - t * 0.35 * 6.2831;
  vec3 q = vec3(cos(swirl) * 2.2, sin(swirl) * 2.2, r * 2.4 - t * 0.4);
  float n = fbm(q);
  float v = n * 1.2 + smoothstep(0.1, 0.9, r) * 0.35 - 0.62;
  vec3 col = deep;
  col = mix(col, ramp(v) * 1.05, step(0.0, v));
  // Fios de alma ciano que giram na borda.
  float fio = step(0.93, fract(ang * 1.5915 * 3.0 + t * 0.25 + r * 1.7)) * smoothstep(0.55, 0.95, r);
  col = mix(col, alma, fio * 0.6);
  // Borda acesa junto à pedra e poço escuro no centro.
  float borda = step(0.965, r);
  col = mix(col, core, borda * 0.8);
  float poco = 1.0 - smoothstep(0.0, 0.55, r);
  col *= 1.0 - poco * 0.9;
  // A arte do portal aparece por trás: o vórtice soma luz (mix-blend screen).
  float a = smoothstep(1.0, 0.97, r) * 0.5;
  gl_FragColor = vec4(col * a, a);
}`;

  function sh(tipo, fonte) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, fonte);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  }
  const vs = sh(gl.VERTEX_SHADER, VS);
  const fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const ut = gl.getUniformLocation(prog, "t");

  function ajusta() {
    const lado = Math.round(tela.clientWidth * Math.min(devicePixelRatio || 1, 1.5));
    tela.width = tela.height = Math.max(64, Math.min(lado, 720));
    gl.viewport(0, 0, tela.width, tela.height);
  }
  ajusta();
  addEventListener("resize", ajusta);

  let ativo = false;
  const inicio = performance.now();
  function quadro() {
    if (!ativo) return;
    gl.uniform1f(ut, (performance.now() - inicio) / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(quadro);
  }
  new IntersectionObserver(([v]) => {
    const era = ativo;
    ativo = v.isIntersecting;
    if (ativo && !era) requestAnimationFrame(quadro);
  }).observe(tela);
})();

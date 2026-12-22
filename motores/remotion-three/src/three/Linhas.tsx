// As 64 linhas do filme. Uma malha só, instanciada: cada linha é uma barra arredondada
// que pode ser fina, grossa, reta ou dobrada até fechar um anel (a dobra é feita no shader).
import * as THREE from 'three';
import { useMemo } from 'react';
import { useAnimado } from './Palco';
import { linha } from '../animations/formacoes';

export const N = 64;
const SEG = 56;

function geometria() {
  const pos: number[] = [], canto: number[] = [], idx: number[] = [];
  // seção: 4 cantos com 3 normais cada; linhas: miolo da ponta, chanfro, corpo
  const sec: number[][] = [];
  [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].forEach(([sx, sy, a]) => [0, 45, 90].forEach((d) => { const r = ((a + d) * Math.PI) / 180; sec.push([sx, sy, Math.cos(r), Math.sin(r)]); }));
  const M = sec.length, fila: [number, number][] = [[-0.5, 0], [-0.5, 0.7071]]; // [posição ao longo da barra, raio do canto]
  for (let i = 0; i <= SEG; i++) fila.push([i / SEG - 0.5, 1]);
  fila.push([0.5, 0.7071], [0.5, 0]);
  for (const [s, f] of fila) for (const c of sec) { pos.push(s, f, 0); canto.push(...c); }
  const L = fila.length;
  for (let i = 0; i < L - 1; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + ((j + 1) % M), c = a + M, d = b + M; idx.push(a, c, b, b, c, d); }
  for (let j = 1; j < M - 1; j++) { idx.push(0, j, j + 1); const o = (L - 1) * M; idx.push(o, o + j + 1, o + j); }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map(() => 0), 3));
  g.setAttribute('canto', new THREE.Float32BufferAttribute(canto, 4));
  g.setIndex(idx);
  g.instanceCount = N;
  return g;
}

const DOBRA = /* glsl */ `
attribute vec4 canto; attribute vec4 iPos; attribute vec4 iGiro; attribute vec4 iForma; attribute vec4 iCor;
varying vec4 vCor;
vec3 gira(vec4 q, vec3 v){ return v + 2.0*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
void barra(out vec3 P, out vec3 Nn){
  float Lc = max(iPos.w, 1e-4), dobra = iForma.x, w = iForma.y, h = iForma.z;
  float r = min(min(w, h)*.5, Lc*.5)*iForma.w, f = position.y, ax = sqrt(max(0.0, 1.0 - f*f)), lado = sign(position.x);
  if (f > .999) ax = 0.0;
  float s = position.x*(Lc - 2.0*r) + lado*r*ax;
  float k = dobra/Lc, a = k*s; vec2 c;
  if (abs(dobra) < 1e-3) c = vec2(s, 0.0); else { float cy = (1.0 - sin(dobra*.5)/(dobra*.5))/k; c = vec2(sin(a)/k, (1.0 - cos(a))/k - cy); }
  vec2 T2 = vec2(cos(a), sin(a)), N2 = vec2(-sin(a), cos(a));
  vec2 cr = canto.xy*(vec2(w, h)*.5 - r) + canto.zw*r*f;
  P = vec3(c + N2*cr.x, cr.y);
  Nn = normalize(vec3(N2*canto.z*f + T2*ax*lado, canto.w*f));
  P = gira(iGiro, P) + iPos.xyz; Nn = gira(iGiro, Nn);
}`;

export const Linhas = () => {
  const { malha, atr } = useMemo(() => {
    const g = geometria();
    const at = (n: string) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    const atr = { pos: at('iPos'), giro: at('iGiro'), forma: at('iForma'), cor: at('iCor') };
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 1 });
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + DOBRA)
        .replace('#include <beginnormal_vertex>', 'vec3 bP, objectNormal; barra(bP, objectNormal); vCor = iCor;')
        .replace('#include <begin_vertex>', 'vec3 transformed = bP;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vCor;')
        .replace('#include <color_fragment>', 'diffuseColor.rgb = vec3(vCor.x);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vCor.y;')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vCor.z;')
        .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, vec3(vCor.x), vCor.w);\n#include <opaque_fragment>');
    };
    const malha = new THREE.Mesh(g, m); malha.frustumCulled = false; malha.castShadow = true;
    const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    d.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + DOBRA).replace('#include <begin_vertex>', 'vec3 bP, bN; barra(bP, bN); vec3 transformed = bP;'); };
    malha.customDepthMaterial = d;
    return { malha, atr };
  }, []);
  useAnimado((t) => {
    for (let i = 0; i < N; i++) {
      const s = linha(i, t);
      atr.pos.setXYZW(i, s.x, s.y, s.z, s.L); atr.giro.setXYZW(i, s.q.x, s.q.y, s.q.z, s.q.w);
      atr.forma.setXYZW(i, s.dobra, s.w, s.h, s.canto); atr.cor.setXYZW(i, s.cor, s.metal, s.fosco, s.chapado);
    }
    for (const a of Object.values(atr)) a.needsUpdate = true;
  });
  return <primitive object={malha} />;
};

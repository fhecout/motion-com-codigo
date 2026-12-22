// Texto cinético em contornos reais (não é imagem): cada letra sobe girando por trás de uma máscara.
// Tudo é calculado no shader a partir de t, então o texto recebe o mesmo desfoque e a mesma profundidade do 3D.
import * as THREE from 'three';
import { useMemo } from 'react';
import { useAnimado } from '../three/Palco';
import { C, em, faixa } from '../animations/curvas';
import eb from './inter-ExtraBold.json';
import md from './inter-Medium.json';
import mm from './mono-Medium.json';
import mb from './mono-ExtraBold.json';

const F: any = { forte: eb, leve: md, mono: mm, monoForte: mb };
export type Fonte = 'forte' | 'leve' | 'mono' | 'monoForte';
const APERTO: Record<Fonte, number> = { forte: -0.045, leve: -0.025, mono: 0, monoForte: 0 };
const cache = new Map<string, THREE.Shape[]>();
export function contornos(fonte: Fonte, ch: string): THREE.Shape[] {
  const k = fonte + ch; if (cache.has(k)) return cache.get(k)!;
  const p = new THREE.ShapePath(); for (const [op, ...a] of F[fonte].g[ch]?.d ?? []) { if (op === 'M') p.moveTo(a[0], a[1]); else if (op === 'L') p.lineTo(a[0], a[1]); else if (op === 'Q') p.quadraticCurveTo(a[0], a[1], a[2], a[3]); else p.bezierCurveTo(a[0], a[1], a[2], a[3], a[4], a[5]); }
  const s = p.toShapes(); cache.set(k, s); return s;
}
export function medir(s: string, tam: number, fonte: Fonte = 'forte', aperto = APERTO[fonte]) {
  const x: number[] = []; let c = 0; for (let i = 0; i < s.length; i++) { x.push(c * tam); c += (F[fonte].g[s[i]]?.a ?? 0.5) + (F[fonte].k[s[i] + s[i + 1]] ?? 0) + (i < s.length - 1 ? aperto : 0); } return { x, w: c * tam };
}
const geoCache = new Map<string, THREE.BufferGeometry>();
function geo(s: string, tam: number, fonte: Fonte, alinha: string, aperto?: number) {
  const k = [s, tam, fonte, alinha, aperto].join('|'); if (geoCache.has(k)) return geoCache.get(k)!;
  const m = medir(s, tam, fonte, aperto), x0 = alinha === 'centro' ? -m.w / 2 : alinha === 'direita' ? -m.w : 0, P: number[] = [], A: number[] = [], I: number[] = []; let n = 0;
  [...s].forEach((ch, i) => { if (ch === ' ') { n++; return; } const g = new THREE.ShapeGeometry(contornos(fonte, ch), tam > 1 ? 10 : 5), p = g.attributes.position, b = P.length / 3; const adv = (F[fonte].g[ch]?.a ?? 0.5) * tam; for (let j = 0; j < p.count; j++) { P.push(p.getX(j) * tam + m.x[i] + x0, p.getY(j) * tam, 0); A.push(m.x[i] + x0 + adv / 2, n); } for (const j of g.index!.array as any) I.push(b + j); n++; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('letra', new THREE.Float32BufferAttribute(A, 2)); g.setIndex(I); g.userData.w = m.w; geoCache.set(k, g); return g;
}
const VS = /* glsl */ `
attribute vec2 letra; uniform float uT, uD, uSt, uTam, uSai, uModo; varying vec3 vP; varying float vA;
void main(){
  float p = clamp((uT - letra.y*uSt)/uD, 0., 1.); float e = 1. - pow(1. - p, 4.); float u = 1. - e; vec3 q = position;
  vec2 piv = vec2(letra.x, 0.); float a = uModo < .5 ? -u*.55 : 0.; vec2 d = q.xy - piv; d = mat2(cos(a), sin(a), -sin(a), cos(a))*d; q.xy = piv + d; q.y -= u*uTam*(uModo < .5 ? .95 : 0.);
  float s = clamp(uSai*1.35 - letra.y*.018, 0., 1.); q.y += s*s*uTam*1.15;
  vA = uModo > .5 ? step(1e-4, uT - letra.y*uSt) : 1.; vP = q; gl_Position = projectionMatrix*modelViewMatrix*vec4(q, 1.);
}`;
const FS = /* glsl */ `
uniform vec3 uCor, uCor2; uniform float uAlfa, uTam, uCorteX, uCorteD, uMasc; varying vec3 vP; varying float vA;
void main(){ if (vA < .5 || vP.x > uCorteX) discard; if (uMasc > .5 && (vP.y < -.235*uTam || vP.y > 1.02*uTam)) discard;
  gl_FragColor = vec4(mix(uCor, uCor2, step(uCorteD, vP.x)), uAlfa); }`;

export type PropsTexto = {
  s: string; tam?: number; fonte?: Fonte; x?: number; y?: number; z?: number; cor?: number; alinha?: 'centro' | 'esq' | 'direita'; aperto?: number;
  de?: number; ate?: number; passo?: number; dur?: number; modo?: 'sobe' | 'digita'; mascara?: boolean; alfa?: number; frente?: boolean;
  /** ajuste livre por quadro */ anima?: (t: number, m: THREE.Mesh, u: any) => void;
};
export const Texto = ({ s, tam = 1, fonte = 'forte', x = 0, y = 0, z = 0, cor = 1, alinha = 'centro', aperto, de = 0, ate = 1e9, passo = 0.02, dur = 0.5, modo = 'sobe', mascara = true, alfa = 1, frente, anima }: PropsTexto) => {
  const m = useMemo(() => {
    const mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, depthTest: !frente, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uD: { value: dur }, uSt: { value: passo }, uTam: { value: tam }, uSai: { value: 0 }, uModo: { value: modo === 'sobe' ? 0 : 1 }, uCor: { value: new THREE.Color(cor, cor, cor) }, uCor2: { value: new THREE.Color(cor, cor, cor) }, uAlfa: { value: alfa }, uCorteX: { value: 1e6 }, uCorteD: { value: 1e6 }, uMasc: { value: mascara ? 1 : 0 } } });
    const k = new THREE.Mesh(geo(s, tam, fonte, alinha, aperto), mat); k.frustumCulled = false; k.renderOrder = frente ? 20 : 10; return k;
  }, [s, tam, fonte, alinha]);
  useAnimado((t) => {
    m.visible = t >= de && t < ate + 0.42; if (!m.visible) return;
    const u = (m.material as THREE.ShaderMaterial).uniforms; u.uT.value = t - de; u.uSai.value = C.sai(faixa(t, ate, ate + 0.36)); m.position.set(x, y, z); m.scale.setScalar(1); m.rotation.set(0, 0, 0);
    anima?.(t, m, u);
  });
  return <primitive object={m} />;
};
export { em };

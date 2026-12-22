// Peças 3D de apoio: grupo animado, disco (íris), cartão arredondado, chaves extrudadas, imagem.
import * as THREE from 'three';
import React, { useMemo, useRef } from 'react';
import { useAnimado } from '../three/Palco';
import { em } from '../animations/curvas';
import { contornos } from '../typography/Texto';

export const Grupo: React.FC<{ anima: (t: number, g: THREE.Group) => void; children: React.ReactNode }> = ({ anima, children }) => { const r = useRef<THREE.Group>(null); useAnimado((t) => r.current && anima(t, r.current)); return <group ref={r}>{children}</group>; };
export const Disco = ({ cor, anima }: { cor: number; anima: (t: number, m: THREE.Mesh) => void }) => { const m = useMemo(() => new THREE.Mesh(new THREE.CircleGeometry(1, 128), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor, cor, cor) })), [cor]); useAnimado((t) => anima(t, m)); return <primitive object={m} />; };
export function formaCartao(w: number, h: number, r: number) { const s = new THREE.Shape(), X = w / 2, Y = h / 2; s.moveTo(-X + r, -Y); s.lineTo(X - r, -Y); s.absarc(X - r, -Y + r, r, -Math.PI / 2, 0, false); s.lineTo(X, Y - r); s.absarc(X - r, Y - r, r, 0, Math.PI / 2, false); s.lineTo(-X + r, Y); s.absarc(-X + r, Y - r, r, Math.PI / 2, Math.PI, false); s.lineTo(-X, -Y + r); s.absarc(-X + r, -Y + r, r, Math.PI, Math.PI * 1.5, false); return s; }
export const Cartao = ({ w, h, r = 0.35, e = 0.22, cor = 0.012, apaga }: { w: number; h: number; r?: number; e?: number; cor?: number; apaga?: number }) => {
  const m = useMemo(() => { const g = new THREE.ExtrudeGeometry(formaCartao(w - 0.08, h - 0.08, r), { depth: e - 0.08, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 4, curveSegments: 24 }); g.translate(0, 0, -e + 0.04); const k = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: new THREE.Color(cor, cor, cor), roughness: 0.38, metalness: 0.35 })); k.castShadow = true; return k; }, [w, h, r, e, cor]);
  useAnimado((t) => { const p = apaga ? em(t, apaga, 0.2) : 0, k = m.material as THREE.MeshPhysicalMaterial; k.color.setScalar(cor + (0.0022 - cor) * p); k.specularIntensity = 1 - p; k.metalness = 0.35 * (1 - p); k.roughness = 0.38 + 0.62 * p; });
  return <primitive object={m} />;
};
/** Chave de código extrudada: a letra "{" com volume, chanfro e material que muda ao vivo. */
export const Chave = ({ s, tam, anima }: { s: string; tam: number; anima: (t: number, m: THREE.Mesh, mat: THREE.MeshPhysicalMaterial) => void }) => {
  const m = useMemo(() => { const g = new THREE.ExtrudeGeometry(contornos('monoForte', s), { depth: 0.2, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.03, bevelSegments: 6, curveSegments: 18 }); g.computeBoundingBox(); const b = g.boundingBox!; g.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -0.1); g.scale(tam, tam, tam); const k = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.6 })); k.castShadow = true; return k; }, [s, tam]);
  useAnimado((t) => anima(t, m, m.material as THREE.MeshPhysicalMaterial)); return <primitive object={m} />;
};
export const Imagem = ({ tex, w, h }: { tex: THREE.Texture; w: number; h: number }) => { const m = useMemo(() => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })), [tex, w, h]); return <primitive object={m} />; };
/** Parede invisível que só recebe sombra: dá chão às cenas claras. */
export const Sombra = ({ z, ate, de }: { z: number; de: number; ate: number }) => { const m = useMemo(() => { const k = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.3, depthWrite: false })); k.receiveShadow = true; return k; }, []); useAnimado((t) => { m.visible = t >= de && t < ate; m.position.z = z; }); return <primitive object={m} />; };

const ONDA = /* glsl */ `uniform float forca, fase;
float relevo(vec3 p){ return sin(p.x*2.6 + fase)*sin(p.y*2.2 - fase*.8)*.55 + sin(p.z*3.1 + p.x*1.7 + fase*1.2)*.45; }
vec3 empurra(vec3 n, float r){ return n*r*(1. + forca*relevo(n)); }`;
/** Esfera procedural: o relevo é uma função do tempo calculada no shader, com a normal certa. */
export const Nucleo = ({ r, anima }: { r: number; anima: (t: number, m: THREE.Mesh, mat: THREE.MeshStandardMaterial, u: { forca: { value: number }; fase: { value: number } }) => void }) => {
  const { m, u } = useMemo(() => {
    const u = { forca: { value: 0 }, fase: { value: 0 } }, mat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + ONDA)
      .replace('#include <beginnormal_vertex>', `vec3 n0 = normalize(position), tg = normalize(cross(n0, abs(n0.y) < .9 ? vec3(0,1,0) : vec3(1,0,0))), bt = cross(n0, tg); float R0 = length(position);
        vec3 p0 = empurra(n0, R0), pa = empurra(normalize(n0 + tg*.01), R0), pb = empurra(normalize(n0 + bt*.01), R0); vec3 objectNormal = normalize(cross(pa - p0, pb - p0)); if (dot(objectNormal, n0) < 0.) objectNormal = -objectNormal;`)
      .replace('#include <begin_vertex>', 'vec3 transformed = p0;'); };
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 36), mat); m.castShadow = true; return { m, u };
  }, [r]);
  useAnimado((t) => anima(t, m, m.material as THREE.MeshStandardMaterial, u)); return <primitive object={m} />;
};

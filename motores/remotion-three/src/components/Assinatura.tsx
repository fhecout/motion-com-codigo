// Assinatura: nome em uma ou mais linhas, a última letra em contorno com os pontos do desenho à mostra,
// e o perfil digitado embaixo. Troque os textos em MARCA (tempos.ts).
import * as THREE from 'three';
import { useMemo } from 'react';
import { Texto, contornos, medir } from '../typography/Texto';
import { useAnimado } from '../three/Palco';
import { C, em } from '../animations/curvas';
import { MARCA } from '../animations/tempos';
const TAM = 1.56, X = -4.3;
const LetraAberta = ({ ch, x, y, de }: { ch: string; x: number; y: number; de: number }) => {
  const { g, linhas, pontos } = useMemo(() => {
    const g = new THREE.Group(), P: number[] = [], pts: THREE.Vector2[] = []; let total = 0; const e = 0.042;
    for (const s of contornos('forte', ch)) for (const c of [s, ...s.holes]) { const v = c.getPoints(4).map((p) => p.clone().multiplyScalar(TAM)); pts.push(...v.slice(0, -1)); if (v[0].distanceTo(v[v.length - 1]) > 1e-4) v.push(v[0]); for (let i = 0; i < v.length - 1; i++) { const a = v[i], b = v[i + 1], d = b.clone().sub(a), n = new THREE.Vector2(-d.y, d.x).normalize().multiplyScalar(e / 2), t = d.clone().normalize().multiplyScalar(e / 2), A = a.clone().sub(t), B = b.clone().add(t); P.push(A.x + n.x, A.y + n.y, 0, A.x - n.x, A.y - n.y, 0, B.x + n.x, B.y + n.y, 0, B.x + n.x, B.y + n.y, 0, A.x - n.x, A.y - n.y, 0, B.x - n.x, B.y - n.y, 0); total += 6; } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), linhas = new THREE.Mesh(G, mat); linhas.userData.total = total; g.add(linhas);
    const pontos = pts.map((p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.135, 0.135), mat); m.position.set(p.x, p.y, 0.01); g.add(m); return m; }); return { g, linhas, pontos };
  }, [ch]);
  useAnimado((t) => { g.visible = t >= de; if (!g.visible) return; g.position.set(x, y, 0.02); linhas.geometry.setDrawRange(0, Math.floor((linhas.userData.total / 6) * em(t, de, 0.7, C.pico)) * 6); pontos.forEach((p, i) => p.scale.setScalar(em(t, de + 0.08 + (i / pontos.length) * 0.6, 0.25, C.passa) || 0.0001)); });
  return <primitive object={g} />;
};
/** Onde o nome termina: é o lugar do cursor. */
export const fimDoNome = () => { const L = MARCA.linhas, u = L[L.length - 1]; return { x: X + medir(u, TAM).w, y: 1.2 - (L.length - 1) * 1.75 }; };
export const Assinatura = ({ de }: { de: number }) => {
  const L = MARCA.linhas, n = L.length, u = L[n - 1], yDe = (i: number) => 1.2 - i * 1.75, m = medir(u, TAM);
  return (
    <>
      {L.map((s, i) => <Texto key={i} s={i < n - 1 ? s : s.slice(0, -1)} tam={TAM} alinha="esq" x={X} y={yDe(i)} de={de + i * 0.14} passo={0.022} />)}
      <LetraAberta ch={u[u.length - 1]} x={X + m.x[u.length - 1]} y={yDe(n - 1)} de={de + n * 0.14 + 0.2} />
      <Texto s={MARCA.perfil} tam={0.5} fonte="mono" cor={0.62} alinha="esq" x={X + 0.05} y={yDe(n - 1) - 1.2} de={de + 0.95} modo="digita" passo={0.02} mascara={false} />
    </>
  );
};

// Palco: câmera, luz de estúdio e o "obturador". Cada quadro final é a média de vários subquadros,
// com o tempo, a posição da lente e o pixel levemente deslocados. Daí saem, de uma vez só,
// desfoque de movimento, profundidade de campo e bordas lisas, sempre iguais no preview e no render.
import * as THREE from 'three';
import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useCurrentFrame } from 'remotion';
import { FPS, claro, desdeTroca } from '../animations/tempos';
import { camera as rumo, type Olhar } from '../animations/camera';
import { linha } from '../animations/formacoes';
import { limita } from '../animations/curvas';

type Anima = (t: number) => void;
const Ctx = createContext<Set<Anima>>(new Set());
/** Registra uma função de t. Ela roda uma vez por subquadro; nunca guarda estado entre quadros. */
export function useAnimado(fn: Anima) {
  const grupo = useContext(Ctx), ref = useRef(fn);
  ref.current = fn;
  useLayoutEffect(() => { const f: Anima = (t) => ref.current(t); grupo.add(f); return () => { grupo.delete(f); }; }, [grupo]);
}

function estudio(r: THREE.WebGLRenderer) {
  const s = new THREE.Scene(), cx = (w: number, h: number, p: number[], v: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v), side: THREE.DoubleSide })); m.position.set(p[0], p[1], p[2]); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color(0.012, 0.012, 0.013);
  cx(9, 3.2, [0, 9, 2], 9); cx(1.1, 13, [-9, 1, 3], 11); cx(0.7, 11, [8.5, 2, -2], 8); cx(5, 0.5, [3, -7, 5], 2.2); cx(3, 3, [4, 4, 9], 1.4); cx(14, 0.35, [0, 1.5, -9], 6); cx(7, 9, [8, 3, 9], 0.75); cx(5, 12, [-8, 0, 8], 0.5); cx(1.2, 14, [2.5, 0, 11], 3.2); cx(0.5, 14, [-3.4, 0, 11], 4.5);
  const p = new THREE.PMREMGenerator(r), e = p.fromScene(s, 0.012, 0.1, 100).texture; p.dispose(); return e;
}

const quad = (frag: string, u: any, extra: any = {}) => new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 v; ' + frag, uniforms: u, depthTest: false, depthWrite: false, ...extra }));

export const Palco: React.FC<{ children: React.ReactNode; amostras?: number; tempoInicial?: number; desce?: number }> = ({ children, amostras = 1, tempoInicial = 0, desce = 0 }) => {
  const { gl, scene, camera, size } = useThree(), grupo = useMemo(() => new Set<Anima>(), []);
  const quadro = useCurrentFrame(), q = useRef(quadro); q.current = quadro;
  const luz = useMemo(() => { const l = new THREE.DirectionalLight(0xffffff, 1.6); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); const c = l.shadow.camera; c.left = -9; c.right = 9; c.top = 13; c.bottom = -13; c.near = 1; c.far = 60; l.shadow.bias = -0.002; l.shadow.normalBias = 0.03; return l; }, []);
  const k = useMemo(() => {
    const W = gl.domElement.width, H = gl.domElement.height;
    const a = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: true }), b = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false });
    const soma = quad('uniform sampler2D m; uniform float p; void main(){ vec4 c = texture2D(m, v); gl_FragColor = min(c, vec4(6.))*p; }', { m: { value: a.texture }, p: { value: 1 } }, { transparent: true, premultipliedAlpha: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor });
    const fim = quad(/* glsl */ `uniform sampler2D m; uniform float claro, t, brilho, vin; uniform vec2 foco, res;
      float gr(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); }
      vec3 sr(vec3 c){ return mix(c*12.92, 1.055*pow(max(c, 1e-5), vec3(1./2.4)) - .055, step(.0031308, c)); }
      void main(){
        vec4 c = texture2D(m, v); vec2 p = (v - foco)*vec2(1., res.y/res.x);
        float d = length(p); 
        vec3 esc = mix(vec3(.0148, .0148, .0155)*(1. + brilho*2.2*exp(-d*d*5.)), vec3(.0022), smoothstep(.0, 1.25, d));
        vec3 cla = mix(vec3(.93), vec3(.66, .66, .655), smoothstep(.15, 1.45, d));
        esc = mix(vec3(.0022), esc, vin); cla = mix(vec3(.93), cla, vin); vec3 f = mix(esc, cla, claro);
        vec3 o = c.rgb + f*(1. - clamp(c.a, 0., 1.));
        o = sr(clamp(o, 0., 1.));
        o += (gr(gl_FragCoord.xy + fract(t*7.31)*917.) - .5)*mix(.016, .011, claro);
        gl_FragColor = vec4(o, 1.);
      }`, { m: { value: b.texture }, claro: { value: 0 }, vin: { value: 1 }, t: { value: 0 }, brilho: { value: 1 }, foco: { value: new THREE.Vector2(0.5, 0.6) }, res: { value: new THREE.Vector2(W, H) } });
    const c1 = new THREE.Scene(), c2 = new THREE.Scene(); c1.add(soma); c2.add(fim);
    return { a, b, soma, fim, c1, c2, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  }, [gl, size.width, size.height]);
  useEffect(() => { gl.toneMapping = THREE.NoToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; scene.environment = estudio(gl); }, [gl, scene]);

  const poe = (c: THREE.PerspectiveCamera, o: Olhar) => { c.position.set(o.p[0], o.p[1], o.p[2]); c.up.set(Math.sin(o.giro), Math.cos(o.giro), 0); c.lookAt(o.a[0], o.a[1], o.a[2]); c.fov = o.fov; c.aspect = size.width / size.height; c.updateProjectionMatrix(); c.updateMatrixWorld(); };
  const v0 = useMemo(() => new THREE.Vector3(), []), v1 = useMemo(() => new THREE.Vector3(), []);
  /** Quantos subquadros este quadro pede: mede quanto as linhas andam na tela com o obturador aberto. */
  const conta = (c: THREE.PerspectiveCamera, t0: number, t1: number) => {
    let m = 0; const A: number[] = []; poe(c, rumo(t0)); for (let i = 0; i < 64; i += 7) { const s = linha(i, t0); v0.set(s.x, s.y, s.z).project(c); A.push(v0.x, v0.y); }
    poe(c, rumo(t1)); for (let i = 0, j = 0; i < 64; i += 7, j += 2) { const s = linha(i, t1); v1.set(s.x, s.y, s.z).project(c); if (Math.abs(v1.x) < 1.3 && Math.abs(v1.y) < 1.3) m = Math.max(m, Math.hypot((v1.x - A[j]) * 540, (v1.y - A[j + 1]) * 960)); }
    return m;
  };
  useFrame(() => {
    const t = q.current / FPS + tempoInicial, c = camera as THREE.PerspectiveCamera, OB = 0.55 / FPS, o0 = rumo(t);
    let n = 1; if (amostras > 1) n = Math.round(limita(Math.max(conta(c, t, t + OB) / 3.2, o0.lente > 0 ? 10 : 0), amostras, amostras * 5));
    const cl = claro(t) ? 1 : 0; scene.environmentIntensity = cl ? 1.15 : 1.25; scene.environmentRotation.set(0, t * 0.35, 0);
    if (!luz.parent) { scene.add(luz); scene.add(luz.target); }
    luz.intensity = cl ? 1.5 : 0; luz.castShadow = !!cl;
    gl.setClearColor(0x000000, 0); gl.autoClear = true;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, ts = n > 1 ? t + (u - 0.5) * OB : t;
      const jx = n > 1 ? ((i * 0.7548776662 + 0.5) % 1) - 0.5 : 0, jy = n > 1 ? ((i * 0.5698402910 + 0.5) % 1) - 0.5 : 0;
      grupo.forEach((f) => f(ts)); const o = rumo(ts); poe(c, o);
      const e = c.projectionMatrix.elements; e[8] += (jx * 2) / k.a.width; e[9] += ((jy + desce) * 2) / k.a.height; // desce: desloca o quadro inteiro, em pixels
      if (o.lente > 0 && n > 1) { const r = o.lente * Math.sqrt(u), th = i * 2.399963, dx = Math.cos(th) * r, dy = Math.sin(th) * r, z = o.foco; c.updateMatrixWorld(); v0.set(1, 0, 0).applyQuaternion(c.quaternion).multiplyScalar(dx); v1.set(0, 1, 0).applyQuaternion(c.quaternion).multiplyScalar(dy); c.position.add(v0).add(v1); c.updateMatrixWorld(); e[8] -= (e[0] * dx) / z; e[9] -= (e[5] * dy) / z; }
      c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
      const la = Math.cos(i * 2.399963) * 1.3 * Math.sqrt(u), lb = Math.sin(i * 2.399963) * 1.3 * Math.sqrt(u);
      luz.target.position.set(o.a[0], o.a[1], 0); luz.position.set(o.a[0] - 7 + la, o.a[1] + 13 + lb, 22);
      gl.setRenderTarget(k.a); gl.clear(); gl.render(scene, c);
      (k.soma.material as THREE.ShaderMaterial).uniforms.p.value = 1 / n;
      gl.setRenderTarget(k.b); gl.autoClear = i === 0; gl.render(k.c1, k.cam); gl.autoClear = true;
    }
    const U = (k.fim.material as THREE.ShaderMaterial).uniforms; U.claro.value = cl; U.vin.value = desdeTroca(t); U.t.value = t; U.brilho.value = o0.brilho; U.foco.value.set(0.5, o0.luzY);
    gl.setRenderTarget(null); gl.render(k.c2, k.cam);
  }, 1);
  return <Ctx.Provider value={grupo}>{children}</Ctx.Provider>;
};

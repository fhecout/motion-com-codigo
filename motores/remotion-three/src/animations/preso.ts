import { camera } from './camera';
/** Mantém o texto de frente para a câmera e parado na tela, mesmo com a câmera viajando. */
export const preso = (x: number, y: number) => (t: number, m: any) => { const o = camera(t); m.position.set(o.p[0], o.p[1], o.p[2]); m.up.set(Math.sin(o.giro), Math.cos(o.giro), 0); m.lookAt(2 * o.p[0] - o.a[0], 2 * o.p[1] - o.a[1], 2 * o.p[2] - o.a[2]); m.translateY(y); m.translateZ(-27); m.translateX(x); };

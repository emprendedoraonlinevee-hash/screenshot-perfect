/**
 * Pájaros decorativos que se posan en la copa de los árboles frutales.
 * Solo es visual: el estado vive fuera de GameState, así que no entra al guardado
 * ni afecta a la cosecha ni a ninguna regla del modelo.
 */

export type BirdColor = 'red' | 'blue' | 'yellow';
export type BirdPhase = 'fly-in' | 'perch' | 'fly-out';
export type BirdPose = 'fly-up' | 'fly-down' | 'perch' | 'tail' | 'peck';

/** Punto de posada: copa de un árbol frutal, en coordenadas del mundo. */
export interface PerchTarget { id: string; x: number; y: number; }
/** Rectángulo visible en coordenadas del mundo (desde donde entran y salen los pájaros). */
export interface ViewRect { left: number; right: number; top: number; bottom: number; }
/** Lo que el renderer necesita para dibujar un pájaro en este instante. */
export interface BirdView { x: number; y: number; color: BirdColor; pose: BirdPose; facing: 1 | -1; }

interface Bird {
  id: number;
  color: BirdColor;
  phase: BirdPhase;
  perchId: string;
  fromX: number; fromY: number;
  toX: number; toY: number;
  facing: 1 | -1;
  start: number; end: number;
  perchStart: number; perchUntil: number;
}

/** Máximo de pájaros a la vez en toda la isla. */
export const MAX_BIRDS = 2;
export const BIRD_SPAWN_MIN_MS = 10_000;
export const BIRD_SPAWN_MAX_MS = 30_000;
export const BIRD_FLIGHT_MS = 2_400;
export const BIRD_PERCH_MIN_MS = 4_000;
export const BIRD_PERCH_MAX_MS = 7_000;
/** Tamaño de cada píxel del pájaro en unidades del mundo. */
export const BIRD_PIXEL = 2;

export const BIRD_COLORS: Record<BirdColor, string> = { red: '#e53935', blue: '#1e88e5', yellow: '#fdd835' };
const BIRD_COLOR_LIST: readonly BirdColor[] = ['red', 'blue', 'yellow'];
const PIXEL_COLORS: Record<string, string | undefined> = { b: '#ff9800', w: '#3e2f2a', e: '#111111', f: '#6d4c41' };

const HOVER_PX = 26;
const EDGE_MARGIN_PX = 24;
const ARC_PX = 14;
const FLAP_MS = 150;
const PECK_CYCLE_MS = 1600, PECK_MS = 260;
const TAIL_CYCLE_MS = 1100, TAIL_MS = 200;

/** Sprites de 3×3 píxeles. x = cuerpo y color del pájaro, b = pico, w = ala, e = ojo, f = patas, . = vacío. */
export const BIRD_FRAMES: Record<BirdPose, readonly string[]> = {
  'fly-up': ['w.w', '.xb', '...'],
  'fly-down': ['...', '.xb', 'w.w'],
  perch: ['...', 'exb', '.f.'],
  tail: ['x..', 'xxb', '.f.'],
  peck: ['...', 'exb', 'bf.'],
};

/** Píxeles de un pájaro en este instante, con su posición y color ya resueltos. */
export function birdPixels(view: BirdView): Array<{ x: number; y: number; color: string }> {
  const rows = BIRD_FRAMES[view.pose];
  const out: Array<{ x: number; y: number; color: string }> = [];
  rows.forEach((row, r) => {
    for (let col = 0; col < row.length; col++) {
      const srcCol = view.facing === 1 ? col : row.length - 1 - col;
      const ch = row[srcCol]!;
      if (ch === '.') continue;
      const color = ch === 'x' ? BIRD_COLORS[view.color] : PIXEL_COLORS[ch];
      if (!color) continue;
      out.push({
        x: Math.round(view.x + (col - 1.5) * BIRD_PIXEL),
        y: Math.round(view.y + (r - 1.5) * BIRD_PIXEL),
        color,
      });
    }
  });
  return out;
}

function clamp01(v: number): number { return Math.min(1, Math.max(0, v)); }

function pointAt(bird: Bird, now: number): { x: number; y: number } {
  if (bird.phase === 'perch') return { x: bird.toX, y: bird.toY };
  const t = clamp01((now - bird.start) / (bird.end - bird.start));
  const e = t * t * (3 - 2 * t);
  return {
    x: bird.fromX + (bird.toX - bird.fromX) * e,
    y: bird.fromY + (bird.toY - bird.fromY) * e - Math.sin(Math.PI * t) * ARC_PX,
  };
}

function poseAt(bird: Bird, now: number): BirdPose {
  if (bird.phase !== 'perch') return Math.floor(now / FLAP_MS) % 2 === 0 ? 'fly-up' : 'fly-down';
  const local = now - bird.perchStart + bird.id * 350;
  if (local % PECK_CYCLE_MS < PECK_MS) return 'peck';
  if (local % TAIL_CYCLE_MS < TAIL_MS) return 'tail';
  return 'perch';
}

/**
 * Gestiona los pájaros: aparecen cada 10–30 s desde un borde de la vista,
 * se posan en una copa libre, esperan unos segundos y se van volando.
 */
export class BirdSystem {
  private birds: Bird[] = [];
  private nextId = 1;
  private nextSpawnAt: number | null = null;

  constructor(private readonly random: () => number = Math.random) {}

  get count(): number { return this.birds.length; }

  update(now: number, perches: readonly PerchTarget[], view: ViewRect): void {
    if (this.nextSpawnAt === null) this.nextSpawnAt = now + this.span(BIRD_SPAWN_MIN_MS, BIRD_SPAWN_MAX_MS);

    for (const bird of this.birds) {
      if (bird.phase === 'fly-in' && now >= bird.end) {
        bird.phase = 'perch';
        bird.perchStart = now;
        bird.perchUntil = now + this.span(BIRD_PERCH_MIN_MS, BIRD_PERCH_MAX_MS);
      }
      if (bird.phase === 'perch' && (now >= bird.perchUntil || !perches.some(p => p.id === bird.perchId))) {
        this.leave(bird, now, view);
      }
    }
    this.birds = this.birds.filter(b => !(b.phase === 'fly-out' && now >= b.end));

    if (now >= this.nextSpawnAt) {
      this.nextSpawnAt = now + this.span(BIRD_SPAWN_MIN_MS, BIRD_SPAWN_MAX_MS);
      if (this.birds.length < MAX_BIRDS) this.spawn(now, perches, view);
    }
  }

  views(now: number): BirdView[] {
    return this.birds.map(bird => {
      const p = pointAt(bird, now);
      return { x: p.x, y: p.y, color: bird.color, pose: poseAt(bird, now), facing: bird.facing };
    });
  }

  private span(min: number, max: number): number {
    return min + this.random() * (max - min);
  }

  private spawn(now: number, perches: readonly PerchTarget[], view: ViewRect): void {
    const busy = new Set(this.birds.map(b => b.perchId));
    const free = perches.filter(p => !busy.has(p.id));
    if (free.length === 0) return;
    const perch = free[Math.floor(this.random() * free.length)]!;
    const fromRight = this.random() < 0.5;
    const fromX = fromRight ? view.right + EDGE_MARGIN_PX : view.left - EDGE_MARGIN_PX;
    const fromY = perch.y - HOVER_PX - this.random() * 20;
    const color = BIRD_COLOR_LIST[Math.floor(this.random() * BIRD_COLOR_LIST.length)]!;
    this.birds.push({
      id: this.nextId++,
      color,
      phase: 'fly-in',
      perchId: perch.id,
      fromX, fromY,
      toX: perch.x, toY: perch.y,
      facing: perch.x > fromX ? 1 : -1,
      start: now,
      end: now + BIRD_FLIGHT_MS,
      perchStart: now,
      perchUntil: now,
    });
  }

  private leave(bird: Bird, now: number, view: ViewRect): void {
    const p = pointAt(bird, now);
    const midX = (view.left + view.right) / 2;
    const exitX = p.x < midX ? view.left - EDGE_MARGIN_PX : view.right + EDGE_MARGIN_PX;
    bird.phase = 'fly-out';
    bird.fromX = p.x;
    bird.fromY = p.y;
    bird.toX = exitX;
    bird.toY = p.y - HOVER_PX;
    bird.facing = exitX > p.x ? 1 : -1;
    bird.start = now;
    bird.end = now + BIRD_FLIGHT_MS;
  }
}

/**
 * Pájaros decorativos que se posan en la copa de los árboles.
 * Solo es visual: el estado vive fuera de GameState, así que no entra al guardado
 * ni afecta a la cosecha ni a ninguna regla del modelo.
 */

export type BirdColor = 'red' | 'blue' | 'yellow';
export type BirdPhase = 'fly-in' | 'perch' | 'fly-out';
export type BirdPose = 'fly-up' | 'fly-down' | 'perch' | 'tail' | 'peck';

/** Árbol que puede recibir pájaros: punto de anclaje de su copa, en coordenadas del mundo. */
export interface PerchTarget { id: string; x: number; y: number; }
/** Rectángulo visible en coordenadas del mundo (desde donde entran y salen los pájaros). */
export interface ViewRect { left: number; right: number; top: number; bottom: number; }
/** Lo que el renderer necesita para dibujar un pájaro en este instante. */
export interface BirdView { x: number; y: number; color: BirdColor; pose: BirdPose; facing: 1 | -1; }

interface Bird {
  id: number;
  color: BirdColor;
  phase: BirdPhase;
  treeId: string;
  slot: number;
  fromX: number; fromY: number;
  toX: number; toY: number;
  facing: 1 | -1;
  start: number; end: number;
  perchStart: number; perchUntil: number;
}

/** Cada árbol recibe una bandada de este tamaño. */
export const FLOCK_SIZE = 3;
/** Intervalo aleatorio entre bandadas de un mismo árbol. */
export const BIRD_SPAWN_MIN_MS = 10_000;
export const BIRD_SPAWN_MAX_MS = 30_000;
export const BIRD_FLIGHT_MS = 2_400;
export const BIRD_PERCH_MIN_MS = 4_000;
export const BIRD_PERCH_MAX_MS = 7_000;
/** Pausa entre un pájaro de la bandada y el siguiente al salir del borde. */
const FLOCK_STEP_MS = 260;
/** Tamaño de cada píxel del pájaro en unidades del mundo. */
export const BIRD_PIXEL = 2;

export const BIRD_COLORS: Record<BirdColor, string> = { red: '#e53935', blue: '#1e88e5', yellow: '#fdd835' };
const BIRD_COLOR_LIST: readonly BirdColor[] = ['red', 'blue', 'yellow'];
const PIXEL_COLORS: Record<string, string | undefined> = { b: '#ff9800', w: '#3e2f2a', e: '#111111', f: '#6d4c41' };

/** Ranuras de posada dentro de la copa, relativas al ancla del árbol. */
const SLOT_DX = [-26, 0, 26] as const;
const SLOT_DY = [-4, 3, -4] as const;

const HOVER_PX = 26;
const EDGE_MARGIN_PX = 24;
const ARC_PX = 14;
const FLAP_MS = 150;
const PECK_CYCLE_MS = 1600, PECK_MS = 260;
const TAIL_CYCLE_MS = 1100, TAIL_MS = 200;

/** Sprites de 3×3 píxeles. x = cuerpo del color del pájaro, b = pico, w = ala, e = ojo, f = patas, . = vacío. */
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
 * Cada árbol tiene su propio temporizador (10–30 s). Cuando vence y no tiene bandada,
 * llega una bandada de tres pájaros volando desde un borde visible, se posa en la copa,
 * picotea o mueve la cola un rato y se va.
 */
export class BirdSystem {
  private birds: Bird[] = [];
  private nextId = 1;
  private timers = new Map<string, number>();

  constructor(private readonly random: () => number = Math.random) {}

  get count(): number { return this.birds.length; }

  update(now: number, trees: readonly PerchTarget[], view: ViewRect): void {
    const present = new Set(trees.map(t => t.id));
    for (const id of [...this.timers.keys()]) if (!present.has(id)) this.timers.delete(id);

    for (const bird of this.birds) {
      if (bird.phase === 'fly-in' && now >= bird.end) {
        bird.phase = 'perch';
        bird.perchStart = now;
        bird.perchUntil = now + this.span(BIRD_PERCH_MIN_MS, BIRD_PERCH_MAX_MS);
        bird.facing = this.random() < 0.5 ? 1 : -1;
      }
      if (bird.phase === 'perch' && (now >= bird.perchUntil || !present.has(bird.treeId))) {
        this.leave(bird, now, view);
      }
    }
    this.birds = this.birds.filter(b => !(b.phase === 'fly-out' && now >= b.end));

    for (const tree of trees) {
      let due = this.timers.get(tree.id);
      if (due === undefined) {
        due = now + this.span(BIRD_SPAWN_MIN_MS, BIRD_SPAWN_MAX_MS);
        this.timers.set(tree.id, due);
      }
      if (now >= due) {
        this.timers.set(tree.id, now + this.span(BIRD_SPAWN_MIN_MS, BIRD_SPAWN_MAX_MS));
        if (!this.birds.some(b => b.treeId === tree.id)) this.spawnFlock(now, tree, view);
      }
    }
  }

  /** Pájaros visibles en este instante. Los de una bandada que aún no sale no se dibujan. */
  views(now: number): BirdView[] {
    return this.birds
      .filter(bird => now >= bird.start)
      .map(bird => {
        const p = pointAt(bird, now);
        return { x: p.x, y: p.y, color: bird.color, pose: poseAt(bird, now), facing: bird.facing };
      });
  }

  private span(min: number, max: number): number {
    return min + this.random() * (max - min);
  }

  private spawnFlock(now: number, tree: PerchTarget, view: ViewRect): void {
    const fromRight = this.random() < 0.5;
    for (let slot = 0; slot < FLOCK_SIZE; slot++) {
      const start = now + slot * FLOCK_STEP_MS;
      const toX = tree.x + SLOT_DX[slot]!;
      const toY = tree.y + SLOT_DY[slot]!;
      const fromX = fromRight ? view.right + EDGE_MARGIN_PX : view.left - EDGE_MARGIN_PX;
      const fromY = toY - HOVER_PX - this.random() * 24;
      const color = BIRD_COLOR_LIST[Math.floor(this.random() * BIRD_COLOR_LIST.length)]!;
      this.birds.push({
        id: this.nextId++,
        color,
        phase: 'fly-in',
        treeId: tree.id,
        slot,
        fromX, fromY,
        toX, toY,
        facing: toX > fromX ? 1 : -1,
        start,
        end: start + BIRD_FLIGHT_MS,
        perchStart: start,
        perchUntil: start,
      });
    }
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

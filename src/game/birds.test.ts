import { describe, expect, it } from "vitest";
import {
  BIRD_FLIGHT_MS,
  BIRD_PERCH_MAX_MS,
  BIRD_SPAWN_MAX_MS,
  BIRD_SPAWN_MIN_MS,
  BirdSystem,
  FLOCK_SIZE,
  birdPixels,
  type BirdView,
  type PerchTarget,
  type ViewRect,
} from "./birds";
import { perchTrees } from "./renderer";
import { entity } from "./model";

const view: ViewRect = { left: 0, right: 1000, top: 0, bottom: 800 };
const trees: PerchTarget[] = [
  { id: "a", x: 300, y: 400 },
  { id: "b", x: 700, y: 420 },
];
const oneTree: PerchTarget[] = [trees[0]!];

/** Valor fijo en [0,1): fija los intervalos al mínimo (0) o al máximo (0.999). */
const fixed = (v: number) => () => v;

/** Generador pseudoaleatorio determinista (mulberry32) para las pruebas. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("bandadas en los árboles", () => {
  it("el primer intervalo mínimo llega una bandada de tres pájaros", () => {
    const sys = new BirdSystem(fixed(0));
    sys.update(0, oneTree, view);
    sys.update(BIRD_SPAWN_MIN_MS - 1, oneTree, view);
    expect(sys.count).toBe(0);
    sys.update(BIRD_SPAWN_MIN_MS, oneTree, view);
    expect(sys.count).toBe(FLOCK_SIZE);
  });

  it("el intervalo máximo es de 30 segundos", () => {
    const sys = new BirdSystem(fixed(0.999));
    sys.update(0, oneTree, view);
    const due = BIRD_SPAWN_MIN_MS + 0.999 * (BIRD_SPAWN_MAX_MS - BIRD_SPAWN_MIN_MS);
    sys.update(due - 1, oneTree, view);
    expect(sys.count).toBe(0);
    sys.update(due, oneTree, view);
    expect(sys.count).toBe(FLOCK_SIZE);
    expect(due).toBeLessThanOrEqual(BIRD_SPAWN_MAX_MS);
  });

  it("cada árbol tiene como máximo una bandada, aunque haya varios árboles", () => {
    let overall = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const sys = new BirdSystem(seeded(seed));
      for (let t = 0; t <= 10 * 60_000; t += 100) {
        sys.update(t, trees, view);
        expect(sys.count).toBeLessThanOrEqual(FLOCK_SIZE * trees.length);
        overall = Math.max(overall, sys.count);
      }
    }
    expect(overall).toBe(FLOCK_SIZE * trees.length);
  });

  it("la bandada entra desde un borde visible y los tres se posan en puntos distintos", () => {
    const sys = new BirdSystem(fixed(0));
    sys.update(0, oneTree, view);
    const spawn = BIRD_SPAWN_MIN_MS;
    sys.update(spawn, oneTree, view);
    const first = sys.views(spawn)[0]!;
    expect(first.x === view.left - 24 || first.x === view.right + 24).toBe(true);
    const landed = sys.views(spawn + BIRD_FLIGHT_MS + 600);
    expect(landed.length).toBe(FLOCK_SIZE);
    expect(new Set(landed.map(b => b.x)).size).toBe(FLOCK_SIZE);
  });

  it("si el árbol desaparece, la bandada se va", () => {
    const sys = new BirdSystem(fixed(0));
    sys.update(0, oneTree, view);
    sys.update(BIRD_SPAWN_MIN_MS, oneTree, view);
    const landedAt = BIRD_SPAWN_MIN_MS + BIRD_FLIGHT_MS + 600;
    sys.update(landedAt, oneTree, view);
    sys.update(landedAt + 100, [], view);
    const leaving = sys.views(landedAt + 100 + BIRD_FLIGHT_MS / 2);
    expect(leaving.every(b => b.x !== 300)).toBe(true);
    sys.update(landedAt + 100 + BIRD_FLIGHT_MS + 1, [], view);
    expect(sys.count).toBe(0);
  });

  it("después de posarse, cada pájaro se va volando y desaparece", () => {
    const sys = new BirdSystem(fixed(0));
    sys.update(0, oneTree, view);
    const spawn = BIRD_SPAWN_MIN_MS;
    const gone = spawn + BIRD_FLIGHT_MS + 600 + BIRD_PERCH_MAX_MS + BIRD_FLIGHT_MS + 600;
    for (let t = spawn; t < gone; t += 50) sys.update(t, [], view);
    expect(sys.count).toBe(0);
  });

  it("no aparece nada si no hay árboles que reciban pájaros", () => {
    const sys = new BirdSystem(fixed(0));
    sys.update(0, [], view);
    sys.update(BIRD_SPAWN_MAX_MS * 2, [], view);
    expect(sys.count).toBe(0);
  });

  it("la bandada muestra al menos tres poses distintas, mirando a ambos lados y picoteando", () => {
    const poses = new Set<string>();
    const facings = new Set<number>();
    for (let seed = 1; seed <= 5; seed++) {
      const sys = new BirdSystem(seeded(seed));
      let spawn = -1;
      for (let t = 0; spawn < 0; t += 100) {
        sys.update(t, oneTree, view);
        if (sys.count > 0) spawn = t;
      }
      const perchFrom = spawn + BIRD_FLIGHT_MS + 600;
      for (let t = perchFrom; t < perchFrom + 3000; t += 20) {
        sys.update(t, oneTree, view);
        for (const b of sys.views(t)) {
          poses.add(b.pose);
          facings.add(b.facing);
        }
      }
    }
    expect(poses.has("peck")).toBe(true);
    expect(poses.has("tail")).toBe(true);
    expect(poses.has("perch")).toBe(true);
    expect(facings).toEqual(new Set([1, -1]));
  });
});

describe("píxeles del pájaro", () => {
  const base: BirdView = { x: 100, y: 100, color: "red", pose: "perch", facing: 1 };

  it("cada sprite tiene como máximo 9 píxeles y usa el color del pájaro", () => {
    for (const pose of ["fly-up", "fly-down", "perch", "tail", "peck"] as const) {
      const px = birdPixels({ ...base, pose });
      expect(px.length).toBeLessThanOrEqual(9);
      expect(px.some(p => p.color === "#e53935")).toBe(true);
    }
  });

  it("mirar a la izquierda invierte el pico", () => {
    const right = birdPixels(base);
    const left = birdPixels({ ...base, facing: -1 });
    const beakRight = right.find(p => p.color === "#ff9800")!;
    const beakLeft = left.find(p => p.color === "#ff9800")!;
    expect(beakRight.x).toBeGreaterThan(base.x);
    expect(beakLeft.x).toBeLessThan(base.x);
  });
});

describe("árboles que reciben pájaros", () => {
  it("incluye el árbol normal y el manzano, pero no el bananero ni el cocotero", () => {
    const tree = entity("tree1", "TREE", "Árbol", 100, 100, 104, 140, 0, 0, true);
    const apple = entity("apple1", "APPLE_TREE", "Manzano", 300, 100, 100, 100, 0, 0, true);
    const banana = entity("banana1", "BANANA_TREE", "Bananero", 500, 100, 100, 100, 0, 0, true);
    const coconut = entity("coconut1", "COCONUT_TREE", "Cocotero", 700, 100, 100, 100, 0, 0, true);
    expect(perchTrees([tree, apple, banana, coconut]).map(p => p.id)).toEqual(["tree1", "apple1"]);
  });

  it("excluye tocones y árboles eliminados", () => {
    const stump = { ...entity("tree2", "TREE", "Árbol", 100, 100, 104, 140, 0, 0, true), stumpUntil: 999 };
    const removed = { ...entity("apple2", "APPLE_TREE", "Manzano", 300, 100, 100, 100, 0, 0, true), removed: true };
    const fruitStump = { ...entity("apple-stump", "APPLE_TREE", "Manzano", 500, 100, 100, 100, 0, 0, true), stumpUntil: 999 };
    expect(perchTrees([stump, removed, fruitStump])).toEqual([]);
  });
});

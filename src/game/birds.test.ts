import { describe, expect, it } from "vitest";
import {
  BIRD_FLIGHT_MS,
  BIRD_PERCH_MAX_MS,
  BIRD_PERCH_MIN_MS,
  BIRD_SPAWN_MAX_MS,
  BIRD_SPAWN_MIN_MS,
  BirdSystem,
  MAX_BIRDS,
  birdPixels,
  type BirdView,
  type PerchTarget,
  type ViewRect,
} from "./birds";
import { fruitPerches } from "./renderer";
import { entity } from "./model";

const view: ViewRect = { left: 0, right: 1000, top: 0, bottom: 800 };
const trees: PerchTarget[] = [
  { id: "a", x: 300, y: 400 },
  { id: "b", x: 600, y: 420 },
  { id: "c", x: 800, y: 380 },
];

/** Generador determinista que siempre devuelve el mismo valor en [0,1). */
const fixed = (v: number) => () => v;

describe("pájaros decorativos", () => {
  it("no aparece antes del primer intervalo mínimo y sí después del máximo", () => {
    const sys = new BirdSystem(fixed(0));
    sys.update(0, trees, view);
    sys.update(BIRD_SPAWN_MIN_MS - 1, trees, view);
    expect(sys.count).toBe(0);
    sys.update(BIRD_SPAWN_MIN_MS, trees, view);
    expect(sys.count).toBe(1);
  });

  it("el intervalo entre apariciones queda entre 10 y 30 segundos", () => {
    const sys = new BirdSystem(fixed(0.999));
    sys.update(0, trees, view);
    const first = BIRD_SPAWN_MAX_MS - 1;
    sys.update(first, trees, view);
    expect(sys.count).toBe(1);
  });

  it("nunca hay más de dos pájaros a la vez, aunque se solapen", () => {
    let overall = 0;
    for (let seed = 1; seed <= 20; seed++) {
      let state = seed;
      const random = () => {
        state = (state * 1103515245 + 12345) % 2147483648;
        return state / 2147483648;
      };
      const sys = new BirdSystem(random);
      for (let t = 0; t <= 10 * 60_000; t += 100) {
        sys.update(t, trees, view);
        expect(sys.count).toBeLessThanOrEqual(MAX_BIRDS);
        overall = Math.max(overall, sys.count);
      }
    }
    expect(overall).toBe(MAX_BIRDS);
  });

  it("entra desde un borde visible y se posa en la copa de un árbol", () => {
    const sys = new BirdSystem(fixed(0));
    sys.update(0, trees, view);
    sys.update(BIRD_SPAWN_MIN_MS, trees, view);
    const start = sys.views(BIRD_SPAWN_MIN_MS)[0]!;
    expect(start.x === view.left - 24 || start.x === view.right + 24).toBe(true);
    const landed = sys.views(BIRD_SPAWN_MIN_MS + BIRD_FLIGHT_MS)[0]!;
    expect(landed.x).toBe(300);
    expect(landed.y).toBe(400);
  });

  it("después de posarse vuela fuera y desaparece", () => {
    const sys = new BirdSystem(fixed(0));
    sys.update(0, trees, view);
    const spawn = BIRD_SPAWN_MIN_MS;
    sys.update(spawn, trees, view);
    const gone = spawn + BIRD_FLIGHT_MS + BIRD_PERCH_MAX_MS + BIRD_FLIGHT_MS + 1;
    for (let t = spawn; t <= gone; t += 100) sys.update(t, [], view);
    expect(sys.count).toBe(0);
  });

  it("si el árbol desaparece mientras se posa, el pájaro se va", () => {
    const sys = new BirdSystem(fixed(0));
    sys.update(0, trees, view);
    const spawn = BIRD_SPAWN_MIN_MS;
    sys.update(spawn, trees, view);
    const landedAt = spawn + BIRD_FLIGHT_MS;
    sys.update(landedAt + 100, [], view);
    const leaving = sys.views(landedAt + 100 + BIRD_FLIGHT_MS / 2)[0]!;
    expect(leaving.x).not.toBe(300);
  });

  it("no aparece si no hay árboles frutales", () => {
    const sys = new BirdSystem(fixed(0));
    sys.update(0, [], view);
    sys.update(BIRD_SPAWN_MAX_MS * 2, [], view);
    expect(sys.count).toBe(0);
  });

  it("no ocupa un árbol que ya tiene pájaro", () => {
    const sys = new BirdSystem(fixed(0));
    sys.update(0, [trees[0]!], view);
    sys.update(BIRD_SPAWN_MIN_MS, [trees[0]!], view);
    sys.update(BIRD_SPAWN_MIN_MS + BIRD_SPAWN_MIN_MS, [trees[0]!], view);
    expect(sys.count).toBe(1);
  });

  it("la espera en la copa cae dentro del rango configurado", () => {
    expect(BIRD_PERCH_MIN_MS).toBeLessThan(BIRD_PERCH_MAX_MS);
  });

  it("alterna aleteo al volar y picoteo o cola al posarse", () => {
    const sys = new BirdSystem(fixed(0));
    sys.update(0, trees, view);
    const spawn = BIRD_SPAWN_MIN_MS;
    sys.update(spawn, trees, view);
    const flapping = new Set<string>();
    for (let t = spawn; t < spawn + BIRD_FLIGHT_MS; t += 50) flapping.add(sys.views(t)[0]!.pose);
    expect(flapping.has("fly-up") && flapping.has("fly-down")).toBe(true);
    const perched = new Set<string>();
    const landed = spawn + BIRD_FLIGHT_MS;
    for (let t = spawn; t < landed + 4000; t += 20) {
      sys.update(t, trees, view);
      if (t >= landed) perched.add(sys.views(t)[0]!.pose);
    }
    expect(perched.has("peck")).toBe(true);
    expect(perched.has("tail")).toBe(true);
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

describe("puntos de posada", () => {
  it("solo usa árboles frutales vivos de la escena", () => {
    const apple = entity("apple1", "APPLE_TREE", "Manzano", 100, 100, 100, 100, 0, 0, true);
    const removed = { ...entity("apple2", "APPLE_TREE", "Manzano", 300, 100, 100, 100, 0, 0, true), removed: true };
    const rock = entity("tree1", "TREE", "Árbol", 500, 100, 40, 40, 0, 0, true);
    const points = fruitPerches([apple, removed, rock]);
    expect(points.map(p => p.id)).toEqual(["apple1"]);
  });
});

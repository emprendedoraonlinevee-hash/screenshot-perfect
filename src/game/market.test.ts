import { describe, expect, it } from "vitest";
import { bounds, footprint, initialState, MARKET_FLOOR, movePlayer, overlaps, sceneEntities, travel, walkBounds, type Entity, type GameState } from "./model";

/** Radio de interacción del motor: distancia desde el centro de la base de la entidad hasta el jugador. */
const INTERACT_RADIUS = 50;
const baseCenter = (e: Entity) => ({ x: e.x + e.w / 2, y: e.y + e.h });
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

/** Puntos caminables del piso del mercado, cada 10 px. */
function floorPoints(): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  const b = walkBounds("MARKET_INTERIOR");
  for (let x = b.x; x <= b.x + b.w; x += 10) for (let y = b.y; y <= b.y + b.h; y += 10) out.push({ x, y });
  return out;
}

function marketState(): GameState {
  const s = initialState(0);
  travel(s, "MARKET_INTERIOR");
  return s;
}

describe("mercado: interior", () => {
  it("al entrar, el jugador aparece dentro del piso y en la parte inferior de la sala", () => {
    const s = marketState();
    expect(s.player.x).toBeGreaterThanOrEqual(MARKET_FLOOR.x);
    expect(s.player.x).toBeLessThanOrEqual(MARKET_FLOOR.x + MARKET_FLOOR.w);
    expect(s.player.y).toBeGreaterThan(MARKET_FLOOR.y + MARKET_FLOOR.h / 2);
    expect(s.player.y).toBeLessThanOrEqual(MARKET_FLOOR.y + MARKET_FLOOR.h);
  });

  it("al aparecer no hay salida ni NPC al alcance (no se muestra E sin querer)", () => {
    const s = marketState();
    for (const e of sceneEntities(s)) {
      if (e.id === "exit" || e.asset.startsWith("NPC_")) expect(dist(s.player, baseCenter(e))).toBeGreaterThan(INTERACT_RADIUS);
    }
  });

  it("la salida se alcanza desde el borde inferior del piso", () => {
    const s = marketState();
    const exit = sceneEntities(s).find((e) => e.id === "exit");
    if (!exit) throw new Error("Missing exit");
    const edge = { x: 550, y: MARKET_FLOOR.y + MARKET_FLOOR.h };
    expect(dist(edge, baseCenter(exit))).toBeLessThanOrEqual(INTERACT_RADIUS);
  });

  it.each(["luis", "marta", "oto"])("%s se alcanza desde el piso frente a su mostrador", (id) => {
    const s = marketState();
    const npc = sceneEntities(s).find((e) => e.id === id);
    if (!npc) throw new Error(`Missing ${id}`);
    const reachable = floorPoints().some((p) => dist(p, baseCenter(npc)) <= INTERACT_RADIUS);
    expect(reachable).toBe(true);
  });

  it.each([
    ["luis", 269, 422],
    ["marta", 533, 422],
    ["oto", 790, 422],
  ] as const)("%s comparte profundidad de fila y el hitbox sigue al sprite", (id, x, y) => {
    const npc = sceneEntities(marketState()).find((e) => e.id === id);
    if (!npc) throw new Error(`Missing ${id}`);

    expect(npc.x).toBe(x);
    expect(npc.y).toBe(y);
    expect(npc.fw).toBe(32);
    expect(npc.fh).toBe(24);
    expect(footprint(npc).y).toBe(npc.y + npc.h - npc.fh);
  });

  it.each([
    ["luis", 285],
    ["marta", 549],
    ["oto", 806],
  ] as const)("%s queda al alcance desde el pasillo sin cruzar el mostrador", (id, x) => {
    const s = marketState();
    s.player = { x, y: 540 };
    for (let step = 0; step < 5; step++) movePlayer(s, 0, -5);

    const npc = sceneEntities(s).find((e) => e.id === id);
    if (!npc) throw new Error(`Missing ${id}`);
    expect(s.player.y).toBe(520);
    expect(dist(s.player, baseCenter(npc))).toBeLessThanOrEqual(INTERACT_RADIUS);
    movePlayer(s, 0, -5);
    expect(s.player.y).toBe(520);
  });

  it("permite caminar horizontalmente por el pasillo frente a los mostradores", () => {
    const s = marketState();
    s.player = { x: 400, y: 540 };
    movePlayer(s, 100, 0);
    expect(s.player).toEqual({ x: 500, y: 540 });
  });

  it("el jugador no puede salir del piso del mercado", () => {
    const b = walkBounds("MARKET_INTERIOR");
    expect(b).toEqual(MARKET_FLOOR);
    expect(b.y).toBeGreaterThan(bounds("MARKET_INTERIOR").y);
  });
});

describe("mercado: edificio exterior en la plaza", () => {
  it("la puerta del mercado está en la plaza, dentro del mapa, y no choca con el molino", () => {
    const s = initialState(0);
    s.scene = "SUNVILLE";
    const market = sceneEntities(s).find((e) => e.id === "market");
    const windmill = sceneEntities(s).find((e) => e.id === "windmill");
    if (!market || !windmill) throw new Error("Missing market or windmill");
    const b = bounds("SUNVILLE");
    const base = baseCenter(market);
    expect(base.x).toBeGreaterThanOrEqual(b.x);
    expect(base.x).toBeLessThanOrEqual(b.x + b.w);
    expect(base.y).toBeLessThanOrEqual(b.y + b.h);
    expect(overlaps(footprint(market), footprint(windmill))).toBe(false);
  });

  it("el mercado queda alineado con la base del molino", () => {
    const s = initialState(0);
    s.scene = "SUNVILLE";
    const market = sceneEntities(s).find((e) => e.id === "market");
    const windmill = sceneEntities(s).find((e) => e.id === "windmill");
    if (!market || !windmill) throw new Error("Missing market or windmill");
    expect(baseCenter(market).y).toBe(baseCenter(windmill).y);
  });
});

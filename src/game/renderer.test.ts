import { describe, expect, it, vi } from "vitest";
import { ASSETS, PLOT_CROP_REF_PX, FRUIT_TREE_BASE_INSET, FRUIT_TREE_FRAMES, FRUIT_BOX_WIDTH, FRUIT_TREE_SCALE, FRUIT_TREE_SIZE_MULT, FRUIT_TREE_VISIBLE_H, CROP_BASE_Y, CROP_BASE_Y_2, CROP_BASE_Y_3, CROP_DRAW_OFFSET_Y, CROP_FRAMES, CROP_FRAMES_2, CROP_FRAMES_3, CROP_ROW, CROP_SCALE, CROP_SCALE_2, CROP_SCALE_3, CROP_STRAWBERRY_HARVEST_SCALE, CROP_SUGAR_CANE_SCALE, MINI_TREE_BASE_Y, MINI_TREE_FRAMES, MINI_TREE_SCALE, WOODEN_POT_DRAW_SCALE, WOODEN_POT_FRAME, WOODEN_POT_SOIL_CENTER, PLOT_FRAME_PX } from "../config/assets";
import { DEFAULT_AVATAR, entity, initialState, MINI_TREE_GROW_MS, MINI_TREE_PRODUCTION_MS, sceneEntities } from "./model";
import { plotsInDrawOrder, Renderer } from "./renderer";
import { WINDMILL_TOWER_HEIGHT_PX, WINDMILL_TOWER_RECT, WINDMILL_TURN_MS } from "../config/assets";
import { initFruitTree, type Entity } from "./model";

function createContext() {
  const context = {
    canvas: { width: 160, height: 180 },
    imageSmoothingEnabled: false,
    imageSmoothingQuality: "low" as ImageSmoothingQuality,
    save: vi.fn(),
    restore: vi.fn(),
    drawImage: vi.fn(),
    fillRect: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    fillText: vi.fn(),
    measureText: vi.fn(() => ({ width: 8 })),
  };
  return context as unknown as CanvasRenderingContext2D;
}

describe("Renderer sprite smoothing", () => {
  it("draws the house sprite with its visible base on the unchanged footprint", () => {
    const renderer = new Renderer();
    const image = { complete: true, naturalWidth: 896, naturalHeight: 1200 } as HTMLImageElement;
    renderer.images.set("HOUSE", image);
    const state = initialState(0);
    const house = state.entities.find((entity) => entity.id === "house");
    if (!house) throw new Error("Missing house in initial state");
    const context = createContext();

    renderer.drawEntity(context, house, state, 0);

    expect(context.drawImage).toHaveBeenCalledWith(image, expect.closeTo(337.1, 3), expect.closeTo(191.69, 2), 298.6, 199.1);
    expect(context.imageSmoothingEnabled).toBe(true);
    expect(context.imageSmoothingQuality).toBe("high");
  });

  it("draws only the house sprite and nothing while it is still loading", () => {
    const renderer = new Renderer();
    renderer.images.set("HOUSE", { complete: false, naturalWidth: 0 } as HTMLImageElement);
    const state = initialState(0);
    const house = state.entities.find((entity) => entity.id === "house");
    if (!house) throw new Error("Missing house in initial state");
    const context = createContext();

    renderer.drawEntity(context, house, state, 0);

    expect(context.drawImage).not.toHaveBeenCalled();
    expect(context.fillRect).not.toHaveBeenCalled();
  });

  it("uses the image objects prepared by the asset preloader", () => {
    const renderer = new Renderer();
    const image = { complete: true, naturalWidth: 68, naturalHeight: 68 } as HTMLImageElement;

    Renderer.cachePreloadedImages(new Map([["NPC_BETO", image]]));

    expect(renderer.images.get("NPC_BETO")).toBe(image);
  });

  it.each([
    ["SPECK_EXTERIOR", "beto", "NPC_BETO", 253, 369],
    ["HOUSE_INTERIOR", "rita", "NPC_RITA", 180, 390],
    ["MARKET_INTERIOR", "luis", "NPC_LUIS", 190, 363],
    ["MARKET_INTERIOR", "marta", "NPC_MARTA", 220, 358],
    ["MARKET_INTERIOR", "oto", "NPC_OTO", 180, 358],
    ["PET_SHOP_INTERIOR", "seller", "NPC_ANIMALS", 217, 348],
    ["BANK_INTERIOR", "banker", "NPC_BANKER", 169, 353],
  ] as const)("draws %s with its natural ratio at the target scale", (scene, id, assetKey, naturalWidth, naturalHeight) => {
    const renderer = new Renderer();
    const image = { complete: true, naturalWidth, naturalHeight } as HTMLImageElement;
    renderer.images.set(assetKey, image);
    const state = initialState();
    state.scene = scene;
    const npc = sceneEntities(state).find((entity) => entity.id === id);
    if (!npc) throw new Error(`Missing ${id} in ${scene}`);
    const context = createContext();

    renderer.drawEntity(context, npc, state, 0);

    const spriteHeight = ASSETS[assetKey].height;
    const spriteWidth = spriteHeight * naturalWidth / naturalHeight;
    const centerX = npc.x + npc.w / 2;
    const baseY = npc.y + npc.h;
    expect(spriteHeight).toBe(68);
    expect(context.drawImage).toHaveBeenCalledWith(image, centerX - spriteWidth / 2, baseY - spriteHeight, spriteWidth, spriteHeight);
    expect(context.imageSmoothingEnabled).toBe(true);
    expect(context.imageSmoothingQuality).toBe("high");
    expect(context.fillText).toHaveBeenCalledWith(npc.label, centerX, baseY - spriteHeight - 4);
  });

  it("draws a complete tool cell in a 38-pixel area centered in a 44-pixel canvas", () => {
    const renderer = new Renderer();
    const image = { complete: true, naturalWidth: 1000, naturalHeight: 600 } as HTMLImageElement;
    renderer.images.set("TOOLS_SHEET", image);
    const context = createContext();

    expect(renderer.drawToolSprite(context, 1, 0, 0, 0, 44)).toBe(true);

    expect(context.drawImage).toHaveBeenCalledWith(image, 200, 0, 200, 200, 3, 3, 38, 38);
    expect(context.imageSmoothingEnabled).toBe(true);
    expect(context.imageSmoothingQuality).toBe("high");
  });

  it("can draw the complete cell for responsive hotbar scaling", () => {
    const renderer = new Renderer();
    const image = { complete: true, naturalWidth: 1000, naturalHeight: 600 } as HTMLImageElement;
    renderer.images.set("TOOLS_SHEET", image);
    const context = createContext();

    renderer.drawToolSprite(context, 4, 1, 0, 0, 44, 0, 0);

    expect(context.drawImage).toHaveBeenCalledWith(image, 800, 200, 200, 200, 0, 0, 44, 44);
  });

  it("enables high-quality smoothing when drawing avatar layers", () => {
    const renderer = new Renderer();
    const context = createContext();

    renderer.avatar(context, 80, 150, DEFAULT_AVATAR);

    expect(context.imageSmoothingEnabled).toBe(true);
    expect(context.imageSmoothingQuality).toBe("high");
  });

  it("moves the avatar during a tool action without drawing the tool on its body", () => {
    const renderer = new Renderer();
    const context = createContext();
    const state = initialState(0);
    state.entities = [];
    const drawAvatar = vi.spyOn(renderer, "avatar");
    const drawToolSprite = vi.spyOn(renderer, "drawToolSprite");

    renderer.draw(context, state, 80, null, false, new Map(), {
      toolCol: 1,
      startedAt: 0,
      duration: 320,
      targetX: state.player.x,
      targetY: state.player.y + 1,
    });

    expect(drawAvatar).toHaveBeenCalled();
    expect(drawAvatar.mock.calls[0]?.[2]).not.toBe(state.player.y);
    expect(drawToolSprite).not.toHaveBeenCalled();
  });
});

describe("Independent station rendering", () => {
  it("animates only the carpentry instance whose job timer is active", () => {
    const renderer = new Renderer();
    const image = { complete: true, naturalWidth: 1024, naturalHeight: 768 } as HTMLImageElement;
    renderer.images.set("CARPENTRY", image);
    const state = initialState(0);
    const active = entity("bench-active", "CARPENTRY", "Carpintería", 200, 300, ASSETS.CARPENTRY.width, ASSETS.CARPENTRY.height, 80, 24, true);
    const idle = entity("bench-idle", "CARPENTRY", "Carpintería", 400, 300, ASSETS.CARPENTRY.width, ASSETS.CARPENTRY.height, 80, 24, true);
    active.stationAt = 180000;
    active.stationJob = "plank";

    const activeContext = createContext();
    const idleContext = createContext();
    renderer.drawEntity(activeContext, active, state, 0);
    renderer.drawEntity(idleContext, idle, state, 0);
    const activeCall = (activeContext.drawImage as unknown as { mock: { calls: unknown[][] } }).mock.calls[0];
    const idleCall = (idleContext.drawImage as unknown as { mock: { calls: unknown[][] } }).mock.calls[0];

    expect(activeCall?.[1]).toBe(1024 / 4);
    expect(idleCall?.[1]).toBe(0);
  });

  it("uses each furnace's own fuel and job state when choosing its sprite", () => {
    const renderer = new Renderer();
    const image = { complete: true, naturalWidth: 1024, naturalHeight: 600 } as HTMLImageElement;
    renderer.images.set("FURNACE", image);
    const state = initialState(0);
    const active = entity("furnace-active", "FURNACE", "Horno", 200, 300, ASSETS.FURNACE.width, ASSETS.FURNACE.height, 80, 24, true);
    const idle = entity("furnace-idle", "FURNACE", "Horno", 400, 300, ASSETS.FURNACE.width, ASSETS.FURNACE.height, 80, 24, true);
    active.furnaceUntil = 300000;
    active.stationAt = 180000;
    active.stationJob = "ingot";
    const activeContext = createContext() as unknown as CanvasRenderingContext2D & Record<string, unknown>;
    for (const method of ["beginPath", "moveTo", "lineTo", "stroke"]) activeContext[method] = vi.fn();
    const idleContext = createContext();

    renderer.drawEntity(activeContext, active, state, 0);
    renderer.drawEntity(idleContext, idle, state, 0);
    const activeCall = (activeContext.drawImage as unknown as { mock: { calls: unknown[][] } }).mock.calls[0];
    const idleCall = (idleContext.drawImage as unknown as { mock: { calls: unknown[][] } }).mock.calls[0];

    expect(activeCall?.[1]).toBe(0);
    expect(idleCall?.[1]).toBe(1024 / 2);
  });
});

describe("House chimney smoke", () => {
  function smokeContext() {
    const context = createContext() as unknown as Record<string, unknown>;
    for (const name of ["beginPath", "moveTo", "lineTo", "stroke", "fill", "arc", "lineCap"]) context[name] = name === "lineCap" ? "butt" : vi.fn();
    return context as unknown as CanvasRenderingContext2D & Record<string, ReturnType<typeof vi.fn>>;
  }

  it("draws smoke from the chimney only while the kitchen fire is lit", () => {
    const renderer = new Renderer();
    renderer.images.set("HOUSE", { complete: true, naturalWidth: 1248, naturalHeight: 832 } as HTMLImageElement);
    const state = initialState(0);
    const house = state.entities.find((entity) => entity.id === "house");
    if (!house) throw new Error("Missing house in initial state");

    const cold = smokeContext();
    renderer.drawEntity(cold, house, state, 1000);
    expect(cold.stroke).not.toHaveBeenCalled();

    const lit = smokeContext();
    renderer.drawEntity(lit, house, { ...state, fireUntil: state.clock + 60000 }, 1000);
    expect(lit.stroke).toHaveBeenCalled();
    expect(lit.moveTo).toHaveBeenCalledWith(expect.closeTo(537.4, 1), expect.any(Number));
  });
});

describe("Plot planting visuals", () => {
  it("draws the framed plot and then the planted crop on top of it", () => {
    const renderer = new Renderer();
    const image = { complete: true, naturalWidth: 894, naturalHeight: 894 } as HTMLImageElement;
    const sheet = { complete: true, naturalWidth: 1024, naturalHeight: 1024 } as HTMLImageElement;
    renderer.images.set("PLOT_EMPTY", image);
    renderer.images.set("CULTIVOS", sheet);
    const state = initialState(0);
    const plot = state.entities.find((entity) => entity.id === "plot0");
    if (!plot) throw new Error("Missing plot0 in initial state");
    plot.crop = "wheat";
    const context = createContext();

    renderer.drawEntity(context, plot, state, 0);

    expect(context.drawImage).toHaveBeenCalledWith(image, 39, 39, 816, 816, plot.x, plot.y, plot.w, plot.h);
    const calls = (context.drawImage as unknown as { mock: { calls: unknown[][]; invocationCallOrder: number[] } });
    const cropIndex = calls.mock.calls.findIndex((args) => args[0] === sheet);
    expect(cropIndex).toBeGreaterThan(-1);
    expect(calls.mock.invocationCallOrder[cropIndex] ?? 0).toBeGreaterThan(calls.mock.invocationCallOrder[0] ?? 0);
  });

  it("aligns each crop's stem or root with the plot center at every growth stage", () => {
    const renderer = new Renderer();
    const sheet = { complete: true, naturalWidth: 1024, naturalHeight: 1024 } as HTMLImageElement;
    renderer.images.set("CULTIVOS", sheet);
    const state = initialState(0);
    const plot = state.entities.find((entity) => entity.id === "plot0");
    if (!plot) throw new Error("Missing plot0 in initial state");
    const crops = ["strawberry", "carrot", "wheat", "corn"] as const;
    for (const crop of crops) {
      const row = CROP_ROW[crop];
      if (row === undefined) throw new Error(`Missing crop row for ${crop}`);
      for (const stage of [0, 1, 2] as const) {
        plot.crop = crop;
        plot.watered = stage > 0;
        plot.readyAt = stage === 2 ? state.clock : state.clock + 30000;
        const context = createContext();

        renderer.drawEntity(context, plot, state, 0);

        const call = (context.drawImage as unknown as { mock: { calls: unknown[][] } }).mock.calls.find((args) => args[0] === sheet);
        if (!call) throw new Error(`Crop ${crop} stage ${stage} was not drawn`);
        const [, sx, sy, sw, sh, dx, dy, dw] = call as number[];
        const [x0, y0, x1, y1] = CROP_FRAMES[row]![stage]!;
        const phaseScale = crop === "strawberry" && stage === 2 ? CROP_STRAWBERRY_HARVEST_SCALE : 1;
        const scale = CROP_SCALE * phaseScale;
        expect([sx, sy, sw, sh]).toEqual([x0, y0, x1 - x0, y1 - y0]);
        expect(dw).toBeCloseTo((x1 - x0) * scale, 5);
        expect((dx ?? 0) + (dw ?? 0) / 2).toBeCloseTo(plot.x + plot.w / 2, 5);
        expect((dy ?? 0) + (CROP_BASE_Y[row]![stage]! - y0) * scale).toBeCloseTo(plot.y + plot.h / 2 + CROP_DRAW_OFFSET_Y, 5);
      }
    }

    // Mature strawberry is reduced to 75% of its regular crop scale.
    const [fx0, , fx1] = CROP_FRAMES[0]![2]!;
    const share = ((fx1 - fx0) * CROP_SCALE * CROP_STRAWBERRY_HARVEST_SCALE) / PLOT_CROP_REF_PX;
    expect(share).toBeCloseTo(1.1 * CROP_STRAWBERRY_HARVEST_SCALE, 5);
    expect(share * PLOT_CROP_REF_PX).toBeLessThan(plot.w);
  });

  it("anchors all 12 new crop phases at the plot center", () => {
    const renderer = new Renderer();
    const sheet = { complete: true, naturalWidth: 1024, naturalHeight: 1024 } as HTMLImageElement;
    renderer.images.set("CULTIVOS_2", sheet);
    const state = initialState(0);
    const plot = state.entities.find((entity) => entity.id === "plot0");
    if (!plot) throw new Error("Missing plot0 in initial state");

    for (const crop of ["lettuce", "tomato", "blueberry", "pumpkin"] as const) {
      const row = CROP_ROW[crop];
      if (row === undefined) throw new Error(`Missing crop row for ${crop}`);
      for (const stage of [0, 1, 2] as const) {
        plot.crop = crop;
        plot.watered = stage > 0;
        plot.readyAt = stage === 2 ? state.clock : state.clock + 30000;
        const context = createContext();

        renderer.drawEntity(context, plot, state, 0);

        const call = (context.drawImage as unknown as { mock: { calls: unknown[][] } }).mock.calls.find((args) => args[0] === sheet);
        if (!call) throw new Error(`Crop ${crop} stage ${stage} was not drawn`);
        const [, sx, sy, sw, sh, dx, dy, dw] = call as number[];
        const [x0, y0, x1, y1] = CROP_FRAMES_2[row]![stage]!;
        expect([sx, sy, sw, sh]).toEqual([x0, y0, x1 - x0, y1 - y0]);
        expect(dw).toBeCloseTo((x1 - x0) * CROP_SCALE_2, 5);
        expect((dx ?? 0) + (dw ?? 0) / 2).toBeCloseTo(plot.x + plot.w / 2, 5);
        expect((dy ?? 0) + (CROP_BASE_Y_2[row]![stage]! - y0) * CROP_SCALE_2).toBeCloseTo(plot.y + plot.h / 2 + CROP_DRAW_OFFSET_Y, 5);
        if (crop === "pumpkin" && stage === 2) expect(CROP_BASE_Y_2[row]![stage]).toBe(964);
      }
    }
    const widestFrame = Math.max(...CROP_FRAMES_2.flat().map(([x0, , x1]) => x1 - x0));
    const share = (widestFrame * CROP_SCALE_2) / PLOT_CROP_REF_PX;
    expect(share).toBeCloseTo(1.1, 5);
    expect(share * PLOT_CROP_REF_PX).toBeGreaterThan(plot.w);
  });

  it("anchors all 12 third-sheet crop phases at the plot center", () => {
    const renderer = new Renderer();
    const sheet = { complete: true, naturalWidth: 1024, naturalHeight: 1024 } as HTMLImageElement;
    renderer.images.set("CULTIVOS_3", sheet);
    const state = initialState(0);
    const plot = state.entities.find((entity) => entity.id === "plot0");
    if (!plot) throw new Error("Missing plot0 in initial state");

    for (const crop of ["potato", "grape", "sugar_cane", "pepper"] as const) {
      const row = CROP_ROW[crop];
      if (row === undefined) throw new Error(`Missing crop row for ${crop}`);
      for (const stage of [0, 1, 2] as const) {
        plot.crop = crop;
        plot.watered = stage > 0;
        plot.readyAt = stage === 2 ? state.clock : state.clock + 30000;
        const context = createContext();

        renderer.drawEntity(context, plot, state, 0);

        const call = (context.drawImage as unknown as { mock: { calls: unknown[][] } }).mock.calls.find((args) => args[0] === sheet);
        if (!call) throw new Error(`Crop ${crop} stage ${stage} was not drawn`);
        const [, sx, sy, sw, sh, dx, dy, dw] = call as number[];
        const [x0, y0, x1, y1] = CROP_FRAMES_3[row]![stage]!;
        const typeScale = crop === "sugar_cane" ? CROP_SUGAR_CANE_SCALE : 1;
        const scale = CROP_SCALE_3 * (stage === 2 ? 0.9 : 1) * typeScale;
        expect([sx, sy, sw, sh]).toEqual([x0, y0, x1 - x0, y1 - y0]);
        expect(dw).toBeCloseTo((x1 - x0) * scale, 5);
        expect((dx ?? 0) + (dw ?? 0) / 2).toBeCloseTo(plot.x + plot.w / 2, 5);
        expect((dy ?? 0) + (CROP_BASE_Y_3[row]![stage]! - y0) * scale).toBeCloseTo(plot.y + plot.h / 2 + CROP_DRAW_OFFSET_Y, 5);
      }
    }

    const widestFrame = Math.max(...CROP_FRAMES_3.flat().map(([x0, , x1]) => x1 - x0));
    expect((widestFrame * CROP_SCALE_3) / PLOT_CROP_REF_PX).toBeCloseTo(1.1, 5);
  });
});

describe("Mini tree pot visuals", () => {
  it("anchors all 12 mini-tree phases to the soil center", () => {
    const renderer = new Renderer();
    const potImage = { complete: true, naturalWidth: 1376, naturalHeight: 768 } as HTMLImageElement;
    const sheet = { complete: true, naturalWidth: 1024, naturalHeight: 1024 } as HTMLImageElement;
    renderer.images.set("WOODEN_POT", potImage);
    renderer.images.set("MINI_TREES", sheet);
    const state = initialState(0);
    const pot = entity("pot-test", "WOODEN_POT", "Maceta", 300, 400, ASSETS.WOODEN_POT.width, ASSETS.WOODEN_POT.height, 50, 24, true);
    const [potX0, potY0, potX1, potY1] = WOODEN_POT_FRAME;
    const potW=pot.w*WOODEN_POT_DRAW_SCALE,potH=pot.h*WOODEN_POT_DRAW_SCALE;
    const potX=pot.x+(pot.w-potW)/2,potY=pot.y+(pot.h-potH)/2;
    const rootX = potX + (WOODEN_POT_SOIL_CENTER.x - potX0) * potW / (potX1 - potX0);
    const rootY = potY + (WOODEN_POT_SOIL_CENTER.y - potY0) * potH / (potY1 - potY0);

    for (const [tree, row] of [["sunflower", 0], ["olive", 1], ["cacao", 2], ["coffee", 3]] as const) {
      for (const stage of [0, 1, 2] as const) {
        pot.miniTree = tree;
        pot.miniTreeMatureAt = stage === 0 ? MINI_TREE_GROW_MS : 0;
        pot.miniTreeReadyAt = stage === 0 ? MINI_TREE_GROW_MS + MINI_TREE_PRODUCTION_MS : stage === 1 ? MINI_TREE_PRODUCTION_MS : 0;
        const context = createContext();

        renderer.drawEntity(context, pot, state, 0);

        const calls = (context.drawImage as unknown as { mock: { calls: unknown[][] } }).mock.calls;
        expect(calls[0]).toEqual([potImage, ...WOODEN_POT_FRAME.slice(0, 2), potX1 - potX0, potY1 - potY0, potX, potY, potW, potH]);
        expect((potX+potW/2)).toBeCloseTo(pot.x+pot.w/2,5);
        expect(potW).toBeCloseTo(pot.w*WOODEN_POT_DRAW_SCALE,5);
        const call = calls.find((args) => args[0] === sheet);
        if (!call) throw new Error(`Mini tree ${tree} stage ${stage} was not drawn`);
        const [, sx, sy, sw, sh, dx, dy, dw, dh] = call as number[];
        const [x0, y0, x1, y1] = MINI_TREE_FRAMES[row]![stage]!;
        const baseY = MINI_TREE_BASE_Y[row]![stage]!;
        expect([sx, sy, sw, sh]).toEqual([x0, y0, x1 - x0, y1 - y0]);
        expect((dx ?? 0) + (dw ?? 0) / 2).toBeCloseTo(rootX, 5);
        const scale = MINI_TREE_SCALE[tree];
        expect((dy ?? 0) + (baseY - y0) * scale).toBeCloseTo(rootY, 5);
        expect(dh).toBeCloseTo((y1 - y0) * scale, 5);
        if (stage === 2) expect(dw).toBeGreaterThan(pot.w);
        if (stage === 2) expect(dh).toBeGreaterThan(45);
        expect(calls.findIndex((args) => args[0] === sheet)).toBeGreaterThan(0);
      }
    }
  });
});

describe("Plot draw order", () => {
  it("draws the upper plots first so a plant from a lower plot can cover the frame above", () => {
    const state = initialState(0);
    const plots = state.entities.filter((entity) => entity.id.startsWith("plot"));
    const ordered = plotsInDrawOrder([...plots].reverse());
    const bases = ordered.map((entity) => entity.y + entity.h);
    expect(bases).toEqual([...bases].sort((a, b) => a - b));
    expect(ordered.every((entity) => entity.id.startsWith("plot"))).toBe(true);
    expect(ordered.length).toBe(plots.length);
  });
});

describe("árboles frutales: fase dibujada", () => {
  it("dibuja la fase con frutos del banano con la base sobre el suelo", () => {
    const renderer = new Renderer();
    const sheet = { complete: true, naturalWidth: 1344, naturalHeight: 756 } as HTMLImageElement;
    renderer.images.set("BANANA_TREE", sheet);
    const state = initialState(0);
    const tree: Entity = { id: "banana-1", asset: "BANANA_TREE", label: "Bananero", x: 200, y: 300, w: 116, h: 140, fw: 90, fh: 24, solid: true, movable: false };
    initFruitTree(tree, state);
    state.clock = tree.fruitTreeMatureAt ?? 0;
    const context = createContext();
    renderer.drawEntity(context, tree, state, 0);
    const call = (context.drawImage as unknown as { mock: { calls: unknown[][] } }).mock.calls.find((args) => args[0] === sheet);
    expect(call).toBeDefined();
    expect(call?.slice(1, 5)).toEqual([904, 136, 404, 485]);
  });
  it("dibuja un tocón con su reloj cuando el frutal espera regenerarse", () => {
    const renderer = new Renderer();
    const treeImage = { complete: true, naturalWidth: 896, naturalHeight: 1200 } as HTMLImageElement;
    const stumpImage = { complete: true, naturalWidth: 300, naturalHeight: 150 } as HTMLImageElement;
    renderer.images.set("APPLE_TREE", treeImage);
    renderer.images.set("TREE_STUMP", stumpImage);
    const state = initialState(0);
    const tree: Entity = { id: "apple-stump", asset: "APPLE_TREE", label: "Manzano", x: 200, y: 300, w: 100, h: 140, fw: 90, fh: 24, solid: true, movable: false, fruitTree: "apple", fruitTreeMatureAt: 0, fruitTreeReadyAt: 0, fruitTreeHarvestCount: 5, stumpUntil: 300000 };
    const context = createContext();

    renderer.drawEntity(context, tree, state, 0);

    const calls = (context.drawImage as unknown as { mock: { calls: unknown[][] } }).mock.calls;
    expect(calls).toEqual([[stumpImage, 200 + 50 - ASSETS.TREE_STUMP.width / 2, 300 + 140 - FRUIT_TREE_BASE_INSET - ASSETS.TREE_STUMP.height, ASSETS.TREE_STUMP.width, ASSETS.TREE_STUMP.height]]);
    expect(calls.some((call) => call[0] === treeImage)).toBe(false);
  });
});

describe("árboles frutales: tamaño igual al T1", () => {
  it("usa la caja del T1 con medidas enteras y la misma altura visible de copa y tronco", () => {
    for (const key of ["APPLE_TREE", "BANANA_TREE", "COCONUT_TREE"] as const) {
      const mult = FRUIT_TREE_SIZE_MULT[key];
      expect(ASSETS[key].width).toBe(Math.round(FRUIT_BOX_WIDTH * mult));
      expect(ASSETS[key].height).toBe(Math.round(ASSETS.TREE.height * mult));
      expect(Number.isInteger(ASSETS[key].width) && Number.isInteger(ASSETS[key].height)).toBe(true);
      const frames = FRUIT_TREE_FRAMES[key];
      const mature = frames[frames.length - 1]!;
      expect((mature[3] - mature[1]) * FRUIT_TREE_SCALE[key]).toBeCloseTo(FRUIT_TREE_VISIBLE_H * mult, 5);
    }
  });
});

describe("destellos de cosecha", () => {
  const glowCalls = (context: CanvasRenderingContext2D) =>
    (context.createRadialGradient as unknown as { mock: { calls: unknown[][] } }).mock.calls.length;
  function cropPlot(ready: boolean) {
    const state = initialState(0);
    const plot = state.entities.find((entity) => entity.id === "plot0");
    if (!plot) throw new Error("Missing plot0 in initial state");
    plot.crop = "strawberry";
    plot.watered = true;
    plot.readyAt = ready ? state.clock : state.clock + 60000;
    return { plot, state };
  }
  it("dibuja destellos en un cultivo listo y no en uno que crece", () => {
    const renderer = new Renderer();
    renderer.images.set("CULTIVOS", { complete: true, naturalWidth: 1024, naturalHeight: 1024 } as HTMLImageElement);
    const ready = cropPlot(true), growing = cropPlot(false);
    const readyContext = createContext();
    renderer.drawEntity(readyContext, ready.plot, ready.state, 1000);
    const growingContext = createContext();
    renderer.drawEntity(growingContext, growing.plot, growing.state, 1000);
    expect(glowCalls(readyContext)).toBeGreaterThan(0);
    expect(glowCalls(growingContext)).toBe(0);
  });
  it("no dibuja destellos en árboles frutales listos", () => {
    const renderer = new Renderer();
    renderer.images.set("BANANA_TREE", { complete: true, naturalWidth: 1344, naturalHeight: 756 } as HTMLImageElement);
    const state = initialState(0);
    const tree: Entity = { id: "banana-1", asset: "BANANA_TREE", label: "Bananero", x: 200, y: 300, w: 121, h: 161, fw: 90, fh: 24, solid: true, movable: false, fruitTree: "banana", fruitTreeMatureAt: 0, fruitTreeReadyAt: 0, fruitTreeHarvestCount: 0 };
    const context = createContext();
    renderer.drawEntity(context, tree, state, 1000);
    expect(glowCalls(context)).toBe(0);
  });
});

describe("balanceo de minas", () => {
  function mineDrawY(cart: "idle" | "working" | "full", time: number, id = "mine1") {
    const renderer = new Renderer();
    const image = { complete: true, naturalWidth: 3 * 100, naturalHeight: 100 } as HTMLImageElement;
    renderer.images.set("MINE_T1", image);
    const state = initialState(0);
    const mine: Entity = { id, asset: "MINE_T1", label: "Mina", x: 300, y: 300, w: ASSETS.MINE_T1.width, h: ASSETS.MINE_T1.height, fw: 80, fh: 40, solid: true, movable: false, cart };
    const context = createContext();
    renderer.drawEntity(context, mine, state, time);
    const call = (context.drawImage as unknown as { mock: { calls: unknown[][] } }).mock.calls.find((args) => args[0] === image);
    return { x: call?.[5] as number, y: call?.[6] as number, mine };
  }
  it("una mina inactiva queda en su posición estática", () => {
    const a = mineDrawY("idle", 0);
    const b = mineDrawY("idle", 900);
    expect(a.y).toBe(b.y);
    expect(a.x).toBe(b.x);
  });
  it("el temblor son golpes secos: la mina queda quieta la mayor parte del tiempo", () => {
    const rest = mineDrawY("idle", 0);
    const samples = Array.from({ length: 120 }, (_, i) => mineDrawY("working", i * 23));
    const still = samples.filter((s) => s.x === rest.x && s.y === rest.y).length;
    expect(still).toBeGreaterThan(samples.length * 0.5);
  });
  it("una mina activa tiembla con golpes de hasta 2 px en X e Y", () => {
    const rest = mineDrawY("idle", 0);
    const samples = Array.from({ length: 40 }, (_, i) => mineDrawY("working", i * 37));
    const dxs = samples.map((s) => s.x - rest.x), dys = samples.map((s) => s.y - rest.y);
    expect(Math.max(...dxs) - Math.min(...dxs)).toBeGreaterThan(0);
    expect(Math.max(...dys) - Math.min(...dys)).toBeGreaterThan(0);
    for (const v of [...dxs, ...dys]) {
      expect(Number.isInteger(v)).toBe(true);
      expect(Math.abs(v)).toBeLessThanOrEqual(2);
    }
  });
  it("dos minas activas no se mueven al mismo ritmo", () => {
    const a = Array.from({ length: 60 }, (_, i) => mineDrawY("working", i * 53, "mina-norte"));
    const b = Array.from({ length: 60 }, (_, i) => mineDrawY("working", i * 53, "mina-sur"));
    const differs = a.some((s, i) => s.x !== b[i]!.x || s.y !== b[i]!.y);
    expect(differs).toBe(true);
  });
  it("una mina con el carrito lleno afuera no tiembla", () => {
    const rest = mineDrawY("idle", 0);
    const samples = Array.from({ length: 60 }, (_, i) => mineDrawY("full", i * 37));
    expect(samples.every((s) => s.x === rest.x && s.y === rest.y)).toBe(true);
  });
  it("el balanceo no cambia la caja de la mina", () => {
    const { mine } = mineDrawY("working", 625);
    expect([mine.x, mine.y, mine.w, mine.h]).toEqual([300, 300, ASSETS.MINE_T1.width, ASSETS.MINE_T1.height]);
  });
});

describe("molino de viento: PNG con aspa giratoria", () => {
  const windmill: Entity = { id: "windmill", asset: "WINDMILL", label: "Molino de viento", x: 360, y: 300, w: 150, h: 210, fw: 100, fh: 40, solid: true, movable: false };

  it("dibuja la torre y el aspa desde la misma hoja, con la torre anclada a su base", () => {
    const renderer = new Renderer();
    const sheet = { complete: true, naturalWidth: 1376, naturalHeight: 768 } as HTMLImageElement;
    renderer.images.set("WINDMILL", sheet);
    const context = createContext();
    renderer.drawEntity(context, windmill, initialState(0), 0);
    const calls = (context.drawImage as unknown as { mock: { calls: unknown[][] } }).mock.calls.filter((args) => args[0] === sheet);
    expect(calls.length).toBe(2);
    const tower = calls[0]!;
    expect(tower.slice(1, 5)).toEqual([WINDMILL_TOWER_RECT.x, WINDMILL_TOWER_RECT.y, WINDMILL_TOWER_RECT.w, WINDMILL_TOWER_RECT.h]);
    const towerBottom = (tower[6] as number) + (tower[8] as number);
    expect(towerBottom).toBeCloseTo(windmill.y + windmill.h, 6);
    expect(tower[8] as number).toBeCloseTo(WINDMILL_TOWER_HEIGHT_PX, 6);
  });

  it("el aspa gira de forma continua con el tiempo y completa una vuelta en WINDMILL_TURN_MS", () => {
    const renderer = new Renderer();
    renderer.images.set("WINDMILL", { complete: true, naturalWidth: 1376, naturalHeight: 768 } as HTMLImageElement);
    const angleAt = (time: number) => {
      const context = createContext();
      renderer.drawEntity(context, windmill, initialState(0), time);
      return (context.rotate as unknown as { mock: { calls: number[][] } }).mock.calls[0]![0]!;
    };
    expect(angleAt(1500)).not.toBeCloseTo(angleAt(0), 6);
    expect(angleAt(WINDMILL_TURN_MS)).toBeCloseTo(angleAt(0) + 2 * Math.PI, 6);
  });

  it("no dibuja formas geométricas del molino viejo", () => {
    const renderer = new Renderer();
    renderer.images.set("WINDMILL", { complete: true, naturalWidth: 1376, naturalHeight: 768 } as HTMLImageElement);
    const context = createContext();
    renderer.drawEntity(context, windmill, initialState(0), 0);
    expect(context.fillRect).not.toHaveBeenCalled();
  });
});

describe("mercado: dibujo", () => {
  it("dibuja el edificio exterior desde la hoja y lo ancla a la base de la puerta", () => {
    const renderer = new Renderer();
    const sheet = { complete: true, naturalWidth: 1376, naturalHeight: 768 } as HTMLImageElement;
    renderer.images.set("MERCADO_EXTERIOR", sheet);
    const state = initialState(0);
    state.scene = "SUNVILLE";
    const market = sceneEntities(state).find((e) => e.id === "market");
    if (!market) throw new Error("Missing market");
    const context = createContext();
    renderer.drawEntity(context, market, state, 0);
    expect(context.drawImage).toHaveBeenCalledWith(sheet, 137, 0, 1089, 743, market.x, market.y, market.w, market.h);
  });

  it("la salida del mercado no dibuja nada encima de la imagen", () => {
    const renderer = new Renderer();
    const state = initialState(0);
    state.scene = "MARKET_INTERIOR";
    const exit = sceneEntities(state).find((e) => e.id === "exit");
    if (!exit) throw new Error("Missing exit");
    const context = createContext();
    renderer.drawEntity(context, exit, state, 0);
    expect(context.fillRect).not.toHaveBeenCalled();
    expect(context.drawImage).not.toHaveBeenCalled();
  });
});

describe("mercado: NPC sobre el fondo original", () => {
  it("ordena cada frente después de los NPC y antes del jugador del pasillo", () => {
    const renderer = new Renderer();
    const room = { complete: true, naturalWidth: 1584, naturalHeight: 672 } as HTMLImageElement;
    renderer.images.set("MERCADO_INTERIOR", room);
    const npcs = ["NPC_LUIS", "NPC_MARTA", "NPC_OTO"].map((key) => {
      const image = { complete: true, naturalWidth: 68, naturalHeight: 68 } as HTMLImageElement;
      renderer.images.set(key, image);
      return image;
    });
    const context = createContext();
    const avatarDraw = vi.spyOn(renderer, "avatar");
    const state = initialState(0);
    state.scene = "MARKET_INTERIOR";
    renderer.draw(context, state, 0, null, false);
    const calls = (context.drawImage as unknown as { mock: { calls: unknown[][] } }).mock.calls;
    const roomCalls = calls.map((args, index) => args[0] === room ? index : -1).filter((index) => index >= 0);
    expect(roomCalls).toHaveLength(4);
    const counterIndices = roomCalls.slice(1);
    expect(calls[counterIndices[0]!]!.slice(1, 5)).toEqual([285, 372, 256, 96]);
    for (const npc of npcs) {
      const npcIndex = calls.findIndex((args) => args[0] === npc);
      expect(npcIndex).toBeGreaterThanOrEqual(0);
      expect(npcIndex).toBeLessThan(counterIndices[0]!);
    }
    const drawImageOrder = (context.drawImage as unknown as { mock: { invocationCallOrder: number[] } }).mock.invocationCallOrder;
    expect(avatarDraw.mock.invocationCallOrder[0]).toBeGreaterThan(drawImageOrder[counterIndices.at(-1)!]!);
  });
});

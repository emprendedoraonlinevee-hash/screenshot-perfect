import { describe, expect, it, vi } from "vitest";
import { DEFAULT_AVATAR, initialState, sceneEntities } from "./model";
import { Renderer } from "./renderer";

function createContext() {
  const context = {
    canvas: { width: 160, height: 180 },
    imageSmoothingEnabled: false,
    imageSmoothingQuality: "low" as ImageSmoothingQuality,
    save: vi.fn(),
    restore: vi.fn(),
    drawImage: vi.fn(),
    fillRect: vi.fn(),
    fillText: vi.fn(),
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

    expect(context.drawImage).toHaveBeenCalledWith(image, 398, 191.6, 184, 216);
    expect(context.imageSmoothingEnabled).toBe(true);
    expect(context.imageSmoothingQuality).toBe("high");
  });

  it("uses the procedural house while its sprite is still loading", () => {
    const renderer = new Renderer();
    renderer.images.set("HOUSE", { complete: false, naturalWidth: 0 } as HTMLImageElement);
    const state = initialState(0);
    const house = state.entities.find((entity) => entity.id === "house");
    if (!house) throw new Error("Missing house in initial state");
    const context = createContext();

    renderer.drawEntity(context, house, state, 0);

    expect(context.drawImage).not.toHaveBeenCalled();
    expect(context.fillRect).toHaveBeenCalled();
  });

  it("uses the image objects prepared by the asset preloader", () => {
    const renderer = new Renderer();
    const image = { complete: true, naturalWidth: 68, naturalHeight: 68 } as HTMLImageElement;

    Renderer.cachePreloadedImages(new Map([["NPC_BETO", image]]));

    expect(renderer.images.get("NPC_BETO")).toBe(image);
  });

  it.each([
    ["PET_SHOP_INTERIOR", "seller", "NPC_ANIMALS"],
    ["BANK_INTERIOR", "banker", "NPC_BANKER"],
  ] as const)("uses the dedicated sprite for %s entity %s", (scene, id, assetKey) => {
    const renderer = new Renderer();
    const image = { complete: true, naturalWidth: 68, naturalHeight: 68 } as HTMLImageElement;
    renderer.images.set(assetKey, image);
    const state = initialState();
    state.scene = scene;
    const npc = sceneEntities(state).find((entity) => entity.id === id);
    if (!npc) throw new Error(`Missing ${id} in ${scene}`);
    const context = createContext();

    renderer.drawEntity(context, npc, state, 0);

    expect(context.drawImage).toHaveBeenCalledWith(image, 502, 310, 68, 68);
    expect(context.imageSmoothingEnabled).toBe(true);
    expect(context.imageSmoothingQuality).toBe("high");
    expect(context.fillText).toHaveBeenCalledWith(npc.label, 536, 306);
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
});

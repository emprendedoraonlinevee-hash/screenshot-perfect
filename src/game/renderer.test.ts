import { describe, expect, it, vi } from "vitest";
import { DEFAULT_AVATAR } from "./model";
import { Renderer } from "./renderer";

function createContext() {
  const context = {
    canvas: { width: 160, height: 180 },
    imageSmoothingEnabled: false,
    imageSmoothingQuality: "low" as ImageSmoothingQuality,
    save: vi.fn(),
    restore: vi.fn(),
    drawImage: vi.fn(),
  };
  return context as unknown as CanvasRenderingContext2D;
}

describe("Renderer sprite smoothing", () => {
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

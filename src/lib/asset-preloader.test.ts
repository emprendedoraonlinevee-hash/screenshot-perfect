import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const assetFixture = vi.hoisted(() => ({
  ASSETS: {} as Record<string, { url: string | null; width: number; height: number }>,
}));

vi.mock("../config/assets", () => assetFixture);

import { preloadAssets } from "./asset-preloader";

const testAssets = {
  loaded: { url: "/loaded.png", width: 68, height: 68 },
  failed: { url: "/failed.png", width: 68, height: 68 },
  skipped: { url: null, width: 68, height: 68 },
};

beforeEach(() => {
  for (const key of Object.keys(assetFixture.ASSETS))
    Reflect.deleteProperty(assetFixture.ASSETS, key);
  Object.assign(assetFixture.ASSETS, testAssets);
  vi.stubGlobal(
    "Image",
    class {
      complete = false;
      naturalWidth = 0;
      onload: ((event: Event) => void) | null = null;
      onerror: ((event: Event) => void) | null = null;

      set src(url: string) {
        queueMicrotask(() => {
          if (url === "/failed.png") {
            this.onerror?.(new Event("error"));
            return;
          }
          this.complete = true;
          this.naturalWidth = 1;
          this.onload?.(new Event("load"));
        });
      }
    },
  );
});

afterEach(() => vi.unstubAllGlobals());

describe("preloadAssets", () => {
  it("reports progress for successful and failed image requests without blocking", async () => {
    const progress: [number, number, number][] = [];

    const images = await preloadAssets((loaded, total, percentage) => {
      progress.push([loaded, total, percentage]);
    });

    expect(progress).toEqual([
      [1, 2, 50],
      [2, 2, 100],
    ]);
    expect(images.has("loaded")).toBe(true);
    expect(images.has("failed")).toBe(false);
    expect(images.has("skipped")).toBe(false);
  });

  it("resolves immediately at 100 percent when there are no image assets", async () => {
    for (const key of Object.keys(assetFixture.ASSETS))
      Reflect.deleteProperty(assetFixture.ASSETS, key);
    const onProgress = vi.fn();

    await expect(preloadAssets(onProgress)).resolves.toEqual(new Map());
    expect(onProgress).toHaveBeenCalledExactlyOnceWith(0, 0, 100);
  });
});

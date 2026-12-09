import { ASSETS } from "../config/assets";

export type AssetLoadProgress = (
  loadedCount: number,
  totalCount: number,
  percentage: number,
) => void;

export async function preloadAssets(
  onProgress: AssetLoadProgress = () => {},
): Promise<Map<string, HTMLImageElement>> {
  const entries = Object.entries(ASSETS).flatMap(([key, asset]) =>
    asset.url === null ? [] : [[key, asset.url] as const],
  );
  const totalCount = entries.length;
  const loadedImages = new Map<string, HTMLImageElement>();

  if (totalCount === 0) {
    onProgress(0, 0, 100);
    return loadedImages;
  }

  let loadedCount = 0;
  await Promise.all(
    entries.map(
      ([key, url]) =>
        new Promise<void>((resolve) => {
          const image = new Image();
          let settled = false;
          const finish = (loaded: boolean) => {
            if (settled) return;
            settled = true;
            if (loaded) loadedImages.set(key, image);
            loadedCount += 1;
            onProgress(loadedCount, totalCount, Math.round((loadedCount / totalCount) * 100));
            resolve();
          };

          image.onload = () => finish(true);
          image.onerror = () => finish(false);
          image.src = url;
        }),
    ),
  );

  return loadedImages;
}

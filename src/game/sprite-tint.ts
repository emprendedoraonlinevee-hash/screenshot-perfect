export type SpriteLayerType = "body" | "outfit" | "hair";

const processedSheets = new Map<string, HTMLCanvasElement>();

export function getProcessedLayerSheet(
  image: HTMLImageElement,
  hexColor: string,
  layerType: SpriteLayerType,
): HTMLCanvasElement {
  const key = `${image.src}_${hexColor}_${layerType}`;
  const cached = processedSheets.get(key);
  if (cached) return cached;

  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  if (!width || !height || width % 4 !== 0 || height % 4 !== 0) {
    throw new Error(`Sprite sheet must be a non-empty 4x4 grid: ${image.src}`);
  }
  if (hexColor !== "default" && !/^#[\da-f]{6}$/i.test(hexColor)) {
    throw new Error(`Invalid sprite tint color: ${hexColor}`);
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create a 2D context for sprite processing");
  context.drawImage(image, 0, 0);

  if (hexColor !== "default") {
    const alphaMask = document.createElement("canvas");
    alphaMask.width = width;
    alphaMask.height = height;
    const maskContext = alphaMask.getContext("2d");
    if (!maskContext) throw new Error("Unable to create a sprite alpha mask");
    maskContext.drawImage(image, 0, 0);

    context.globalCompositeOperation = "multiply";
    context.fillStyle = hexColor;
    context.fillRect(0, 0, width, height);
    context.globalCompositeOperation = "destination-in";
    context.drawImage(alphaMask, 0, 0);
    context.globalCompositeOperation = "source-over";
  }

  processedSheets.set(key, canvas);
  return canvas;
}

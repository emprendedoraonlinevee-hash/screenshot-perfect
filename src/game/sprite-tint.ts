export type SpriteLayerType = "body" | "outfit" | "hair";

const processedSheets = new Map<string, HTMLCanvasElement>();

function cleanResidualWhite(imageData: ImageData, cellW: number, cellH: number) {
  const { data, width } = imageData;
  const isWhite = (x: number, y: number) => {
    const index = (y * width + x) * 4;
    return (
      data[index + 3]! > 0 &&
      data[index]! > 240 &&
      data[index + 1]! > 240 &&
      data[index + 2]! > 240
    );
  };

  for (let row = 0; row < 4; row++) {
    for (let column = 0; column < 4; column++) {
      const left = column * cellW;
      const top = row * cellH;
      const visited = new Uint8Array(cellW * cellH);
      const queue: number[] = [];
      const addExteriorPixel = (x: number, y: number) => {
        const localIndex = y * cellW + x;
        if (!visited[localIndex] && isWhite(left + x, top + y)) {
          visited[localIndex] = 1;
          queue.push(localIndex);
        }
      };

      for (let x = 0; x < cellW; x++) {
        addExteriorPixel(x, 0);
        addExteriorPixel(x, cellH - 1);
      }
      for (let y = 0; y < cellH; y++) {
        addExteriorPixel(0, y);
        addExteriorPixel(cellW - 1, y);
      }

      for (let head = 0; head < queue.length; head++) {
        const localIndex = queue[head]!;
        const x = localIndex % cellW;
        const y = Math.floor(localIndex / cellW);
        data[((top + y) * width + left + x) * 4 + 3] = 0;
        if (x > 0) addExteriorPixel(x - 1, y);
        if (x + 1 < cellW) addExteriorPixel(x + 1, y);
        if (y > 0) addExteriorPixel(x, y - 1);
        if (y + 1 < cellH) addExteriorPixel(x, y + 1);
      }
    }
  }
}

function clearIsolatedFrontHairGuides(imageData: ImageData, cellSize: number) {
  const { data, width } = imageData;
  const visited = new Uint8Array(width * cellSize);
  const isDark = (x: number, y: number) => {
    const index = (y * width + x) * 4;
    return data[index + 3]! > 0 && data[index]! + data[index + 1]! + data[index + 2]! <= 210;
  };
  for (let tileX = 0; tileX < width; tileX += cellSize) {
    for (let y = 0; y < cellSize; y++) {
      for (let x = tileX; x < tileX + cellSize; x++) {
        const start = y * width + x;
        if (visited[start] || !isDark(x, y)) continue;
        const component: number[] = [];
        const queue = [start];
        visited[start] = 1;
        let isolatedGuide = true;
        for (let head = 0; head < queue.length; head++) {
          const point = queue[head]!;
          const px = point % width;
          const py = Math.floor(point / width);
          component.push(point);
          const localX = px - tileX;
          if (
            localX < cellSize * 0.38 ||
            localX > cellSize * 0.62 ||
            py < cellSize * 0.52 ||
            py > cellSize * 0.75
          )
            isolatedGuide = false;
          for (let oy = -1; oy <= 1; oy++) {
            for (let ox = -1; ox <= 1; ox++) {
              const nx = px + ox;
              const ny = py + oy;
              if ((!ox && !oy) || nx < tileX || nx >= tileX + cellSize || ny < 0 || ny >= cellSize)
                continue;
              const neighbor = ny * width + nx;
              if (!visited[neighbor] && isDark(nx, ny)) {
                visited[neighbor] = 1;
                queue.push(neighbor);
              }
            }
          }
        }
        if (isolatedGuide && component.length <= 24) {
          for (const point of component) data[point * 4 + 3] = 0;
        }
      }
    }
  }
}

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
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Unable to create a 2D context for sprite processing");
  context.imageSmoothingEnabled = false;
  context.drawImage(image, 0, 0);

  const pixels = context.getImageData(0, 0, width, height);
  const cellW = width / 4;
  const cellH = height / 4;
  cleanResidualWhite(pixels, cellW, cellH);
  if (layerType === "hair") clearIsolatedFrontHairGuides(pixels, cellW);
  context.putImageData(pixels, 0, 0);

  const alphaMask = document.createElement("canvas");
  alphaMask.width = width;
  alphaMask.height = height;
  const maskContext = alphaMask.getContext("2d");
  if (!maskContext) throw new Error("Unable to create a sprite alpha mask");
  maskContext.drawImage(canvas, 0, 0);

  if (layerType !== "body" || hexColor !== "default") {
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

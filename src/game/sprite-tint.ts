export type SpriteLayerType = "body" | "outfit" | "hair";

const processedSheets = new Map<string, HTMLCanvasElement>();

function cleanResidualWhite(imageData: ImageData, cellSize: number) {
  const { data, width, height } = imageData;
  const candidates = new Uint8Array(width * height);
  const visited = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4;
      if (
        data[index + 3]! > 0 &&
        data[index]! > 245 &&
        data[index + 1]! > 245 &&
        data[index + 2]! > 245
      ) {
        candidates[y * width + x] = 1;
      }
    }
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const start = y * width + x;
      if (!candidates[start] || visited[start]) continue;
      const component: number[] = [];
      const queue = [start];
      visited[start] = 1;
      let enclosed = true;
      for (let head = 0; head < queue.length; head++) {
        const point = queue[head]!;
        component.push(point);
        const px = point % width;
        const py = Math.floor(point / width);
        const cellLeft = Math.floor(px / cellSize) * cellSize;
        const cellTop = Math.floor(py / cellSize) * cellSize;
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            if (ox === 0 && oy === 0) continue;
            const nx = px + ox;
            const ny = py + oy;
            if (
              nx < cellLeft ||
              nx >= cellLeft + cellSize ||
              ny < cellTop ||
              ny >= cellTop + cellSize
            ) {
              enclosed = false;
              continue;
            }
            const neighbor = ny * width + nx;
            const alpha = data[neighbor * 4 + 3]!;
            if (alpha === 0) enclosed = false;
            if (candidates[neighbor] && !visited[neighbor]) {
              visited[neighbor] = 1;
              queue.push(neighbor);
            }
          }
        }
      }
      if (enclosed && component.length <= 4) {
        for (const point of component) data[point * 4 + 3] = 0;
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
  const cellSize = width / 4;
  cleanResidualWhite(pixels, cellSize);
  if (layerType === "hair") clearIsolatedFrontHairGuides(pixels, cellSize);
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

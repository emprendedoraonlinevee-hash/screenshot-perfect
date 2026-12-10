/**
 * Contorno gris oscuro sobre el borde exterior de un sprite.
 * Se aplica una sola vez a la hoja (canvas fuera de pantalla): la banda de píxeles
 * dentro de la silueta, de `radius` píxeles de grosor, se pinta opaca con `color`,
 * tapando el punteado del antialias sin cambiar la figura.
 */
export function applyEdgeOutline(rgba: Uint8ClampedArray, width: number, height: number, radius: number, color: [number, number, number] = [51, 51, 51]): void {
  const n = width * height;
  const mask = new Uint8Array(n);
  for (let i = 0; i < n; i++) mask[i] = (rgba[i * 4 + 3] ?? 0) > 8 ? 1 : 0;
  // Erosión 4-vecinos repetida `radius` veces: lo que sobrevive es el interior.
  let inner = mask;
  for (let k = 0; k < Math.max(0, Math.round(radius)); k++) {
    const next = new Uint8Array(n);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = y * width + x;
        if (!inner[i]) continue;
        if (x === 0 || y === 0 || x === width - 1 || y === height - 1) continue;
        if (inner[i - 1] && inner[i + 1] && inner[i - width] && inner[i + width]) next[i] = 1;
      }
    }
    inner = next;
  }
  for (let i = 0; i < n; i++) {
    if (mask[i] && !inner[i]) {
      rgba[i * 4] = color[0];
      rgba[i * 4 + 1] = color[1];
      rgba[i * 4 + 2] = color[2];
      rgba[i * 4 + 3] = 255;
    }
  }
}

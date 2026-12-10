import { describe, expect, it } from 'vitest';
import { applyEdgeOutline } from './sprite-outline';

function square(size: number, pad: number) {
  const w = size, h = size;
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const inside = x >= pad && y >= pad && x < w - pad && y < h - pad;
    data.set(inside ? [240, 240, 240, 255] : [0, 0, 0, 0], i);
  }
  return { data, w, h };
}

describe('applyEdgeOutline', () => {
  it('pinta de gris oscuro la banda del borde y deja el interior intacto', () => {
    const { data, w, h } = square(12, 2);
    applyEdgeOutline(data, w, h, 2);
    const px = (x: number, y: number) => Array.from(data.slice((y * w + x) * 4, (y * w + x) * 4 + 4));
    expect(px(2, 6)).toEqual([51, 51, 51, 255]);
    expect(px(3, 6)).toEqual([51, 51, 51, 255]);
    expect(px(6, 6)).toEqual([240, 240, 240, 255]);
    expect(px(1, 6)).toEqual([0, 0, 0, 0]);
  });
  it('no cambia la silueta: sólo recolorea píxeles que ya eran visibles', () => {
    const { data, w, h } = square(12, 2);
    const before = Uint8ClampedArray.from(data);
    applyEdgeOutline(data, w, h, 1);
    for (let i = 0; i < w * h; i++) expect(data[i * 4 + 3] === 0 || (before[i * 4 + 3] ?? 0) > 0).toBe(true);
  });
});

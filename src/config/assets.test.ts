import { describe, expect, it } from 'vitest';
import { ASSETS } from './assets';

describe('tree sprites', () => {
  it('uses the grown tree and the stump at the same pixel scale so the trunk does not jump', () => {
    expect(ASSETS.TREE.url).toBe('/assets/arbol_t1.png');
    expect(ASSETS.TREE_STUMP.url).toBe('/assets/tocon.png');
    // Tamaños de los PNG originales: árbol 896×1200, tocón 390×207.
    const scale = ASSETS.TREE.height / 1200;
    expect(ASSETS.TREE.width / 896).toBeCloseTo(scale, 3);
    expect(ASSETS.TREE_STUMP.width / 390).toBeCloseTo(scale, 4);
    expect(ASSETS.TREE_STUMP.height / 207).toBeCloseTo(scale, 4);
  });
});

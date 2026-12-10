import { describe, expect, it } from 'vitest';
import { ASSETS, TREE_STUMP_OFFSET_PX } from './assets';

describe('tree sprites', () => {
  it('uses the uploaded maceta artwork for the wooden pot item', () => {
    expect(ASSETS.WOODEN_POT.url).toBe('/assets/cultivos/maceta_arbol.png');
    expect(ASSETS.WOODEN_POT.width).toBe(64);
    expect(ASSETS.WOODEN_POT.height).toBeCloseTo(58.31);
    expect(ASSETS.WOODEN_POT.footprintW).toBe(50);
    expect(ASSETS.MINI_TREES.url).toBe('/assets/cultivos/arboles_mini_sheet.png');
  });
  it('uses the four-state carpentry sheet with a fixed frame size',()=>{expect(ASSETS.CARPENTRY.url).toBe('/assets/carpinteria_sheet.png');expect(ASSETS.CARPENTRY.frames).toBe(4);expect(ASSETS.CARPENTRY.anchorX).toBeGreaterThan(0);});
  it('uses the three-state chicken coop sheet anchored at its base',()=>{expect(ASSETS.CHICKEN_COOP.url).toBe('/assets/gallinero_alisado.png');expect(ASSETS.CHICKEN_COOP.frames).toBe(3);expect(ASSETS.CHICKEN_COOP.baseInset).toBeGreaterThan(0);expect(ASSETS.CHICKEN_COOP.anchorX).toBeGreaterThan(0);});
  it('uses the grown tree and the stump at the same pixel scale so the trunk does not jump', () => {
    expect(ASSETS.TREE.url).toBe('/assets/arbol_t1.png');
    expect(ASSETS.TREE_STUMP.url).toBe('/assets/tocon.png');
    // Tamaños de los PNG originales: árbol 896×1200, tocón 390×207.
    const scale = ASSETS.TREE.height / 1200;
    expect(ASSETS.TREE.width / 896).toBeCloseTo(scale, 3);
    expect(ASSETS.TREE_STUMP.width / 390).toBeCloseTo(scale, 4);
    expect(ASSETS.TREE_STUMP.height / 207).toBeCloseTo(scale, 4);
    // El tocón es un recorte exacto en la posición 249 del árbol: su tronco debe coincidir.
    expect(TREE_STUMP_OFFSET_PX).toBe(249);
  });

  it('mines use one sprite sheet with three equal states and keep the base anchor', () => {
    for (const key of ['MINE_T1', 'MINE_T2', 'MINE_T3', 'MINE_T4'] as const) {
      expect(ASSETS[key].url).toMatch(/^\/assets\/mineria\/mina_.+\.png$/);
      expect(ASSETS[key].frames).toBe(3);
      expect(ASSETS[key].width).toBe(130);
    }
  });
  it('mine sprites rest their visible ground on the footprint base', () => {
    for (const key of ['MINE_T1', 'MINE_T2', 'MINE_T3', 'MINE_T4'] as const) {
      expect(ASSETS[key].baseInset).toBeGreaterThan(60);
      expect(ASSETS[key].baseInset).toBeLessThan(70);
      expect(ASSETS[key].footprintW).toBe(90);
      expect(ASSETS[key].topInset).toBeGreaterThan(40);
      expect(ASSETS[key].topInset).toBeLessThan(50);
    }
  });
});

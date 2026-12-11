// Árboles frutales: caja opaca (x0,y0,x1,y1) de cada fase en su PNG. La fila inferior de la caja es la base del tronco.
type FruitTreeFrame = readonly [number, number, number, number];
export type FruitTreeAsset = 'APPLE_TREE' | 'BANANA_TREE' | 'COCONUT_TREE';
export const FRUIT_TREE_DRAW_HEIGHT = 140; // misma caja que el árbol T1
// Referencia: el T1 (arbol_t1.png, 896×1200 px) se dibuja a 140 px de alto. Su copa visible y la base del tronco
// (fila 1070) determinan el tamaño y la posición que deben tener los frutales.
const T1_SOURCE_H = 1200, T1_CONTENT_TOP = 121, T1_TRUNK_BOTTOM = 1070;
export const FRUIT_TREE_VISIBLE_H = ((T1_TRUNK_BOTTOM - T1_CONTENT_TOP) * FRUIT_TREE_DRAW_HEIGHT) / T1_SOURCE_H;
/** Distancia de la base del tronco al borde inferior de la caja, igual que en el T1. */
export const FRUIT_TREE_BASE_INSET = ((T1_SOURCE_H - T1_TRUNK_BOTTOM) * FRUIT_TREE_DRAW_HEIGHT) / T1_SOURCE_H;
/** Ancho de la caja en píxeles enteros (el T1 mide 104.53 px). */
export const FRUIT_BOX_WIDTH = Math.round((896 * FRUIT_TREE_DRAW_HEIGHT) / T1_SOURCE_H);
export const FRUIT_TREE_FRAMES: Record<FruitTreeAsset, readonly FruitTreeFrame[]> = {
  APPLE_TREE: [[24, 117, 840, 1032]],
  BANANA_TREE: [[36, 136, 440, 621], [472, 135, 876, 621], [904, 136, 1308, 621]],
  COCONUT_TREE: [[39, 128, 443, 628], [470, 128, 874, 628], [901, 128, 1306, 628]],
};
const fruitMature = (key: FruitTreeAsset): FruitTreeFrame => FRUIT_TREE_FRAMES[key][FRUIT_TREE_FRAMES[key].length - 1]!;
// Escala por árbol: su fase madura tiene la misma altura visible que la copa del T1.
/** Multiplicador de tamaño por frutal: el bananero y el cocotero se dibujan un 15 % más grandes que el manzano. */
export const FRUIT_TREE_SIZE_MULT: Record<FruitTreeAsset, number> = { APPLE_TREE: 1, BANANA_TREE: 1.15, COCONUT_TREE: 1.15 };
export const FRUIT_TREE_SCALE: Record<FruitTreeAsset, number> = {
  APPLE_TREE: (FRUIT_TREE_VISIBLE_H * FRUIT_TREE_SIZE_MULT.APPLE_TREE) / (fruitMature('APPLE_TREE')[3] - fruitMature('APPLE_TREE')[1]),
  BANANA_TREE: (FRUIT_TREE_VISIBLE_H * FRUIT_TREE_SIZE_MULT.BANANA_TREE) / (fruitMature('BANANA_TREE')[3] - fruitMature('BANANA_TREE')[1]),
  COCONUT_TREE: (FRUIT_TREE_VISIBLE_H * FRUIT_TREE_SIZE_MULT.COCONUT_TREE) / (fruitMature('COCONUT_TREE')[3] - fruitMature('COCONUT_TREE')[1]),
};

/** Lado de la caja lógica de una parcela. Hitbox, imán, solape y dibujo usan este valor. */
export const PLOT_SIZE = 48;
/** Tamaño con el que se midieron los cultivos: se mantiene aunque la parcela cambie. */
export const PLOT_CROP_REF_PX = 56;
/** Replace a null URL with a PNG; dimensions and footprints remain independent. */
/** Molino de viento: una hoja PNG con la torre (izquierda) y el aspa (derecha), recortadas por separado. */
export const WINDMILL_SHEET_URL = '/assets/molino_sheet.png';
/** Recorte de la torre dentro de la hoja. */
export const WINDMILL_TOWER_RECT = { x: 109, y: 8, w: 425, h: 746 } as const;
/** Recorte del aspa dentro de la hoja. */
export const WINDMILL_BLADES_RECT = { x: 670, y: 54, w: 666, h: 677 } as const;
/** Centro del buje dentro de la torre (coordenadas locales del recorte). */
export const WINDMILL_TOWER_HUB = { x: 212, y: 262 } as const;
/** Centro de giro del aspa dentro de su recorte (coordenadas locales). */
export const WINDMILL_BLADES_HUB = { x: 333, y: 338 } as const;
/** Altura de la torre en el mapa; el ancho sale de su proporción original. */
export const WINDMILL_TOWER_HEIGHT_PX = 210;
export const WINDMILL_TOWER_WIDTH_PX = Math.round((WINDMILL_TOWER_RECT.w * WINDMILL_TOWER_HEIGHT_PX) / WINDMILL_TOWER_RECT.h);
/** Diámetro del aspa en el mapa: menor que la altura de la torre. */
export const WINDMILL_BLADES_SPAN_PX = 108;
/** Una vuelta completa del aspa cada 6 segundos. */
export const WINDMILL_TURN_MS = 6000;

/** Mercado: edificio exterior fijo en la plaza. Se recorta el edificio de la hoja (sin la pila de cajas y barriles del borde). */
export const MERCADO_EXTERIOR_CROP = { x: 137, y: 0, w: 1089, h: 743 } as const;
export const MERCADO_EXTERIOR_WIDTH_PX = 330;
export const MERCADO_EXTERIOR_HEIGHT_PX = 225;
/** Interior del mercado: dibujado a la misma escala que el resto de interiores (1100 px de ancho), con la base de la sala en el mapa. */
export const MERCADO_INTERIOR_WIDTH_PX = 1100;
export const MERCADO_INTERIOR_HEIGHT_PX = 466.67;
export const MERCADO_INTERIOR_TOP_INSET_PX = 90;
/** Tamaño original de la imagen del interior, para recortar en sus píxeles. */
export const MERCADO_INTERIOR_NATURAL = { w: 1584, h: 672 } as const;
/** Superficie frontal de los mostradores (píxeles de la imagen): se vuelve a dibujar encima de los NPC. */
export const MERCADO_COUNTER_FRONTS = [
  { x: 285, y: 362, w: 256, h: 106 }, // Luis · superficie y frente de herramientas
  { x: 668, y: 372, w: 238, h: 98 }, // Marta · semillas
  { x: 1068, y: 372, w: 187, h: 98 }, // Oto · intercambio
] as const;

export const ASSETS = {
  PLAYER: { url: null, width: 28, height: 44 },
  // Casa: 1248×832 px del PNG a escala 0.2393 → 298.6×199.1 px lógicos. Su cuerpo visible mide ~169 px de ancho, como la casa anterior. baseInset: franja transparente bajo la base; anchorX: centro del cuerpo.
  HOUSE: { url: '/assets/casa_nueva_v2.png', width: 298.6, height: 199.1, baseInset: 4.79, anchorX: 152.9 },
  // Árbol y tocón usan la misma escala (140 px lógicos / 1200 px del PNG) para que el tronco no salte al talar.
  TREE: { url: '/assets/arbol_t1.png', width: 104.53, height: 140 },
  TREE_STUMP: { url: '/assets/tocon.png', width: 45.5, height: 24.15 },
  // Recorte opaco de la maceta, escalado a 64×58 px lógicos; huella sólo en la base.
  WOODEN_POT: { url: '/assets/cultivos/maceta_arbol.png', width: 64, height: 58.31, footprintW: 50 },
  // Borde izquierdo del tocón dentro de arbol_t1.png (px del PNG): el tocón es un recorte exacto en esa posición.
  // Así el tocón ocupa el mismo sitio que la base del árbol.
  // Parcela: marco de madera oscuro (parcela_v2.png, 894 px). Se recorta el marco interior (39–855 px), donde el borde ya es opaco, para que al escalarlo a 56×48 no quede ninguna franja semitransparente entre parcelas.
  // Parcela cuadrada, como su PNG (816×816 px de marco): 56×56 para no deformar el arte y que el imán use el tamaño real.
  PLOT_EMPTY: { url: '/assets/parcela_v2.png', width: PLOT_SIZE, height: PLOT_SIZE },
  // Hojas de cultivos: 3 columnas (brote, crecido, cosecha) × 4 filas. Recortes en CROP_FRAMES*.
  CULTIVOS: { url: '/assets/cultivos/cultivos_sheet_1.png', width: 1024 / 3, height: 256 },
  CULTIVOS_2: { url: '/assets/cultivos/cultivos_sheet_2.png', width: 1024 / 3, height: 256 },
  CULTIVOS_3: { url: '/assets/cultivos/cultivos_sheet_3.png', width: 1024 / 3, height: 256 },
  MINI_TREES: { url: '/assets/cultivos/arboles_mini_sheet.png', width: 1024 / 3, height: 256 },
  APPLE_TREE: { url: '/assets/cultivos/arbol_manzana.png', width: Math.round(FRUIT_BOX_WIDTH * FRUIT_TREE_SIZE_MULT.APPLE_TREE), height: Math.round(FRUIT_TREE_DRAW_HEIGHT * FRUIT_TREE_SIZE_MULT.APPLE_TREE) },
  BANANA_TREE: { url: '/assets/cultivos/arbol_banano_sheet.png', width: Math.round(FRUIT_BOX_WIDTH * FRUIT_TREE_SIZE_MULT.BANANA_TREE), height: Math.round(FRUIT_TREE_DRAW_HEIGHT * FRUIT_TREE_SIZE_MULT.BANANA_TREE) },
  COCONUT_TREE: { url: '/assets/cultivos/arbol_coco_sheet.png', width: Math.round(FRUIT_BOX_WIDTH * FRUIT_TREE_SIZE_MULT.COCONUT_TREE), height: Math.round(FRUIT_TREE_DRAW_HEIGHT * FRUIT_TREE_SIZE_MULT.COCONUT_TREE) },
  PLOT_WET: { url: null, width: 56, height: 48 },
  STRAWBERRY_GROWN: { url: null, width: 56, height: 48 },
  WHEAT_GROWN: { url: null, width: 56, height: 64 },
  // Cocina de piedra movible: 1024 px de PNG a escala 0,15. baseInset y anchorX medidos en el PNG (base 872 px, centro 517,5 px).
  STONE_STOVE: { url: '/assets/cocina_lena.png', width: 153.6, height: 153.6, baseInset: 22.8, anchorX: 77.6 },
  // Escaleras (zona invisible): el arte está en el fondo de la habitación.
  STAIRS: { url: null, width: 90, height: 50 },
  // Fondos de la casa: 380 px de alto de contenido (el área jugable). topInset = margen transparente superior a escala.
  INTERIOR_CASA_ESCALERA: { url: '/assets/interior_casa_escalera.png', width: 985.9, height: 503.9, topInset: 59.6 },
  INTERIOR_CASA_PISO2: { url: '/assets/interior_casa_piso2.png', width: 986.2, height: 503.8, topInset: 59.4 },
  // baseInset: distancia del suelo visible al borde inferior del fotograma. topInset: distancia del borde superior visible al borde superior del fotograma. footprintW: ancho de la caja de colisión.
  // Tiras de 3 estados (carrito lleno, vacío, sin carrito) de izquierda a derecha. width/height = un fotograma.
  MINE_T1: { url: '/assets/mineria/mina_metal.png', width: 130, height: 217.67, frames: 3, baseInset: 66.0, footprintW: 90, topInset: 45.07 },
  MINE_T2: { url: '/assets/mineria/mina_carbon.png', width: 130, height: 217.61, frames: 3, baseInset: 65.3, footprintW: 90, topInset: 45.24 },
  MINE_T3: { url: '/assets/mineria/mina_oro.png', width: 130, height: 217.67, frames: 3, baseInset: 65.5, footprintW: 90, topInset: 44.78 },
  MINE_T4: { url: '/assets/mineria/mina_voidtonium.png', width: 130, height: 217.79, frames: 3, baseInset: 65.7, footprintW: 90, topInset: 44.98 },
  MERCADO_EXTERIOR: { url: '/assets/mercado_exterior.png', width: MERCADO_EXTERIOR_WIDTH_PX, height: MERCADO_EXTERIOR_HEIGHT_PX },
  MERCADO_INTERIOR: { url: '/assets/mercado_interior.png', width: MERCADO_INTERIOR_WIDTH_PX, height: MERCADO_INTERIOR_HEIGHT_PX, topInset: MERCADO_INTERIOR_TOP_INSET_PX },
  WINDMILL: { url: WINDMILL_SHEET_URL, width: WINDMILL_TOWER_WIDTH_PX, height: WINDMILL_TOWER_HEIGHT_PX },
  FOUNTAIN: { url: null, width: 130, height: 110 },
  NPC_BETO: { url: '/assets/npc_beto.png', width: 46.6, height: 68 },
  NPC_RITA: { url: '/assets/npc_rita.png', width: 31.4, height: 68 },
  NPC_LUIS: { url: '/assets/npc_luis.png', width: 35.6, height: 68 },
  NPC_MARTA: { url: '/assets/npc_marta.png', width: 41.8, height: 68 },
  NPC_OTO: { url: '/assets/npc_oto.png', width: 34.2, height: 68 },
  NPC_ANIMALS: { url: '/assets/npc_animals.png', width: 42.4, height: 68 },
  NPC_BANKER: { url: '/assets/npc_banker.png', width: 32.6, height: 68 },
  // Gallinero: tira de 3 estados (vacío, 1 gallina, 2 gallinas). Escala 90 px lógicos para el cuerpo (378 px del PNG); base y ancla medidas en píxeles.
  CHICKEN_COOP: { url: '/assets/gallinero_alisado.png', width: 109.21, height: 182.86, frames: 3, baseInset: 56.64, anchorX: 57.39, footprintW: 80 },
  CHICKEN: { url: null, width: 24, height: 28 },
  // Vaca: tira de 3 fotogramas (de pie, cabeza a medio agachar, pastando). Fotograma de 464×752 px del PNG, escala 0,22; base medida en la pezuña del fotograma de pie.
  COW: { url: '/assets/vaca_sheet.png', width: 102.08, height: 165.44, frames: 3, baseInset: 43.12, anchorX: 51.04, footprintW: 88 },
  // Cerdo: tira de 3 fotogramas (de pie, echado, de patas arriba durmiendo). Fotograma de 469×768 px del PNG, escala 0,17 (cuerpo ≈56 px, dos tercios de la vaca); base medida en las pezuñas del fotograma de pie.
  PIG: { url: '/assets/cerdito_sheet.png', width: 79.8, height: 130.56, frames: 3, baseInset: 39.95, anchorX: 39.89, footprintW: 56 },
  // Horno de fundición: 2 estados (puerta cerrada encendida / abierta apagada). Cuerpo de 88 px lógicos; base, ancla y cima medidas en el PNG.
  FURNACE: { url: '/assets/horno_sheet.png', width: 130.86, height: 129.42, frames: 2, baseInset: 8.24, anchorX: 65.44, topInset: 10.51, footprintW: 80 },
  // Banco de carpintería: tira de 4 estados (reposo y 3 movimientos). Mismo cuerpo de 88 px lógicos que antes.
  CARPENTRY: { url: '/assets/carpinteria_sheet.png', width: 100.91, height: 100.13, frames: 4, baseInset: 10.56, anchorX: 52.51, topInset: 10.17, footprintW: 80 },
  DOOR: { url: null, width: 100, height: 120 },
  CHAR_BODY_BOY: { url: '/assets/body_boy.png', width: 68, height: 68 },
  CHAR_BODY_GIRL: { url: '/assets/body_girl.png', width: 68, height: 68 },
  CHAR_OUTFIT_OVERALLS: { url: '/assets/outfit_overalls.png', width: 68, height: 68 },
  CHAR_OUTFIT_DRESS: { url: '/assets/outfit_dress.png', width: 68, height: 68 },
  CHAR_HAIR_PIGTAILS: { url: '/assets/hair_pigtails.png', width: 68, height: 68 },
  CHAR_HAIR_LONG: { url: '/assets/hair_long_v2.png', width: 68, height: 68 },
  CHAR_HAIR_BUNS: { url: '/assets/hair_buns.png', width: 68, height: 68 },
  CHAR_HAIR_SHORT: { url: '/assets/hair_short.png', width: 68, height: 68 },
  CHAR_HAIR_MESSY: { url: '/assets/hair_messy.png', width: 68, height: 68 },
  TOOLS_SHEET: { url: '/assets/tools_sheet.png', width: 32, height: 32 },
} satisfies Record<string, { url: string | null; width: number; height: number; frames?: number; baseInset?: number; footprintW?: number; topInset?: number; anchorX?: number }>;
export type AssetKey = keyof typeof ASSETS;
/** Borde izquierdo del tocón dentro de arbol_t1.png, en píxeles del PNG (recorte exacto). */
export const TREE_STUMP_OFFSET_PX = 249;
/** Marco exterior de la parcela dentro de parcela_v2.png (sx, sy, sw, sh). */
export const PLOT_FRAME_PX = { x: 39, y: 39, w: 816, h: 816 };
// Recorte del contenido de cada cultivo en la hoja (x0, y0, x1, y1). Filas: tipo de cultivo; columnas: fase (0 brote, 1 crecido, 2 cosecha). Medido por píxeles de la hoja.
export const CROP_FRAMES: readonly (readonly (readonly [number, number, number, number])[])[] = [
  [[150, 119, 208, 185], [439, 78, 577, 207], [738, 50, 937, 238]],   // 0 fresa
  [[131, 367, 221, 439], [429, 304, 587, 457], [765, 269, 904, 475]], // 1 zanahoria
  [[142, 558, 205, 697], [457, 522, 561, 711], [785, 511, 877, 715]], // 2 trigo
  [[151, 822, 193, 939], [431, 779, 592, 968], [757, 728, 910, 994]], // 3 maíz
];
// Punto de unión visual del tallo/raíz con la tierra, en Y de la hoja; la fresa madura ancla el tallo, no las bayas colgantes.
export const CROP_BASE_Y = [
  [185, 207, 200],
  [439, 457, 475],
  [697, 711, 715],
  [939, 968, 994],
] as const;
// Recortes opacos de la segunda hoja, en filas de lechuga, tomate, arándanos y calabaza.
export const CROP_FRAMES_2: readonly (readonly (readonly [number, number, number, number])[])[] = [
  [[137, 114, 222, 173], [431, 71, 592, 204], [741, 55, 941, 229]],
  [[134, 332, 221, 444], [424, 288, 600, 477], [728, 267, 951, 483]],
  [[140, 590, 217, 697], [421, 554, 603, 731], [738, 542, 946, 731]],
  [[116, 841, 247, 943], [371, 806, 659, 979], [685, 791, 1000, 995]],
];
// Y de la base visual del tallo/raíz o fruto para cada recorte de la segunda hoja.
export const CROP_BASE_Y_2 = [
  [173, 204, 229],
  [444, 477, 483],
  [697, 731, 731],
  [943, 979, 964],
] as const;
// Recortes opacos de la tercera hoja, en filas de papas, uvas, caña de azúcar y pimientos.
export const CROP_FRAMES_3: readonly (readonly (readonly [number, number, number, number])[])[] = [
  [[152, 109, 208, 168], [416, 58, 611, 206], [734, 19, 967, 245]],
  [[136, 391, 224, 463], [395, 284, 632, 480], [723, 278, 976, 488]],
  [[152, 664, 212, 751], [423, 536, 603, 751], [734, 516, 961, 757]],
  [[134, 872, 226, 989], [424, 823, 601, 992], [743, 787, 958, 997]],
];
// Y de la base visible del tallo, raíz o fruto para cada recorte de la tercera hoja.
export const CROP_BASE_Y_3 = [
  [168, 206, 245],
  [463, 480, 488],
  [751, 751, 757],
  [989, 992, 997],
] as const;
// Recortes opacos de la hoja de mini árboles: filas de girasol, olivo, cacao y café.
export const MINI_TREE_FRAMES: readonly (readonly (readonly [number, number, number, number])[])[] = [
  [[151, 119, 208, 173], [447, 59, 577, 237], [780, 16, 928, 245]],
  [[142, 383, 211, 467], [420, 311, 603, 483], [724, 268, 979, 480]],
  [[137, 664, 218, 750], [408, 531, 610, 749], [723, 523, 982, 749]],
  [[142, 921, 212, 989], [423, 823, 602, 990], [743, 787, 959, 989]],
];
export const MINI_TREE_BASE_Y = [
  [173, 237, 245],
  [467, 483, 480],
  [750, 749, 749],
  [989, 990, 989],
] as const;
export const MINI_TREE_ROW = {
  sunflower: 0, olive: 1, cacao: 2, coffee: 3,
} as const;
// Bounds measured in the full pot PNG; the tree root aligns to the center of the soil surface.
export const WOODEN_POT_FRAME = [418, 141, 958, 633] as const;
export const WOODEN_POT_SOIL_CENTER = { x: 689, y: 322 };
/** Visual scale only; placement footprint and magnetic spacing stay based on the full logical pot size. */
export const WOODEN_POT_DRAW_SCALE = 0.81;
// Fila de la hoja para cada cultivo sembrado.
export const CROP_ROW: Record<string, number> = {
  strawberry: 0, carrot: 1, wheat: 2, corn: 3,
  lettuce: 0, tomato: 1, blueberry: 2, pumpkin: 3,
  potato: 0, grape: 1, sugar_cane: 2, pepper: 3,
};
export const CROP_SHEET_BY_TYPE: Record<string, 'CULTIVOS' | 'CULTIVOS_2' | 'CULTIVOS_3'> = {
  strawberry: 'CULTIVOS', carrot: 'CULTIVOS', wheat: 'CULTIVOS', corn: 'CULTIVOS',
  lettuce: 'CULTIVOS_2', tomato: 'CULTIVOS_2', blueberry: 'CULTIVOS_2', pumpkin: 'CULTIVOS_2',
  potato: 'CULTIVOS_3', grape: 'CULTIVOS_3', sugar_cane: 'CULTIVOS_3', pepper: 'CULTIVOS_3',
};
// El cultivo más ancho de cada hoja ocupa 110 % del ancho lógico de la parcela y sobresale del marco.
export const CROP_SCALE = (1.1 * PLOT_CROP_REF_PX) / Math.max(...CROP_FRAMES.flat().map(([x0, , x1]) => x1 - x0));
export const CROP_SCALE_2 = (1.1 * PLOT_CROP_REF_PX) / Math.max(...CROP_FRAMES_2.flat().map(([x0, , x1]) => x1 - x0));
export const CROP_SCALE_3 = (1.1 * PLOT_CROP_REF_PX) / Math.max(...CROP_FRAMES_3.flat().map(([x0, , x1]) => x1 - x0));
// Individual scales keep every mature canopy wider than the pot; MINI_TREE_BASE_Y preserves root alignment.
export const MINI_TREE_SCALE: Record<keyof typeof MINI_TREE_ROW, number> = {
  sunflower: 0.46, olive: 0.30, cacao: 0.30, coffee: 0.31,
};
export const CROP_PHASE_SCALE_3 = [1, 1, 0.9] as const;
export const CROP_DRAW_OFFSET_Y = 12;
export const CROP_STRAWBERRY_HARVEST_SCALE = 0.75;
export const CROP_SUGAR_CANE_SCALE = 0.85;

/** Casa (casa_nueva_v2.png, 1248 px de ancho): boca superior de la chimenea, en píxeles del sprite. */
export const HOUSE_SOURCE_WIDTH = 1248;
export const HOUSE_CHIMNEY_TOP_PX = { x: 837, y: 138 };
/** Última fila con píxeles visibles del tronco del árbol y del tocón (en píxeles de su PNG de 1200 y 207 px). */
export const TREE_TRUNK_BOTTOM_ROW = 1068;
/** Desplazamiento horizontal (px del PNG) de cada estado del banco de carpintería respecto al reposo; el cuerpo de la mesa queda fijo. */
export const CARPENTRY_FRAME_SHIFT_PX = [0, 8, 15, 23];
/** Borde trasero negro de la mesa en el fotograma de reposo (px del PNG): x0–x1, filas y0…y0+rows-1. Se dibuja por código para que no parpadee entre estados. */
export const CARPENTRY_BACK_EDGE = { x0: 82, x1: 456, y0: 190, rows: 4 };
export const TREE_STUMP_BOTTOM_ROW = 194;

/** Ancho de la caja de colisión de un objeto colocable: footprintW si lo define, si no, ancho − 14. */
export function footprintWidth(key: AssetKey): number {
  const a: { width: number; footprintW?: number } = ASSETS[key];
  return a.footprintW ?? a.width - 14;
}

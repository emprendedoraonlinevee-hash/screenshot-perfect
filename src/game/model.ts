import { footprintWidth, MERCADO_COUNTER_FRONTS, MERCADO_INTERIOR_NATURAL, MERCADO_INTERIOR_TOP_INSET_PX, MERCADO_INTERIOR_WIDTH_PX, PLOT_SIZE, type AssetKey } from '../config/assets';
export type Scene = 'SPECK_EXTERIOR' | 'HOUSE_INTERIOR' | 'HOUSE_UPPER_INTERIOR' | 'SUNVILLE' | 'MARKET_INTERIOR' | 'PET_SHOP_INTERIOR' | 'BANK_INTERIOR';
export type Item = 'hand' | 'strawberry_seed' | 'wheat_seed' | 'water' | 'scissors' | 'axe' | 'wood' | 'strawberry' | 'wheat' | 'flour' | 'egg' | 'cake' | 'mine_kit' | 'coal_kit' | 'gold_kit' | 'void_kit' | 'coal' | 'gold_ore' | 'voidtonium' | 'pickaxe' | 'metal' | 'furnace' | 'carpentry' | 'coop' | 'iron_axe' | 'gold_ingot' | 'steel' | 'milk' | 'chicken' | 'cow' | 'pig' | 'cow_food' | 'pig_food' | 'chicken_food' | 'corn' | 'corn_seed' | 'carrot' | 'carrot_seed' | 'lettuce' | 'lettuce_seed' | 'tomato' | 'tomato_seed' | 'blueberry' | 'blueberry_seed' | 'pumpkin' | 'pumpkin_seed' | 'potato' | 'potato_seed' | 'grape' | 'grape_seed' | 'sugar_cane' | 'sugar_cane_seed' | 'pepper' | 'pepper_seed' | 'sunflower_seed' | 'olive_seed' | 'cacao_seed' | 'coffee_seed' | 'sunflower' | 'olive' | 'cacao' | 'coffee' | 'metal_screw' | 'wooden_pot' | 'plank' | 'ingot' | 'apple_tree' | 'banana_tree' | 'coconut_tree' | 'apple' | 'banana' | 'coconut';
export type Crop = 'strawberry' | 'wheat' | 'corn' | 'carrot' | 'lettuce' | 'tomato' | 'blueberry' | 'pumpkin' | 'potato' | 'grape' | 'sugar_cane' | 'pepper';
export type MiniTreeType = 'sunflower' | 'olive' | 'cacao' | 'coffee';
export const SEED_CROPS: Partial<Record<Item, Crop>> = {
  strawberry_seed: 'strawberry', wheat_seed: 'wheat', corn_seed: 'corn', carrot_seed: 'carrot',
  lettuce_seed: 'lettuce', tomato_seed: 'tomato', blueberry_seed: 'blueberry', pumpkin_seed: 'pumpkin',
  potato_seed: 'potato', grape_seed: 'grape', sugar_cane_seed: 'sugar_cane', pepper_seed: 'pepper',
};
export const MINI_TREE_SEEDS: Partial<Record<Item, MiniTreeType>> = {
  sunflower_seed: 'sunflower', olive_seed: 'olive', cacao_seed: 'cacao', coffee_seed: 'coffee',
};
export const MINI_TREE_FRUITS: Record<MiniTreeType, Item> = {
  sunflower: 'sunflower', olive: 'olive', cacao: 'cacao', coffee: 'coffee',
};
export const ITEMS: Record<Item, { name: string; icon: string; tool?: boolean; price?: number; asset?: AssetKey }> = {
  hand: { name: 'Mano', icon: '✋', tool: true }, strawberry_seed: { name: 'Semillas de fresa', icon: '🌱', price: 8 }, wheat_seed: { name: 'Semillas de trigo', icon: '🌾', price: 6 },
  water: { name: 'Regadera', icon: '💧', tool: true }, scissors: { name: 'Tijeras', icon: '✂️', tool: true }, axe: { name: 'Hacha T1', icon: '🪓', tool: true }, iron_axe: { name: 'Hacha de hierro', icon: '🪓', tool: true }, gold_ingot: { name: 'Lingote de oro', icon: '🥇' }, steel: { name: 'Acero', icon: '⚙️' }, milk: { name: 'Leche', icon: '🥛' }, corn: { name: 'Maíz', icon: '🌽' }, corn_seed: { name: 'Semillas de maíz', icon: '🌱', price: 7 }, carrot_seed: { name: 'Semillas de zanahoria', icon: '🌱', price: 9 }, carrot: { name: 'Zanahoria', icon: '🥕', price: 12 }, cow_food: { name: 'Comida de vaca', icon: '🥣' }, pig_food: { name: 'Comida de cerdo', icon: '🍲' }, chicken_food: { name: 'Comida de pollo', icon: '🪶' }, wood: { name: 'Madera T1', icon: '🪵' }, strawberry: { name: 'Fresa', icon: '🍓', price: 15 }, wheat: { name: 'Trigo', icon: '🌾', price: 10 }, flour: { name: 'Harina', icon: '🌼', price: 30 }, egg: { name: 'Huevo', icon: '🥚', price: 20 }, cake: { name: 'Tarta de fresa', icon: '🍰', price: 120 }, mine_kit: { name: 'Kit minero T1', icon: '⛏️', price: 100 }, coal_kit: { name: 'Kit minero T2', icon: '⛏️', price: 250 }, gold_kit: { name: 'Kit minero T3', icon: '⛏️', price: 500 }, void_kit: { name: 'Kit minero T4', icon: '⛏️', price: 1000 }, coal: { name: 'Carbón T2', icon: '🪨', price: 14 }, gold_ore: { name: 'Mineral de oro T3', icon: '🥇', price: 35 }, voidtonium: { name: 'Voidtonium T4', icon: '🔮', price: 80 }, pickaxe: { name: 'Pico T1', icon: '⛏️', tool: true }, plank: { name: 'Tabla de madera', icon: '🪵' }, ingot: { name: 'Lingote de metal', icon: '🪙' }, metal: { name: 'Metal T1', icon: '🔩', price: 12 }, furnace: { name: 'Horno de fundición', icon: '🔥', price: 300 }, carpentry: { name: 'Mesa de carpintería', icon: '🪚', price: 250 }, coop: { name: 'Casita de pollos', icon: '🏠', price: 150 }, chicken: { name: 'Pollito', icon: '🐤', price: 50 }, cow: { name: 'Vaca', icon: '🐄', price: 200 }, pig: { name: 'Cerda', icon: '🐖', price: 180 }, 
  lettuce: { name: 'Lechuga', icon: '🥬' }, lettuce_seed: { name: 'Semillas de lechuga', icon: '🌱', price: 6 },
  tomato: { name: 'Tomate', icon: '🍅' }, tomato_seed: { name: 'Semillas de tomate', icon: '🌱', price: 9 },
  blueberry: { name: 'Arándanos', icon: '🫐' }, blueberry_seed: { name: 'Semillas de arándanos', icon: '🌱', price: 12 },
  pumpkin: { name: 'Calabaza', icon: '🎃' }, pumpkin_seed: { name: 'Semillas de calabaza', icon: '🌱', price: 10 },
  potato: { name: 'Papas', icon: '🥔' }, potato_seed: { name: 'Semillas de papa', icon: '🌱', price: 8 },
  grape: { name: 'Uvas', icon: '🍇' }, grape_seed: { name: 'Semillas de uva', icon: '🌱', price: 12 },
  sugar_cane: { name: 'Caña de azúcar', icon: '🎋' }, sugar_cane_seed: { name: 'Semillas de caña de azúcar', icon: '🌱', price: 10 },
  pepper: { name: 'Pimientos', icon: '🌶️' }, pepper_seed: { name: 'Semillas de pimiento', icon: '🌱', price: 11 },
  sunflower_seed: { name: 'Semilla de Girasol', icon: '🌱', price: 15 },
  olive_seed: { name: 'Semilla de Olivo', icon: '🌱', price: 18 },
  cacao_seed: { name: 'Semilla de Cacao', icon: '🌱', price: 20 },
  coffee_seed: { name: 'Semilla de Café', icon: '🌱', price: 18 },
  sunflower: { name: 'Girasol', icon: '🌻' },
  olive: { name: 'Aceitunas', icon: '🫒' },
  cacao: { name: 'Cacao', icon: '🍫' },
  coffee: { name: 'Café', icon: '☕' },
  metal_screw: { name: 'Tornillo de Metal', icon: '🔩' },
  wooden_pot: { name: 'Maceta de Madera', icon: '🪴', asset: 'WOODEN_POT' }, apple_tree: { name: 'Manzano', icon: '🌳', price: 80 }, banana_tree: { name: 'Bananero', icon: '🌴', price: 90 }, coconut_tree: { name: 'Cocotero', icon: '🌴', price: 100 }, apple: { name: 'Manzana', icon: '🍎' }, banana: { name: 'Banana', icon: '🍌' }, coconut: { name: 'Coco', icon: '🥥' },
};
export type AvatarGender = 'boy' | 'girl';
export type OutfitStyle = 'overalls' | 'dress';
export type HairStyle = 'short' | 'messy' | 'pigtails' | 'long' | 'buns';
export interface Avatar {
  gender: AvatarGender;
  skinColor: string;
  outfitStyle: OutfitStyle;
  outfitColor: string;
  hairStyle: HairStyle;
  hairColor: string;
}
export interface AvatarFrame { frameRow: 0 | 1 | 2 | 3; frameCol: 0 | 1 | 2 | 3 }
export const DEFAULT_AVATAR: Avatar = {
  gender: 'boy', skinColor: 'default', outfitStyle: 'overalls', outfitColor: '#d88b3b',
  hairStyle: 'short', hairColor: '#55382b',
};
export interface Entity { id: string; asset: AssetKey; label: string; x: number; y: number; w: number; h: number; fw: number; fh: number; solid: boolean; movable: boolean; crop?: Crop; fruitTree?: FruitTreeType; fruitTreeMatureAt?: number; fruitTreeReadyAt?: number; fruitTreeHarvestCount?: number; miniTree?: MiniTreeType; miniTreeMatureAt?: number; miniTreeReadyAt?: number; miniTreeHarvestCount?: number; miniTreeHarvestedAt?: number; stationJob?: Item; stationAt?: number; furnaceUntil?: number; furnaceWood?: number; watered?: boolean; readyAt?: number; hits?: number; removed?: boolean; stumpUntil?: number; cart?: MineCart; cartAt?: number; chickens?: number; eggs?: number; fedUntil?: number; eggAt?: number; milk?: number; milkDone?: boolean }
/** Jugador remoto de la plaza. Solo lectura en el cliente; se preparará para WebSockets. */
export interface RemotePlayer { id: string; name: string; x: number; y: number; avatar: Avatar }
export interface OrderTemplate { npc: string; text: string; items: [Item, number][]; gold: number; xp: number }
export interface Order extends OrderTemplate { id: number }
export interface GameState { version: 1; avatar: Avatar | null; name: string; scene: Scene; player: { x: number; y: number }; entities: Entity[]; stovePos?: { x: number; y: number }; inventory: Partial<Record<Item, number>>; hotbar: (Item | null)[]; selected: Item | null; quest: number; accepted: boolean; gold: number; xp: number; energy: number; water: number; planted: number; watered: number; harvested: number; stoveWood: number; fireUntil: number; cookAt: number; millAt: number; millRecipe: Item; miningLevel: number; bank: number; orders: number; board: Order[]; boardTimers: number[]; boardSeq: number; remotePlayers: RemotePlayer[]; clock: number; log: string[] }
interface LegacyStationState { carpentryAt?: number; carpentryJob?: Item; furnaceUntil?: number; furnaceAt?: number; furnaceJob?: Item; furnaceWood?: number }
export const TREE_REGROW_MS = 300000;

// ---------- Árboles frutales: se colocan en el suelo, dan frutos cada 5 min y se cosechan con el Hacha ----------
export type FruitTreeType = 'apple' | 'banana' | 'coconut';
export const FRUIT_TREE_BY_ASSET: Partial<Record<AssetKey, FruitTreeType>> = { APPLE_TREE: 'apple', BANANA_TREE: 'banana', COCONUT_TREE: 'coconut' };
export const FRUIT_TREE_FRUIT: Record<FruitTreeType, Item> = { apple: 'apple', banana: 'banana', coconut: 'coconut' };
export const FRUIT_TREE_GROW_MS = 300000;
export const FRUIT_TREE_PRODUCTION_MS = 300000;
export const FRUIT_TREE_FRUIT_COUNT = 2;
/** Fase visual: 0 brote sin madurar, 1 vacío (esperando frutos), 2 con frutos listos. */
export function fruitTreeStage(e: Entity, s: GameState): 0 | 1 | 2 {
  if (!e.fruitTree || e.stumpUntil !== undefined) return 0;
  if (s.clock < (e.fruitTreeMatureAt ?? Infinity)) return 0;
  return s.clock >= (e.fruitTreeReadyAt ?? Infinity) ? 2 : 1;
}
/** Se llama al colocar el árbol. El manzano ya viene con frutos; el banano y el coco maduran en 5 min. */
export function initFruitTree(e: Entity, s: GameState): void {
  const type = FRUIT_TREE_BY_ASSET[e.asset];
  if (!type) return;
  e.fruitTree = type;
  e.fruitTreeMatureAt = s.clock + (type === 'apple' ? 0 : FRUIT_TREE_GROW_MS);
  e.fruitTreeReadyAt = e.fruitTreeMatureAt;
  e.fruitTreeHarvestCount = 0;
}
function chopTree(s: GameState, e: Entity, tool: Item): string {
  if (e.stumpUntil !== undefined) return `Tocón: volverá a crecer en ${formatTime(e.stumpUntil - s.clock)}.`;
  const need = tool === 'iron_axe' ? 2 : 3;
  if (s.energy < 2) return 'Necesitas energía. Visita la fuente.';
  s.energy -= 2;
  e.hits = (e.hits ?? 0) + 1;
  if (e.hits >= need) {
    e.hits = 0;
    e.stumpUntil = s.clock + TREE_REGROW_MS;
    addItem(s, 'wood', 1);
    return '¡Has obtenido 1 madera T1!';
  }
  return `Golpe ${e.hits}/${need}`;
}
function harvestFruitTree(s: GameState, e: Entity): string {
  if (!e.fruitTree) return 'Este árbol todavía no está listo.';
  if (e.stumpUntil !== undefined) return `Tocón: volverá a crecer en ${formatTime(e.stumpUntil - s.clock)}.`;
  const fruit = FRUIT_TREE_FRUIT[e.fruitTree];
  const name = ITEMS[fruit].name.toLowerCase();
  if (fruitTreeStage(e, s) !== 2) {
    const until = s.clock < (e.fruitTreeMatureAt ?? 0) ? (e.fruitTreeMatureAt ?? s.clock) : (e.fruitTreeReadyAt ?? s.clock);
    return `Aún no tiene frutos. Listo en ${formatTime(until - s.clock)}.`;
  }
  if (s.energy < 2) return 'Necesitas energía. Visita la fuente.';
  s.energy -= 2;
  addItem(s, fruit, FRUIT_TREE_FRUIT_COUNT);
  e.fruitTreeHarvestCount = (e.fruitTreeHarvestCount ?? 0) + 1;
  e.fruitTreeReadyAt = s.clock + FRUIT_TREE_PRODUCTION_MS;
  return `¡Has cosechado ${FRUIT_TREE_FRUIT_COUNT} ${name}! Producirá más en ${formatTime(FRUIT_TREE_PRODUCTION_MS)}.`;
}
export const ORDER_CAP = 3;
export const ORDER_RESTOCK_MS = 10000;
export const ORDER_CATALOG: OrderTemplate[] = [
  { npc: 'Rita', text: 'Necesito 3 de harina y 2 huevos.', items: [['flour', 3], ['egg', 2]], gold: 150, xp: 40 },
  { npc: 'Rita', text: 'Una tarta de fresa para la fiesta del pueblo.', items: [['cake', 1]], gold: 220, xp: 70 },
  { npc: 'Beto', text: 'Tengo hambre de fresas frescas: envíame 6.', items: [['strawberry', 6]], gold: 90, xp: 25 },
  { npc: 'Beto', text: 'El molino necesita trigo. Son 8.', items: [['wheat', 8]], gold: 80, xp: 20 },
  { npc: 'Luis', text: 'Necesito 5 de madera para el taller.', items: [['wood', 5]], gold: 70, xp: 20 },
  { npc: 'Luis', text: 'Dame 6 de metal T1, por favor.', items: [['metal', 6]], gold: 110, xp: 30 },
  { npc: 'Luis', text: 'Necesito 2 lingotes de metal para reparar la cerca del corral.', items: [['ingot', 2]], gold: 200, xp: 60 },
  { npc: 'Luis', text: 'Un lingote de oro para el joyero de Sunville.', items: [['gold_ingot', 1]], gold: 320, xp: 90 },
  { npc: 'Beto', text: 'Mi carretilla se rompió: dame 2 tablas de madera.', items: [['plank', 2]], gold: 120, xp: 40 },
  { npc: 'Rita', text: 'Para el horno nuevo del pueblo: 1 acero.', items: [['steel', 1]], gold: 260, xp: 80 },
];
export function initialState(now = Date.now()): GameState {
  return { version: 1, avatar: null, name: 'Viajero', scene: 'SPECK_EXTERIOR', player: { x: 560, y: 575 }, entities: [entity('house', 'HOUSE', 'Tu casa', 405, 230, 170, 156, 150, 46), entity('tree1', 'TREE', 'Roble T1', 190, 280, 100, 140, 24, 24, true), entity('tree2', 'TREE', 'Roble T1', 790, 360, 100, 140, 24, 24, true), ...[0,1,2,3].map(i => entity(`plot${i}`, 'PLOT_EMPTY', 'Parcela T1', 420 + (i % 2) * PLOT_SIZE, 465 + Math.floor(i / 2) * PLOT_SIZE, PLOT_SIZE, PLOT_SIZE, 0, 0, true)), entity('beto', 'NPC_BETO', 'Beto', 680, 437, 32, 48, 32, 24)], inventory: { hand: 1 }, hotbar: ['hand', null, null, null, null], selected: 'hand', quest: 1, accepted: false, gold: 0, xp: 0, energy: 100, water: 20, planted: 0, watered: 0, harvested: 0, stoveWood: 0, fireUntil: 0, cookAt: 0, millAt: 0, millRecipe: 'flour', miningLevel: 1, bank: 0, orders: 0, board: [], boardTimers: [], boardSeq: 0, remotePlayers: [], clock: now, log: ['¡Tu nueva aventura está a punto de comenzar!'] };
}
// Posición inicial de la cocina en la casa: base sobre el suelo de madera (y=590), a la izquierda del centro.
export const STOVE_HOME = { x: 343, y: 436 };
export function sceneEntities(s: GameState): Entity[] {
  if (s.scene === 'SPECK_EXTERIOR') return s.entities.filter(e => !e.removed && !(e.id === 'beto' && s.quest >= 12));
  if (s.scene === 'HOUSE_UPPER_INTERIOR') return [entity('stairs_down', 'STAIRS', 'Bajar', 800, 575, 120, 47, 0, 0)];
  if (s.scene === 'HOUSE_INTERIOR') return [entity('exit', 'DOOR', 'Salir al Speck', 230, 560, 80, 100, 0, 0), entity('stairs_up', 'STAIRS', 'Subir', 505, 520, 90, 50, 0, 0), entity('rita', 'NPC_RITA', 'Rita', 735, 512, 32, 48, 32, 24), entity('stove', 'STONE_STOVE', 'Cocina de piedra T1', s.stovePos?.x ?? STOVE_HOME.x, s.stovePos?.y ?? STOVE_HOME.y, 154, 154, 0, 0, true)];
  if (s.scene === 'SUNVILLE') return [...(s.quest >= 12 ? [entity('beto', 'NPC_BETO', 'Beto', 1040, 850, 32, 48, 32, 24)] : []), entity('fountain', 'FOUNTAIN', 'Fuente de energía', 1135, 800, 130, 110, 110, 40), entity('windmill', 'WINDMILL', 'Molino de viento', 360, 300, 150, 210, 100, 40), entity('market', 'DOOR', 'Mercado', 1530, 285, 330, 225, 300, 40), entity('pets', 'DOOR', 'Tienda de animales', 1700, 1180, 100, 120, 90, 35), entity('bank', 'DOOR', 'Banco', 520, 1180, 100, 120, 90, 35)];
  if (s.scene === 'MARKET_INTERIOR') return [entity('luis', 'NPC_LUIS', 'Luis · Herramientas', 269, 422, 32, 48, 32, 24), entity('marta', 'NPC_MARTA', 'Marta · Semillas', 533, 422, 32, 48, 32, 24), entity('oto', 'NPC_OTO', 'Oto · Intercambio', 790, 422, 32, 48, 32, 24), entity('exit', 'DOOR', 'Volver a Sunville', 510, 510, 80, 100, 0, 0)];
  if (s.scene === 'PET_SHOP_INTERIOR') return [entity('seller', 'NPC_MARTA', 'Clara · Animales', 520, 330, 32, 48, 32, 24), entity('exit', 'DOOR', 'Volver a Sunville', 510, 560, 80, 100, 0, 0)];
  return [entity('banker', 'NPC_LUIS', 'Banquero', 520, 330, 32, 48, 32, 24), entity('exit', 'DOOR', 'Volver a Sunville', 510, 560, 80, 100, 0, 0)];
}
export const entity = (id: string, asset: AssetKey, label: string, x: number, y: number, w: number, h: number, fw: number, fh: number, movable = false): Entity => ({ id, asset, label, x, y, w, h, fw, fh, solid: fw > 0, movable });
export const count = (s: GameState, item: Item) => s.inventory[item] ?? 0;
export function addItem(s: GameState, item: Item, n: number) { s.inventory[item] = count(s, item) + n; if (!s.hotbar.includes(item)) { const i = s.hotbar.indexOf(null); if (i >= 0) s.hotbar[i] = item; } }
export function consume(s: GameState, item: Item, n = 1): boolean { if (count(s, item) < n) return false; s.inventory[item] = count(s, item) - n; if (count(s, item) === 0) { s.hotbar = s.hotbar.map(i => i === item ? null : i); if (s.selected === item) s.selected = null; } return true; }
export function stacks(s: GameState, item: Item): number[] { let n = count(s, item); const result: number[] = []; while(n > 0) { result.push(Math.min(99,n)); n -= 99; } return result; }
/** Equipa un ítem sin alternar. Para el clic/tecla que puede deseleccionar, usa toggleSelection. */
export function equip(s: GameState, item: Item) { if (!count(s, item)) return; if (!s.hotbar.includes(item)) { const slot = s.hotbar.indexOf(null); s.hotbar[slot < 0 ? 4 : slot] = item; } s.selected = item; }
/** Clic o tecla 1–5: repetir el mismo ítem lo suelta; la Mano se mantiene; en la plaza pública no hay Mano. */
export function toggleSelection(s: GameState, item: Item | null): Item | null {
  if (!item || (item === 'hand' && !canEdit(s))) { s.selected = null; return null; }
  if (s.selected === item && item !== 'hand') { s.selected = null; return null; }
  equip(s, item);
  return s.selected;
}
/** La plaza pública de Sunville no admite edición: ni mover objetos ni construir. */
export const canEdit = (s: GameState) => s.scene !== 'SUNVILLE';
export function note(s: GameState, message: string) { s.log = [message, ...s.log].slice(0, 20); }
export function footprint(e: Entity) { return { x: e.x + (e.w - e.fw) / 2, y: e.y + e.h - e.fh, w: e.fw, h: e.fh }; }
export function overlaps(a: {x:number;y:number;w:number;h:number}, b: {x:number;y:number;w:number;h:number}) { return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y; }
/** Centro de la imagen de la casa: la cámara lo usa para centrar la planta en pantalla. */
export function roomViewCenter(scene: Scene): { x: number; y: number } | null {
  return scene === 'HOUSE_INTERIOR' || scene === 'HOUSE_UPPER_INTERIOR' ? { x: 550, y: 472.4 } : null;
}
export const bounds = (scene: Scene) => scene === 'SUNVILLE' ? { x: 60, y: 60, w: 2280, h: 1680 } : scene.endsWith('INTERIOR') ? { x: 180, y: 280, w: 740, h: 380 } : { x: 100, y: 215, w: 900, h: 460 };
/** Tamaño del mapa en píxeles lógicos. La plaza usa cámara que sigue al jugador. */
export const mapSize = (scene: Scene) => scene === 'SUNVILLE' ? { w: 2400, h: 1800, follow: true } : { w: 1100, h: 850, follow: false };
// Suelo de madera de la planta baja: dónde se pueden colocar objetos. La pared del fondo queda fuera (y<525).
export const HOUSE_FLOOR = { x: 115, y: 525, w: 885, h: 135 };
export function placementBounds(scene: Scene) { return scene === 'HOUSE_INTERIOR' ? HOUSE_FLOOR : scene === 'MARKET_INTERIOR' ? MARKET_FLOOR : bounds(scene); }
// Caminar en la planta baja: sólo el suelo de madera (los pies no pueden subir a la pared del fondo).
export function walkBounds(scene: Scene) { return scene === 'HOUSE_INTERIOR' ? HOUSE_FLOOR : scene === 'MARKET_INTERIOR' ? MARKET_FLOOR : bounds(scene); }
export function canPlace(s: GameState, e: Entity): boolean {
  const base = e.fw ? footprint(e) : { x:e.x, y:e.y, w:e.w, h:e.h }; const b = placementBounds(s.scene);
  // En el suelo de la casa se mide la base (línea donde toca el piso), no la altura del sprite.
  const ground = { x: e.x, y: e.y + e.h - 1, w: e.w, h: 1 };
  const onFloor = s.scene === 'HOUSE_INTERIOR'
    ? ground.x >= b.x && ground.x + ground.w <= b.x + b.w && ground.y >= b.y && ground.y + ground.h <= b.y + b.h && !sceneEntities(s).some(o => o.asset === 'STAIRS' && overlaps(ground, o))
    : base.x >= b.x && base.y >= b.y && base.x + base.w <= b.x + b.w && base.y + base.h <= b.y + b.h;
  // Las parcelas no son sólidas, así que se comprueba su solape aparte: nunca quedan encimadas.
  const plotOverlap = e.id.startsWith('plot') && sceneEntities(s).some(o => o.id !== e.id && o.id.startsWith('plot') && !o.removed && overlaps(e, o));
  // La cocina de la casa no tiene colisión: no se compara con los sólidos (sólo con suelo, pared y escalera).
  const freeInHouse = s.scene === 'HOUSE_INTERIOR' && !e.fw;
  return !plotOverlap && onFloor && (freeInHouse || !sceneEntities(s).some(other => other.id !== e.id && other.solid && overlaps(base, footprint(other))));
}
/** Imán de parcelas: encaja el borde exterior (la caja lógica coincide con el marco) a menos de 15 px, en los 4 lados, sin superponerse. */
export function magneticSnap(e: Entity, others: Entity[]): {x:number;y:number} {
  if (!e.id.startsWith('plot')) return { x:e.x, y:e.y };
  const plots = others.filter(p => p.id !== e.id && p.id.startsWith('plot') && !p.removed);
  const hitsPlot = (x:number, y:number) => plots.some(p => x < p.x+p.w && x+e.w > p.x && y < p.y+p.h && y+e.h > p.y);
  const SNAP_PX = 15;
  let x = e.x, y = e.y;
  // 1) Encaje a menos de SNAP_PX en los 4 lados. Dos pasadas: la segunda vuelve a alinear X con la Y ya encajada.
  for (let pass = 0; pass < 2; pass++) {
    let dx = SNAP_PX, dy = SNAP_PX;
    for (const p of plots) {
      if (y < p.y+p.h+SNAP_PX && y+e.h > p.y-SNAP_PX) for (const sx of [p.x-e.w, p.x+p.w, p.x]) if (Math.abs(sx-e.x) < dx && !hitsPlot(sx, y)) { x = sx; dx = Math.abs(sx-e.x); }
      if (x < p.x+p.w+SNAP_PX && x+e.w > p.x-SNAP_PX) for (const sy of [p.y-e.h, p.y+p.h, p.y]) if (Math.abs(sy-e.y) < dy && !hitsPlot(x, sy)) { y = sy; dy = Math.abs(sy-e.y); }
    }
  }
  // 2) Contacto: si una parcela toca a otra por un lado, se alinea también en el otro eje, borde con borde, aunque esté más lejos de SNAP_PX.
  for (const p of plots) {
    const sharesX = x < p.x+p.w && x+e.w > p.x, sharesY = y < p.y+p.h && y+e.h > p.y;
    if (sharesX && (Math.abs(y-(p.y+p.h)) < SNAP_PX || Math.abs(y+e.h-p.y) < SNAP_PX)) {
      const opts = [p.x, p.x+p.w-e.w].filter(sx => !hitsPlot(sx, y)).sort((a,b)=>Math.abs(a-x)-Math.abs(b-x));
      if (opts[0] !== undefined) x = opts[0];
    }
    if (sharesY && (Math.abs(x-(p.x+p.w)) < SNAP_PX || Math.abs(x+e.w-p.x) < SNAP_PX)) {
      const opts = [p.y, p.y+p.h-e.h].filter(sy => !hitsPlot(x, sy)).sort((a,b)=>Math.abs(a-y)-Math.abs(b-y));
      if (opts[0] !== undefined) y = opts[0];
    }
  }
  // 3) Si el encaje completo solapa, se conserva el eje que sí encaja. Sin empuje: una colocación encima de otra se rechaza en canPlace.
  if (!hitsPlot(x, y)) return { x, y };
  if (x !== e.x && !hitsPlot(x, e.y)) return { x, y: e.y };
  if (y !== e.y && !hitsPlot(e.x, y)) return { x: e.x, y };
  return { x: e.x, y: e.y };
}
/** Imán exclusivo de macetas: alinea sus bordes entre sí, sin afectar a parcelas ni otros objetos. */
export function magneticPotSnap(e: Entity, others: Entity[]): {x:number;y:number} {
  if(e.asset!=='WOODEN_POT')return {x:e.x,y:e.y};
  const pots=others.filter(other=>other.id!==e.id&&other.asset==='WOODEN_POT'&&!other.removed);
  const overlapsPot=(x:number,y:number)=>pots.some(p=>x<p.x+p.w&&x+e.w>p.x&&y<p.y+p.h&&y+e.h>p.y);
  const SNAP_PX=15;let x=e.x,y=e.y;
  for(let pass=0;pass<2;pass++){
    let dx=SNAP_PX,dy=SNAP_PX;
    for(const p of pots){
      if(y<p.y+p.h+SNAP_PX&&y+e.h>p.y-SNAP_PX)for(const sx of [p.x-e.w,p.x+p.w,p.x])if(Math.abs(sx-e.x)<dx&&!overlapsPot(sx,y)){x=sx;dx=Math.abs(sx-e.x);}
      if(x<p.x+p.w+SNAP_PX&&x+e.w>p.x-SNAP_PX)for(const sy of [p.y-e.h,p.y+p.h,p.y])if(Math.abs(sy-e.y)<dy&&!overlapsPot(x,sy)){y=sy;dy=Math.abs(sy-e.y);}
    }
  }
  if(!overlapsPot(x,y))return {x,y};
  if(x!==e.x&&!overlapsPot(x,e.y))return {x,y:e.y};
  if(y!==e.y&&!overlapsPot(e.x,y))return {x:e.x,y};
  return {x:e.x,y:e.y};
}
export function movePlayer(s: GameState, dx: number, dy: number) {
  const obstacles = sceneEntities(s).filter(e => e.solid).map(footprint);
  if (s.scene === 'MARKET_INTERIOR') obstacles.push(...MARKET_COUNTER_COLLISIONS);
  const b=walkBounds(s.scene); for(const axis of ['x','y'] as const) { const next = { ...s.player, [axis]: s.player[axis] + (axis==='x'?dx:dy) }; const p={x:next.x-10,y:next.y-9,w:20,h:12};
    if(p.x>=b.x && p.x+p.w<=b.x+b.w && p.y>=b.y && p.y+p.h<=b.y+b.h && !obstacles.some(obstacle=>overlaps(p,obstacle))) s.player=next;
  }
}
const SPAWN: Partial<Record<Scene, { x: number; y: number }>> = { SUNVILLE: { x: 1200, y: 1300 }, MARKET_INTERIOR: { x: 650, y: 572 } };
/** Piso caminable del mercado (coordenadas del mapa): delante de los mostradores hasta la salida. */
export const MARKET_FLOOR = { x: 40, y: 500, w: 1020, h: 82 };
/** Colisiones invisibles de los mostradores, derivadas de su huella fuente en el PNG. */
export const MARKET_COUNTER_COLLISIONS = MERCADO_COUNTER_FRONTS.map(({ x, y, w, collisionH }) => {
  const scale = MERCADO_INTERIOR_WIDTH_PX / MERCADO_INTERIOR_NATURAL.w;
  const room = bounds('MARKET_INTERIOR');
  return {
    x: room.x + room.w / 2 - MERCADO_INTERIOR_WIDTH_PX / 2 + x * scale,
    y: room.y - MERCADO_INTERIOR_TOP_INSET_PX + y * scale,
    w: w * scale,
    h: collisionH * scale,
  };
});
/** Puntos de aparición al subir y bajar la escalera. */
export const UPPER_SPAWN = { x: 770, y: 612 };
export const LOWER_SPAWN = { x: 550, y: 600 };
export function travel(s: GameState, scene: Scene, at?: { x: number; y: number }) { s.scene=scene; s.player={ ...(at ?? SPAWN[scene] ?? { x: 550, y: 590 }) }; s.selected=null; }
/** Sube o baja por la escalera según la escena actual. */
export function useStairs(s: GameState, e: Entity): boolean {
  if (e.id === 'stairs_up' && s.scene === 'HOUSE_INTERIOR') { travel(s, 'HOUSE_UPPER_INTERIOR', UPPER_SPAWN); note(s, 'Subes al segundo piso.'); return true; }
  if (e.id === 'stairs_down' && s.scene === 'HOUSE_UPPER_INTERIOR') { travel(s, 'HOUSE_INTERIOR', LOWER_SPAWN); note(s, 'Bajas a la planta baja.'); return true; }
  return false;
}
/** Al caminar sobre una escalera (la caja de los pies entra en su zona) cambia de planta. */
export function stairTrigger(s: GameState): boolean {
  const feet = { x: s.player.x - 10, y: s.player.y - 9, w: 20, h: 12 };
  return sceneEntities(s).some(e => e.asset === 'STAIRS' && overlaps(feet, e) && useStairs(s, e));
}
export function ready(e: Entity,s: GameState) { return !!e.watered && (e.readyAt ?? Infinity)<=s.clock; }
/** Tiempo de crecimiento de un cultivo regado. */
export const CROP_GROW_MS = 60000;
/** Fase visual del cultivo: 0 brote, 1 crecido, 2 cosecha. Sin riego o a menos de la mitad del tiempo, brote; después, crecido; lista, cosecha. */
export function cropStage(e: Entity, s: GameState): 0 | 1 | 2 {
  if (!e.watered) return 0;
  if (ready(e, s)) return 2;
  const progress = 1 - ((e.readyAt ?? s.clock) - s.clock) / CROP_GROW_MS;
  return progress < 0.5 ? 0 : 1;
}
export const MINI_TREE_GROW_MS = 300000;
export const MINI_TREE_PRODUCTION_MS = 3600000;
export const MINI_TREE_FRUIT_COUNT = 3;
export const MINI_TREE_MAX_HARVESTS = 5;
/** Fase: brote y árbol crecido durante su crecimiento; luego permanece crecido una hora produciendo fruto. */
export function miniTreeStage(e: Entity, s: GameState): 0 | 1 | 2 {
  if (!e.miniTree) return 0;
  const readyAt = e.miniTreeReadyAt ?? Infinity;
  if (readyAt <= s.clock) return 2;
  const matureAt = e.miniTreeMatureAt ?? (e.miniTreeHarvestedAt !== undefined ? s.clock : readyAt);
  if (s.clock >= matureAt) return 1;
  return s.clock >= matureAt - MINI_TREE_GROW_MS / 2 ? 1 : 0;
}
/** Vaca: cada alimentación inicia un ciclo de 1 h: 50 min comiendo y 10 min de descanso de pie. */
export const COW_CYCLE_MS = 3600000;
export const COW_REST_MS = 600000;
export const COW_EAT_MS = COW_CYCLE_MS - COW_REST_MS;
export const COW_MILK_MAX = 5;
/** La vaca está comiendo en este instante (cabeza abajo). */
export function cowEating(e: Entity, now: number): boolean {
  return e.asset === 'COW' && (e.fedUntil ?? 0) > now && now < (e.fedUntil ?? 0) - COW_REST_MS;
}
/** Avanza el reloj, regenera tocones, coloca gallinas/huevos y abre pedidos nuevos. */
export function updateTime(s: GameState, now: number) {
  s.clock=now;
  for (const e of s.entities) if (e.stumpUntil !== undefined && now >= e.stumpUntil) {
    delete e.stumpUntil;
    e.hits = 0;
    if (e.fruitTree) {
      e.fruitTreeMatureAt = now;
      e.fruitTreeReadyAt = now;
      e.fruitTreeHarvestCount = 0;
    }
  }
  // Vaca: al terminar los 50 min de comida produce 1 leche (máximo 5); después del ciclo queda de pie hasta que se le vuelva a dar de comer.
  for(const e of s.entities) if(e.asset==='COW' && (e.fedUntil??0)>0) {
    if(!e.milkDone && now>=(e.fedUntil??0)-COW_REST_MS) { e.milkDone=true; if((e.milk??0)<COW_MILK_MAX) e.milk=(e.milk??0)+1; }
    if(now>=(e.fedUntil??0)) { delete e.fedUntil; delete e.milkDone; }
  }
  for(const e of s.entities) if(e.stationAt!==undefined&&now>=e.stationAt) {
    const job=e.stationJob;
    delete e.stationAt;delete e.stationJob;
    if(job){addItem(s,job,1);note(s,`¡${ITEMS[job].name} lista! Ya está en tu mochila.`);}
  }
  for(const e of s.entities) if(e.asset.startsWith('MINE_')) updateCart(e,now);
  for(const e of s.entities) if(e.asset==='CHICKEN_COOP' && (e.chickens??0)>0 && (e.fedUntil??0)>0) {
    const end=Math.min(now,e.fedUntil??0); const at=e.eggAt??(now+300000);
    if(end>=at) { const cycles=Math.floor((end-at)/300000)+1; e.eggs=(e.eggs??0)+cycles*(e.chickens??0); e.eggAt=at+cycles*300000; }
  }
  while(s.board.length<ORDER_CAP && s.boardTimers.some(t=>t<=now)) { s.boardTimers.splice(s.boardTimers.findIndex(t=>t<=now),1); spawnOrder(s); }
}
export const formatTime=(ms:number)=>`${Math.floor(Math.max(0,ms)/60000).toString().padStart(2,'0')}:${Math.ceil((Math.max(0,ms)%60000)/1000).toString().padStart(2,'0')}`;
export const QUESTS = [
  { title:'Una semilla, una aventura', npc:'Beto', text:'Habla con Beto y planta 4 semillas de fresa.', task:'Plantar semillas de fresa', total:4 },
  { title:'Un poquito de agua', npc:'Beto', text:'Vuelve con Beto. Equipa la regadera y riega tus 4 parcelas.', task:'Regar las parcelas', total:4 },
  { title:'El fruto de tu esfuerzo', npc:'Beto', text:'Espera a que crezcan las fresas. Pide las tijeras a Beto y cosecha.', task:'Cosechar fresas', total:4 },
  { title:'Un hogar cálido', npc:'Rita', text:'Entra a tu casa y habla con Rita. Golpea cada roble 3 veces con el hacha.', task:'Conseguir madera T1', total:2 },
  { title:'Enciende la cocina', npc:'Rita', text:'Equipa la madera y coloca 2 unidades en la cocina de piedra.', task:'Alimentar la cocina', total:2 },
  { title:'Una dulce bienvenida', npc:'Rita', text:'Pide los ingredientes a Rita, prepara una tarta y entrégasela.', task:'Preparar tarta de fresa', total:1 },
  { title:'Campos dorados', npc:'Beto', text:'Siembra, riega y cosecha 4 trigos. Después habla con Beto.', task:'Cosechar trigo', total:4 },
  { title:'El corazón de Sunville', npc:'Beto', text:'Visita el molino, prepara 2 harinas y entrégaselas a Beto.', task:'Crear sacos de harina', total:2 },
  { title:'Tesoros bajo la tierra', npc:'Beto', text:'Coloca el kit minero y extrae metal con el pico. Vuelve con Beto.', task:'Obtener metal T1', total:5 },
  { title:'Manos a la obra', npc:'Beto', text:'Compra las dos mesas a Luis en el mercado y colócalas en tu Speck.', task:'Colocar mesas de trabajo', total:2 },
  { title:'Tu aventura empieza aquí', npc:'Sunville', text:'Elige tu nombre y descubre los pedidos de tus vecinos.', task:'Comenzar tu aventura', total:1 },
  { title:'Recarga tu energía', npc:'Beto', text:'Beto se ha mudado junto a la fuente de Sunville. Acércate, haz clic en ella con E y recarga tu energía.', task:'Recargar energía en la fuente', total:1 },
];
export function questProgress(s: GameState) { switch(s.quest) { case 1:return s.planted; case 2:return s.watered; case 3:return s.harvested; case 4:return count(s,'wood'); case 5:return s.stoveWood; case 6:return count(s,'cake'); case 7:return count(s,'wheat'); case 8:return count(s,'flour'); case 9:return count(s,'metal'); case 10:return s.entities.filter(e=>!e.removed&&(e.asset==='FURNACE'||e.asset==='CARPENTRY')).length; default:return 0; } }
/** Tras colocar las mesas de trabajo se completa el paso 10 del tutorial. */
export function advanceAfterPlacement(s: GameState) { if(s.quest===10&&s.entities.some(e=>e.asset==='FURNACE')&&s.entities.some(e=>e.asset==='CARPENTRY')) s.quest=11; }
export function questAvailable(s: GameState, id: string) { if(id==='rita') return s.quest>=4 && s.quest<=6 && (!s.accepted || questProgress(s)>=(QUESTS[s.quest-1]?.total??1)); if(id!=='beto')return false; if(s.quest===3 && !s.accepted) return s.entities.filter(e=>e.crop==='strawberry'&&ready(e,s)).length===4; return [1,2,3,7,8,9,10,12].includes(s.quest)&&(!s.accepted||questProgress(s)>=(QUESTS[s.quest-1]?.total??1)); }
export interface Dialogue { speaker: string; text: string; action: string; apply: () => void }
export function talk(s: GameState, id: string): Dialogue {
  const response=(speaker:string,text:string,action='Entendido',apply=()=>{})=>({speaker,text,action,apply});
  const grant=(items:[Item,number][], q:number, text:string, speaker:string) => response(speaker,text,'¡Vamos allá!',()=>{s.quest=q;s.accepted=true;for(const [i,n] of items)addItem(s,i,n);note(s,`Nueva misión: ${QUESTS[q-1]?.title}`);});
  if(id==='beto') {
    if(s.quest===1&&!s.accepted)return grant([['strawberry_seed',4]],1,'Toma estas semillas de fresa y siémbralas en tus parcelas, cuando termines vuelve conmigo.','Beto');
    if((s.quest===1&&s.planted>=4)||(s.quest===2&&!s.accepted))return grant([['water',1]],2,'¡Vaya! Tus semillas necesitan agua, toma esta regadera.','Beto');
    if(s.quest===2&&s.watered>=4) { if(s.entities.filter(e=>e.crop==='strawberry'&&ready(e,s)).length<4)return response('Beto','¡Ya están regadas! Las fresas crecen en un minuto. Vuelve cuando las cuatro estén listas.'); return grant([['scissors',1]],3,'¡Qué buena siembra! Toma estas tijeras, corta tu cosecha y luego entra a la casa a hablar con Rita.','Beto'); }
    if(s.quest===7&&count(s,'wheat')>=4)return response('Beto','¡Veo que tienes trigo! Ve a Sunville, busca el molino de viento, crea 2 sacos de harina y vuelve conmigo.','Descubrir Sunville',()=>{s.quest=8;s.accepted=true;note(s,'¡Sunville está desbloqueado!');});
    if(s.quest===8&&count(s,'flour')>=2)return response('Beto','¡Ya puedo preparar un pastel! Ahora aprende minería: toma este kit minero, colócalo en tu land y usa este pico.','Entregar 2 harinas',()=>{consume(s,'flour',2);addItem(s,'mine_kit',1);addItem(s,'pickaxe',1);s.quest=9;s.accepted=true;});
    if(s.quest===9&&count(s,'metal')>=5)return response('Beto','Has completado tu primera fase. Toma 1000 monedas de oro, ve al mercado de Sunville y compra 1 Horno de Fundición y 1 Mesa de Carpintería, luego colócalas en tu Speck.','Recibir 1000 monedas',()=>{s.gold+=1000;s.quest=10;s.accepted=true;});
    if(s.quest===12&&!s.accepted)return response('Beto','¡Bienvenido a Sunville! Me mudé junto a la fuente de energía. Acércate, haz clic en ella con E y recarga tu energía. Te daré 100 monedas cuando lo aprendas.','Entendido',()=>{s.accepted=true;});
    return response('Beto',s.quest===3?'Cosecha las cuatro fresas con tus tijeras y visita a Rita en casa.':s.quest>=11?'¡Qué gusto verte! El mundo es tuyo. Cuida tu granja y ayuda a nuestros vecinos.':QUESTS[s.quest-1]?.text??'¡Bienvenido a Sunville!');
  }
  if(s.quest===3&&s.harvested>=4&&id==='rita')return grant([['axe',1]],4,'Tengo antojo de pastel de fresas, pero necesito leña para encender la cocina. Toma este hacha y trae 2 de madera T1.','Rita');
  if(s.quest===4&&count(s,'wood')>=2&&id==='rita')return response('Rita','¿Ves esta cocina T1? Coloca las 2 maderas encima para encenderla y vuelve conmigo.','Encender la cocina',()=>{s.quest=5;s.accepted=true;});
  if(s.quest===5&&s.fireUntil>s.clock&&id==='rita')return grant([['wheat_seed',4],['flour',1],['egg',2]],6,'Toma: 4 semillas de trigo, 1 bolsa de harina y 2 huevos. Con la harina, los huevos y tus fresas prepara una tarta de fresa en la cocina y tráemela.','Rita');
  if(s.quest===6&&count(s,'cake')>=1&&id==='rita')return response('Rita','¡Huele delicioso! Gracias por la tarta. Ve a tus parcelas y siembra los 4 trigos, luego habla con Beto.','Entregar tarta',()=>{consume(s,'cake');s.quest=7;s.accepted=true;s.planted=0;s.watered=0;s.harvested=0;});
  return response('Rita',s.quest===3?'Primero cosecha las cuatro fresas. Beto tiene unas tijeras para ti.':QUESTS[s.quest-1]?.text??'Mi cocina siempre está abierta para ti.');
}
export function action(s: GameState, e: Entity): string {
  const tool=s.selected;
  if(e.id.startsWith('plot')) {
    if(tool&&MINI_TREE_SEEDS[tool]) return 'Necesitas una maceta';
    const crop=tool?SEED_CROPS[tool]:undefined;
    if(tool&&crop&&!e.crop&&consume(s,tool)) {e.crop=crop;e.watered=false;s.planted++;return 'Semilla plantada. ¡Ahora necesita agua!';}
    if(tool==='water'&&e.crop&&!e.watered) {if(s.water<=0)return 'La regadera está vacía. Visita la fuente de Sunville.';e.watered=true;e.readyAt=s.clock+CROP_GROW_MS;s.water--;s.watered++;return 'Parcela regada. Crecerá en 01:00.';}
    if(tool==='scissors'&&e.crop&&ready(e,s)) {addItem(s,e.crop,1);delete e.crop;delete e.readyAt;e.watered=false;s.harvested++;return '¡Cosecha recogida!';}
    return e.crop?(ready(e,s)?'Equipa las tijeras para cosechar.':e.watered?'Tu cultivo está creciendo.':'Equipa la regadera para regar.'):'Equipa semillas desde la mochila para plantar.';
  }
  if(e.asset==='WOODEN_POT') {
    if(e.miniTree&&miniTreeStage(e,s)===2) {
      const fruit=MINI_TREE_FRUITS[e.miniTree];
      addItem(s,fruit,MINI_TREE_FRUIT_COUNT);
      e.miniTreeHarvestCount=(e.miniTreeHarvestCount??0)+1;
      if(e.miniTreeHarvestCount>=MINI_TREE_MAX_HARVESTS) {
        delete e.miniTree;delete e.miniTreeMatureAt;delete e.miniTreeReadyAt;delete e.miniTreeHarvestCount;delete e.miniTreeHarvestedAt;
        return `¡Has cosechado ${MINI_TREE_FRUIT_COUNT} ${ITEMS[fruit].name.toLowerCase()}! El mini árbol se pudrió y la maceta quedó vacía.`;
      }
      e.miniTreeReadyAt=s.clock+MINI_TREE_PRODUCTION_MS;
      return `¡Has cosechado ${MINI_TREE_FRUIT_COUNT} ${ITEMS[fruit].name.toLowerCase()}! Producirá más en ${formatTime(MINI_TREE_PRODUCTION_MS)}.`;
    }
    const miniTree=tool?MINI_TREE_SEEDS[tool]:undefined;
    if(miniTree) {
      if(e.miniTree)return 'Esta maceta ya tiene un mini árbol.';
      if(!tool||!consume(s,tool))return 'No tienes esa semilla.';
      e.miniTree=miniTree;
      e.miniTreeMatureAt=s.clock+MINI_TREE_GROW_MS;
      e.miniTreeReadyAt=e.miniTreeMatureAt+MINI_TREE_PRODUCTION_MS;
      e.miniTreeHarvestCount=0;
      delete e.miniTreeHarvestedAt;
      return 'Semilla de mini árbol plantada. Crecerá con el tiempo.';
    }
    if(e.miniTree) {
      const matureAt=e.miniTreeMatureAt??e.miniTreeReadyAt??s.clock;
      return s.clock<matureAt
        ? `El mini árbol está creciendo. Madurará en ${formatTime(matureAt-s.clock)}.`
        : `El mini árbol está produciendo frutos. Listo en ${formatTime((e.miniTreeReadyAt??s.clock)-s.clock)}.`;
    }
    return 'La maceta está vacía. Equipa una semilla de mini árbol.';
  }
  if(FRUIT_TREE_BY_ASSET[e.asset]&&(tool==='axe'||tool==='iron_axe')) {
    if (fruitTreeStage(e, s) === 2) return harvestFruitTree(s, e);
    return chopTree(s, e, tool);
  }
  if(e.asset==='TREE'&&(tool==='axe'||tool==='iron_axe')) {
    return chopTree(s, e, tool);
  }
  if(e.asset==='FURNACE'&&tool==='wood') return addFurnaceWood(s,e);
  if(e.id==='stove'&&tool==='wood') {if(!consume(s,'wood'))return 'No tienes madera.';s.stoveWood++;if(s.stoveWood>=2){s.fireUntil=s.clock+300000;s.stoveWood=2;return '¡Cocina encendida durante 05:00!';}return 'Añade una madera más para encender la cocina.';}
  if(e.asset.startsWith('MINE_')) return mineAction(s,e);
  if(e.asset==='CHICKEN_COOP') {if(tool==='chicken'){if((e.chickens??0)>=2)return 'El gallinero tiene capacidad para 2 pollitos.';if(consume(s,'chicken')){e.chickens=(e.chickens??0)+1;e.fedUntil=s.clock+3600000;e.eggAt=s.clock+300000;return '¡Un pollito se ha instalado en el techo!';}}if(tool==='chicken_food'&&consume(s,'chicken_food')){e.fedUntil=s.clock+3600000;e.eggAt=s.clock+300000;return 'Gallinas alimentadas durante 60:00.';}if((e.eggs??0)>0){addItem(s,'egg',e.eggs??0);e.eggs=0;return '¡Huevos recogidos!';}return (e.fedUntil??0)<s.clock?'Necesitan comida de animales.':'Un huevo por pollito cada 05:00.';}
  if(e.asset==='COW') {
    if(tool==='cow_food') {
      if(cowEating(e,s.clock)) return 'La vaca ya está comiendo.';
      if((e.milk??0)>=COW_MILK_MAX) return 'La vaca tiene la ubre llena: ordéñala primero.';
      if(!consume(s,'cow_food')) return 'No tienes comida de vaca.';
      e.fedUntil=s.clock+COW_CYCLE_MS; e.milkDone=false;
      return 'Vaca alimentada: comerá durante 50:00.';
    }
    if((e.milk??0)>0) { const n=e.milk??0; addItem(s,'milk',n); e.milk=0; return `Has ordeñado ${n} ${n>1?'litros':'litro'} de leche.`; }
    return cowEating(e,s.clock)?'La vaca está comiendo.':'La vaca aún no tiene leche. Dale alimento para que coma.';
  }
  if(e.asset==='PIG'&&tool==='pig_food'&&consume(s,'pig_food')) {e.fedUntil=s.clock+3600000;return 'Cerdo alimentado durante 60:00.';}
  return 'Usa la mano para mover este objeto o equipa la herramienta adecuada.';
}
/** Molino de viento: un trabajo a la vez, 1 minuto por receta. Se recoge con el botón del panel. */
export const MILL_MS = 60000;
export const MILL_RECIPES: { id: Item; inputs: [Item, number][] }[] = [
  { id: 'flour', inputs: [['wheat', 2]] },
  { id: 'cow_food', inputs: [['corn', 1], ['wheat', 1]] },
  { id: 'pig_food', inputs: [['corn', 1], ['carrot', 1]] },
  { id: 'chicken_food', inputs: [['corn', 1]] },
];
export function startMill(s: GameState, id: Item): boolean {
  const r = MILL_RECIPES.find(x => x.id === id);
  if (!r || s.millAt > 0 || r.inputs.some(([item, n]) => count(s, item) < n)) return false;
  for (const [item, n] of r.inputs) consume(s, item, n);
  s.millRecipe = r.id; s.millAt = s.clock + MILL_MS;
  return true;
}
export function startRecipe(s: GameState, recipe: 'cake' | 'flour'): boolean {
  if(recipe==='cake') {if(s.fireUntil<=s.clock||s.cookAt>0||count(s,'strawberry')<4||count(s,'flour')<1||count(s,'egg')<2)return false;consume(s,'strawberry',4);consume(s,'flour');consume(s,'egg',2);s.cookAt=s.clock+60000;return true;}
  return startMill(s,'flour');
}
/** Banco de carpintería: 4 maderas T1 se convierten en 1 tabla de madera en 3 minutos. */
export const CARPENTRY_MS = 180000;
/** Recetas de las estaciones. Cada estación hace un trabajo a la vez. */
export type Station = 'carpentry' | 'furnace';
export interface StationRecipe { id: Item; station: Station; inputs: [Item, number][]; ms: number; needsFire?: boolean }
export const STATION_RECIPES: StationRecipe[] = [
  { id: 'plank', station: 'carpentry', inputs: [['wood', 4]], ms: CARPENTRY_MS },
  { id: 'iron_axe', station: 'carpentry', inputs: [['ingot', 2], ['plank', 2]], ms: 240000 },
  { id: 'wooden_pot', station: 'carpentry', inputs: [['plank', 4], ['metal_screw', 4]], ms: 240000 },
  { id: 'ingot', station: 'furnace', inputs: [['metal', 5]], ms: 180000, needsFire: true },
  { id: 'metal_screw', station: 'furnace', inputs: [['metal', 4]], ms: 120000, needsFire: true },
  { id: 'gold_ingot', station: 'furnace', inputs: [['gold_ore', 3], ['coal', 1]], ms: 240000, needsFire: true },
  { id: 'steel', station: 'furnace', inputs: [['ingot', 2], ['coal', 2]], ms: 300000, needsFire: true },
];
export function startStationJob(s: GameState, station: Entity, id: Item): boolean {
  const r = STATION_RECIPES.find(x => x.id === id);
  if (!r) return false;
  const asset = r.station === 'carpentry' ? 'CARPENTRY' : 'FURNACE';
  if (station.asset !== asset) return false;
  const instance = s.entities.find(e => e.id === station.id && e.asset === asset);
  if (!instance) return false;
  if (instance.stationAt !== undefined && instance.stationAt > s.clock) return false;
  if (r.needsFire && (instance.furnaceUntil ?? 0) <= s.clock) return false;
  if (r.inputs.some(([item, n]) => count(s, item) < n)) return false;
  for (const [item, n] of r.inputs) consume(s, item, n);
  instance.stationJob = r.id;
  instance.stationAt = s.clock + r.ms;
  return true;
}
export function startCarpentry(s: GameState, station: Entity): boolean { return startStationJob(s, station, 'plank'); }
/** Horno de fundición: 2 maderas lo encienden 5 minutos (igual que la cocina de piedra). */
export const FURNACE_MS = 300000;
/** Lingote de metal: 5 de metal en 3 minutos, sólo con el horno encendido. */
export const INGOT_MS = 180000;
/** Arrastrar madera al horno (igual que la cocina): 2 maderas lo encienden 5 minutos. */
export function addFurnaceWood(s: GameState, furnace: Entity): string {
  const instance = s.entities.find(e => e.id === furnace.id && e.asset === 'FURNACE');
  if (!instance) return 'No se encontró este horno.';
  if ((instance.furnaceUntil ?? 0) > s.clock) return 'El horno ya está encendido.';
  if (!consume(s, 'wood')) return 'No tienes madera.';
  instance.furnaceWood = (instance.furnaceWood ?? 0) + 1;
  if (instance.furnaceWood >= 2) { instance.furnaceWood = 0; instance.furnaceUntil = s.clock + FURNACE_MS; return '¡Horno encendido durante 5 minutos!'; }
  return 'Madera en el horno: 1/2.';
}
export function startIngot(s: GameState, furnace: Entity): boolean { return startStationJob(s, furnace, 'ingot'); }
export function buy(s: GameState,item: Item,n=1):boolean {const price=(ITEMS[item].price??0)*n;if(s.gold<price||price<=0)return false;s.gold-=price;addItem(s,item,n);return true;}
export const PLACEABLE: Partial<Record<Item, AssetKey>>={mine_kit:'MINE_T1',coal_kit:'MINE_T2',gold_kit:'MINE_T3',void_kit:'MINE_T4',furnace:'FURNACE',carpentry:'CARPENTRY',coop:'CHICKEN_COOP',cow:'COW',pig:'PIG',wooden_pot:'WOODEN_POT',apple_tree:'APPLE_TREE',banana_tree:'BANANA_TREE',coconut_tree:'COCONUT_TREE'};
// ---------- Minas T1–T4: activación, espera y recogida ----------
/** idle: inactiva, carrito fuera y vacío · working: trabajando, carrito dentro · full: lista, carrito lleno fuera. */
export type MineCart = 'idle' | 'working' | 'full';
export const MINE_WAIT_MS = 60000;
/** Fotograma de cada estado en la tira: 0 carrito lleno, 1 carrito vacío, 2 sin carrito. */
export const MINE_FRAME: Record<MineCart, number> = { full: 0, idle: 1, working: 2 };
export const MINES: Partial<Record<AssetKey, { drop: Item; name: string }>> = {
  MINE_T1: { drop: 'metal', name: 'metal T1' }, MINE_T2: { drop: 'coal', name: 'carbón T2' },
  MINE_T3: { drop: 'gold_ore', name: 'oro T3' }, MINE_T4: { drop: 'voidtonium', name: 'Voidtonium T4' },
};
/** Termina la espera: la mina queda lista con el carrito lleno. */
export function updateCart(e: Entity, now: number) {
  if (e.cart === undefined) { e.cart = 'idle'; return; }
  if (e.cart === 'working' && now >= (e.cartAt ?? 0)) { e.cart = 'full'; delete e.cartAt; }
}
/** Clic (o E) sobre la mina. Inactiva: con el pico equipado consume 10 de energía y empieza la espera.
 *  Lista: recoge el mineral sin necesidad de pico. Trabajando: solo informa del tiempo restante. */
export function mineAction(s: GameState, e: Entity): string {
  const mine = MINES[e.asset];
  if (!mine) return 'Esta mina no se puede usar.';
  if (e.cart === 'full') {
    const amount = Math.min(12, 5 + Math.floor(Math.random() * Math.min(8, s.miningLevel + 3)));
    addItem(s, mine.drop, amount); s.miningLevel++;
    e.cart = 'idle'; delete e.cartAt;
    return `Has recogido ${amount} de ${mine.name}.`;
  }
  if (e.cart === 'working') return `La mina está trabajando. Lista en ${formatTime((e.cartAt ?? 0) - s.clock)}.`;
  if (s.selected !== 'pickaxe') return 'Equipa el pico y haz clic en la mina para activarla.';
  if (s.energy < 10) return 'Necesitas al menos 10 de energía.';
  s.energy -= 10;
  e.cart = 'working'; e.cartAt = s.clock + MINE_WAIT_MS;
  return `Mina activada. Estará lista en ${formatTime(MINE_WAIT_MS)}.`;
}

// ---------- Tablero de pedidos (misión 12+) ----------
/** Abre el tablero tras completar el tutorial: dos pedidos de inmediato y un tercero después. */
export function startBoard(s: GameState, now: number) { s.board = []; s.boardTimers = [now, now, now + ORDER_RESTOCK_MS]; }
function spawnOrder(s: GameState) {
  const tpl = ORDER_CATALOG[(s.boardSeq * 5) % ORDER_CATALOG.length]!;
  s.board.push({ id: s.boardSeq, npc: tpl.npc, text: tpl.text, items: tpl.items.map(([i, n]): [Item, number] => [i, n]), gold: tpl.gold, xp: tpl.xp });
  s.boardSeq++;
}
export const orderReady = (s: GameState, o: Order) => o.items.every(([i, n]) => count(s, i) >= n);
/** Descuenta los ítems, suma oro y XP y programa un pedido nuevo tras unos segundos. */
export function deliverOrder(s: GameState, id: number, now: number): boolean {
  const o = s.board.find(x => x.id === id);
  if (!o || !orderReady(s, o)) return false;
  for (const [i, n] of o.items) consume(s, i, n);
  s.board = s.board.filter(x => x.id !== id);
  s.boardTimers.push(now + ORDER_RESTOCK_MS);
  s.gold += o.gold; s.xp += o.xp; s.orders++;
  note(s, `Pedido de ${o.npc} entregado: +${o.gold} monedas y +${o.xp} XP.`);
  return true;
}
/** Inicio de la fase libre: nombre del jugador y apertura del tablero. */
export function completeTutorial(s: GameState, name: string) {
  s.name = name.trim() || s.name; s.quest = 12; s.accepted = false;
  note(s, 'Beto se ha mudado junto a la fuente de Sunville.');
}
/** Usa la fuente: recarga energía y agua. Si es la misión de Beto, la completa con 100 monedas y abre los pedidos. */
export function useFountain(s: GameState, now: number) {
  s.energy = 100; s.water = 20;
  if (s.quest !== 12) { note(s, '¡Energía al 100% y regadera a 20/20!'); return; }
  s.gold += 100; s.quest = 13; s.accepted = false;
  note(s, '¡Aprendiste a recargar energía! Recibes 100 monedas.');
  startBoard(s, now);
}
/** Normaliza un guardado (p. ej. de versiones anteriores) con los campos nuevos. */
export function normalizeState(raw: unknown, now = Date.now()): GameState | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<GameState> & LegacyStationState;
  if (r.version !== 1 || !Array.isArray(r.entities)) return null;
  const s = { ...initialState(now), ...r, selected: null, remotePlayers: [], clock: now } as GameState;
  s.avatar = normalizeAvatar(r.avatar);
  s.xp = typeof s.xp === 'number' ? s.xp : 0;
  s.board = Array.isArray(s.board) ? s.board : [];
  s.boardTimers = Array.isArray(s.boardTimers) ? s.boardTimers : [];
  s.boardSeq = typeof s.boardSeq === 'number' ? s.boardSeq : 0;
  for (const e of s.entities) if ((e.asset as string) === 'FORGE') e.asset = 'FURNACE';
  const legacy = s as GameState & LegacyStationState;
  const legacyCarpentryAt = legacy.carpentryAt, legacyFurnaceAt = legacy.furnaceAt;
  const legacyCarpentry = s.entities.find(e => e.asset === 'CARPENTRY');
  if (legacyCarpentry && legacyCarpentry.stationAt === undefined && legacyCarpentryAt !== undefined && legacyCarpentryAt > 0) {
    legacyCarpentry.stationAt = legacyCarpentryAt;
    if (legacy.carpentryJob) legacyCarpentry.stationJob = legacy.carpentryJob;
  }
  const legacyFurnace = s.entities.find(e => e.asset === 'FURNACE');
  if (legacyFurnace) {
    if (legacyFurnace.stationAt === undefined && legacyFurnaceAt !== undefined && legacyFurnaceAt > 0) {
      legacyFurnace.stationAt = legacyFurnaceAt;
      if (legacy.furnaceJob) legacyFurnace.stationJob = legacy.furnaceJob;
    }
    if (legacyFurnace.furnaceUntil === undefined && legacy.furnaceUntil !== undefined) legacyFurnace.furnaceUntil = legacy.furnaceUntil;
    if (legacyFurnace.furnaceWood === undefined && legacy.furnaceWood !== undefined) legacyFurnace.furnaceWood = legacy.furnaceWood;
  }
  for (const e of s.entities) if (e.asset === 'WOODEN_POT' && e.miniTree) {
    if (e.miniTreeHarvestCount === undefined) e.miniTreeHarvestCount = e.miniTreeHarvestedAt !== undefined ? 1 : 0;
    if (e.miniTreeMatureAt === undefined) {
      if (e.miniTreeHarvestedAt !== undefined) {
        e.miniTreeMatureAt = now;
        e.miniTreeReadyAt = now + MINI_TREE_PRODUCTION_MS;
      } else if (e.miniTreeReadyAt !== undefined && e.miniTreeReadyAt <= now) {
        e.miniTreeMatureAt = now - MINI_TREE_GROW_MS;
      } else if (e.miniTreeReadyAt !== undefined) {
        e.miniTreeMatureAt = e.miniTreeReadyAt;
        e.miniTreeReadyAt += MINI_TREE_PRODUCTION_MS;
      } else {
        e.miniTreeMatureAt = now;
        e.miniTreeReadyAt = now + MINI_TREE_PRODUCTION_MS;
      }
    }
  }
  for (const e of s.entities) {
    const type = FRUIT_TREE_BY_ASSET[e.asset];
    if (type && e.removed) {
      delete e.removed;
      e.fruitTree ??= type;
      e.stumpUntil = now + TREE_REGROW_MS;
    }
  }
  delete legacy.carpentryAt;
  delete legacy.carpentryJob;
  delete legacy.furnaceUntil;
  delete legacy.furnaceAt;
  delete legacy.furnaceJob;
  delete legacy.furnaceWood;
  if (s.quest >= 13 && s.board.length === 0 && s.boardTimers.length === 0) startBoard(s, now);
  // Minas guardadas con la caja antigua: se ajusta a la caja actual de su tira.
  for (const e of s.entities) if (e.asset.startsWith('MINE_')) { e.fw = footprintWidth(e.asset); e.fh = 24; }
  const inv = s.inventory as Record<string, number | undefined>;
  if (inv['forge']) { inv['furnace'] = (inv['furnace'] ?? 0) + inv['forge']; delete inv['forge']; }
  s.hotbar = s.hotbar.map(i => ((i as string) === 'forge' ? 'furnace' : i)) as GameState['hotbar'];
  // Guardados anteriores: el alimento genérico pasa a comida de vaca.
  if (inv['feed']) { inv['cow_food'] = (inv['cow_food'] ?? 0) + inv['feed']; delete inv['feed']; }
  s.hotbar = s.hotbar.map(i => ((i as string) === 'feed' ? 'cow_food' : i)) as GameState['hotbar'];
  // Parcelas caminables (suelo) y NPC con caja sólida; también se corrige en guardados antiguos.
  for (const e of s.entities) { if (e.id.startsWith('plot')) { e.fw = 0; e.fh = 0; e.solid = false; e.w = PLOT_SIZE; e.h = PLOT_SIZE; } if (e.asset.startsWith('NPC_')) { e.fw = 32; e.fh = 24; e.solid = true; } }
  return s;
}

function normalizeAvatar(raw: unknown): Avatar | null {
  if (!raw || typeof raw !== 'object') return null;
  const value = raw as Partial<Avatar> & {
    preset?: unknown; skin?: unknown; hair?: unknown; shirt?: unknown; style?: unknown;
  };
  const gender: AvatarGender = value.gender === 'girl' || value.preset === 'girl' ? 'girl' : 'boy';
  const legacyHair: HairStyle = value.style === 1 ? 'long' : value.style === 2 ? 'messy' : 'short';
  return {
    gender,
    skinColor: typeof value.skinColor === 'string' ? value.skinColor : typeof value.skin === 'string' ? value.skin : 'default',
    outfitStyle: value.outfitStyle === 'dress' || value.outfitStyle === 'overalls'
      ? value.outfitStyle : gender === 'girl' ? 'dress' : 'overalls',
    outfitColor: typeof value.outfitColor === 'string' ? value.outfitColor : typeof value.shirt === 'string' ? value.shirt : DEFAULT_AVATAR.outfitColor,
    hairStyle: value.hairStyle === 'short' || value.hairStyle === 'messy' || value.hairStyle === 'pigtails' || value.hairStyle === 'long' || value.hairStyle === 'buns'
      ? value.hairStyle : gender === 'girl' && value.style === 1 ? 'pigtails' : legacyHair,
    hairColor: typeof value.hairColor === 'string' ? value.hairColor : typeof value.hair === 'string' ? value.hair : DEFAULT_AVATAR.hairColor,
  };
}

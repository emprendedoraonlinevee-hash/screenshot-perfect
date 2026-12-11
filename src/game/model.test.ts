import { describe, expect, it, vi } from 'vitest';
import type { Entity } from './model';
import { PLOT_SIZE } from '../config/assets';
import { FRUIT_TREE_FRUIT_COUNT, FRUIT_TREE_GROW_MS, FRUIT_TREE_PRODUCTION_MS, fruitTreeStage, initFruitTree } from './model';
import { cropStage, CROP_GROW_MS, COW_CYCLE_MS, COW_EAT_MS, cowEating, startMill, stairTrigger, useStairs, roomViewCenter, UPPER_SPAWN, LOWER_SPAWN, overlaps, FURNACE_MS, INGOT_MS, addFurnaceWood, startCarpentry, startIngot, MINE_FRAME, MINE_WAIT_MS, MINES, PLACEABLE, ITEMS, MINI_TREE_GROW_MS, MINI_TREE_PRODUCTION_MS, MINI_TREE_FRUIT_COUNT, MINI_TREE_MAX_HARVESTS, MINI_TREE_FRUITS, action, addItem, advanceAfterPlacement, buy, bounds, canEdit, canPlace, completeTutorial, consume, deliverOrder, entity, footprint, initialState, magneticPotSnap, magneticSnap, mapSize, miniTreeStage, movePlayer, normalizeState, ORDER_CAP, ORDER_RESTOCK_MS, orderReady, questProgress, ready, sceneEntities, useFountain, stacks, startRecipe, talk, toggleSelection, travel, TREE_REGROW_MS, updateTime, count, startStationJob } from './model';
const carpentry=(id:string)=>entity(id,'CARPENTRY','Carpintería',300,400,100,100,80,24,true);
const furnace=(id:string)=>entity(id,'FURNACE','Horno',300,400,100,100,80,24,true);
describe('Sunville rules',()=>{
  it('starts with a permanent hand and exactly five hotbar spaces',()=>{const s=initialState(0);expect(s.hotbar).toEqual(['hand',null,null,null,null]);expect(s.entities.filter(e=>e.id.startsWith('plot'))).toHaveLength(4);});
  it('splits identical items into stacks no larger than 99',()=>{const s=initialState(0);addItem(s,'wheat',205);expect(stacks(s,'wheat')).toEqual([99,99,7]);});
  it('removes consumed items from cursor and hotbar',()=>{const s=initialState(0);addItem(s,'strawberry_seed',1);s.selected='strawberry_seed';consume(s,'strawberry_seed');expect(s.selected).toBeNull();expect(s.hotbar).not.toContain('strawberry_seed');});
  it('snaps plots edge to edge vertically, stacking below and above, within 15 pixels',()=>{const top=entity('plotA','PLOT_EMPTY','Parcela',420,465, PLOT_SIZE, PLOT_SIZE, 0, 0, true);const below=entity('plotB','PLOT_EMPTY','Parcela',421,519, PLOT_SIZE, PLOT_SIZE, 0, 0, true);expect(magneticSnap(below,[top])).toEqual({x:420,y:513});const above=entity('plotC','PLOT_EMPTY','Parcela',421,411, PLOT_SIZE, PLOT_SIZE, 0, 0, true);expect(magneticSnap(above,[top])).toEqual({x:420,y:417});above.y=390;expect(magneticSnap(above,[top])).toEqual({x:421,y:390});});
  it('a plot dropped exactly on top of another is rejected and never overlaps',()=>{const s=initialState(1000);const p=entity('plotA','PLOT_EMPTY','Parcela',300,400, PLOT_SIZE, PLOT_SIZE, 0, 0, true);const dropped=entity('plotB','PLOT_EMPTY','Parcela',330,400, PLOT_SIZE, PLOT_SIZE, 0, 0, true);s.entities=[p,dropped];expect(canPlace(s,{...dropped,...magneticSnap(dropped,[p])})).toBe(false);});
  it('only plots snap to a neighboring edge within 15 pixels',()=>{const p=entity('plotA','PLOT_EMPTY','Parcela',300,400, PLOT_SIZE, PLOT_SIZE, 0, 0, true);const near=entity('plotB','PLOT_EMPTY','Parcela',358,400, PLOT_SIZE, PLOT_SIZE, 0, 0, true);expect(magneticSnap(near,[p])).toEqual({x:348,y:400});near.x=375;expect(magneticSnap(near,[p]).x).toBe(375);expect(magneticSnap({...near,id:'tree'},[p]).x).toBe(375);});
  it('collides with bases, not the canopy, and permits art outside island edges',()=>{const s=initialState(0);const tree=entity('tree','TREE','Roble',55,100,100,140,24,24,true);expect(footprint(tree)).toEqual({x:93,y:216,w:24,h:24});expect(canPlace(s,{...tree,x:65})).toBe(true);s.player={x:225,y:300};movePlayer(s,10,0);expect(s.player.x).toBe(235);});
  it('keeps the house interaction footprint unchanged for its taller sprite',()=>{const house=initialState(0).entities.find(e=>e.id==='house')!;expect(footprint(house)).toEqual({x:415,y:340,w:150,h:46});expect(house.y+house.h).toBe(386);});
  it('grants seeds once, moves to watering only after four plantings, and grows in exactly 60 seconds',()=>{const s=initialState(0);talk(s,'beto').apply();talk(s,'beto').apply();expect(count(s,'strawberry_seed')).toBe(4);const plots=s.entities.filter(e=>e.id.startsWith('plot'));s.selected='strawberry_seed';for(const p of plots)action(s,p);expect(questProgress(s)).toBe(4);talk(s,'beto').apply();expect(s.quest).toBe(2);s.selected='water';for(const p of plots)action(s,p);expect(s.water).toBe(16);updateTime(s,59999);expect(ready(plots[0]!,s)).toBe(false);updateTime(s,60000);expect(ready(plots[0]!,s)).toBe(true);talk(s,'beto').apply();expect(s.quest).toBe(3);expect(count(s,'scissors')).toBe(1);});
  it('turns a chopped tree into a stump that regrows after five minutes',()=>{const s=initialState(0);s.selected='axe';const tree=s.entities.find(e=>e.id==='tree1')!;action(s,tree);action(s,tree);expect(count(s,'wood')).toBe(0);action(s,tree);expect(count(s,'wood')).toBe(1);expect(tree.stumpUntil).toBe(TREE_REGROW_MS);expect(tree.removed).toBeUndefined();expect(tree.movable).toBe(true);expect(action(s,tree)).toMatch(/Tocón/);expect(count(s,'wood')).toBe(1);updateTime(s,TREE_REGROW_MS-1);expect(tree.stumpUntil).toBe(TREE_REGROW_MS);updateTime(s,TREE_REGROW_MS);expect(tree.stumpUntil).toBeUndefined();expect(tree.hits).toBe(0);action(s,tree);expect(tree.hits).toBe(1);});
  it('a second press on the same slot unequips it, but the hand stays equipped',()=>{const s=initialState(0);addItem(s,'axe',1);expect(toggleSelection(s,'axe')).toBe('axe');expect(toggleSelection(s,'axe')).toBeNull();expect(s.selected).toBeNull();expect(toggleSelection(s,'hand')).toBe('hand');expect(toggleSelection(s,'hand')).toBe('hand');expect(toggleSelection(s,null)).toBeNull();});
  it('locks the public plaza: no hand, no editing, spawn and follow-camera map',()=>{const s=initialState(0);travel(s,'SUNVILLE');expect(canEdit(s)).toBe(false);expect(toggleSelection(s,'hand')).toBeNull();expect(s.player).toEqual({x:1200,y:1300});expect(mapSize('SUNVILLE')).toMatchObject({w:2400,h:1800,follow:true});expect(mapSize('SPECK_EXTERIOR').follow).toBe(false);const b=bounds('SUNVILLE');expect(s.player.x).toBeGreaterThan(b.x);expect(s.player.y).toBeLessThan(b.y+b.h);expect(sceneEntities(s).every(e=>!e.movable)).toBe(true);});
  it('advances the tutorial once both workbenches are placed',()=>{const s=initialState(0);s.quest=10;s.entities.push(entity('f','FURNACE','Forja',0,0,88,68,88,24,true));advanceAfterPlacement(s);expect(s.quest).toBe(10);s.entities.push(entity('c','CARPENTRY','Carpintería',0,0,88,68,88,24,true));advanceAfterPlacement(s);expect(s.quest).toBe(11);});
  it('moves Beto to the fountain after naming and pays 100 coins for learning to recharge',()=>{const s=initialState(0);s.quest=11;expect(sceneEntities(s).some(e=>e.id==='beto')).toBe(true);completeTutorial(s,'Issa');s.scene='SPECK_EXTERIOR';expect(sceneEntities(s).some(e=>e.id==='beto')).toBe(false);s.scene='SUNVILLE';expect(sceneEntities(s).some(e=>e.id==='beto')).toBe(true);useFountain(s,0);expect(s.gold).toBe(100);expect(s.quest).toBe(13);expect(s.energy).toBe(100);});
  it('opens a 2-to-3 order board after the tutorial and refills it after each delivery',()=>{const s=initialState(0);completeTutorial(s,' Issa ');expect(s.name).toBe('Issa');expect(s.quest).toBe(12);expect(s.board).toHaveLength(0);useFountain(s,0);expect(s.quest).toBe(13);updateTime(s,0);expect(s.board).toHaveLength(2);updateTime(s,ORDER_RESTOCK_MS);expect(s.board).toHaveLength(3);expect(ORDER_CAP).toBe(3);const order=s.board[0]!;expect(orderReady(s,order)).toBe(false);expect(deliverOrder(s,order.id,ORDER_RESTOCK_MS)).toBe(false);for(const [i,n] of order.items)addItem(s,i,n);expect(orderReady(s,order)).toBe(true);const gold=s.gold,xp=s.xp;expect(deliverOrder(s,order.id,ORDER_RESTOCK_MS)).toBe(true);expect(s.gold).toBe(gold+order.gold);expect(s.xp).toBe(xp+order.xp);expect(s.orders).toBe(1);expect(s.board).toHaveLength(2);updateTime(s,2*ORDER_RESTOCK_MS-1);expect(s.board).toHaveLength(2);updateTime(s,2*ORDER_RESTOCK_MS);expect(s.board).toHaveLength(3);});
  it('migrates legacy saves that already reached the free mode without breaking',()=>{const legacy={...initialState(0),quest:13,board:undefined,boardTimers:undefined,xp:undefined};const s=normalizeState(legacy,5000)!;expect(s.boardTimers.length).toBeGreaterThan(0);expect(s.xp).toBe(0);expect(normalizeState({version:2},0)).toBeNull();});
  it('migrates legacy avatar settings and keeps the new avatar fields when loading',()=>{const old={...initialState(0),avatar:{preset:'girl',skin:'#bd855e',hair:'#55382b',shirt:'#b27983',style:1}};const migrated=normalizeState(old,0)!;expect(migrated.avatar).toEqual({gender:'girl',skinColor:'#bd855e',outfitStyle:'dress',outfitColor:'#b27983',hairStyle:'pigtails',hairColor:'#55382b'});const updated=initialState(0);updated.avatar={gender:'boy',skinColor:'default',outfitStyle:'overalls',outfitColor:'#719b87',hairStyle:'buns',hairColor:'#373c42'};expect(normalizeState(updated,0)?.avatar).toEqual(updated.avatar);});
  it('the stove is movable and never blocks the player or other objects',()=>{const s=initialState(1000);s.scene='HOUSE_INTERIOR';const stove=sceneEntities(s).find(e=>e.id==='stove');expect(stove?.movable).toBe(true);expect(stove?.solid).toBe(false);});
  it('the stove starts on the wooden floor and keeps the position where it was placed',()=>{const s=initialState(1000);s.scene='HOUSE_INTERIOR';const home=sceneEntities(s).find(e=>e.id==='stove');expect(home!.y+home!.h).toBe(590);s.stovePos={x:400,y:420};const moved=sceneEntities(s).find(e=>e.id==='stove');expect(moved!.x).toBe(400);expect(moved!.y).toBe(420);});
  it('objects can go anywhere on the house floor except the back wall and the stairs',()=>{const s=initialState(1000);s.scene='HOUSE_INTERIOR';const stove=(x:number,y:number)=>entity('stove','STONE_STOVE','Cocina',x,y,154,154,0,0,true);expect(canPlace(s,stove(790,436))).toBe(true);expect(canPlace(s,stove(343,436))).toBe(true);expect(canPlace(s,stove(790,300))).toBe(false);expect(canPlace(s,stove(480,380))).toBe(false);expect(canPlace(s,stove(840,436))).toBe(true);expect(canPlace(s,stove(860,436))).toBe(false);expect(canPlace(s,stove(700,400))).toBe(true);});
  it('the player walks on the house floor only, not up the back wall',()=>{const s=initialState(1000);s.scene='HOUSE_INTERIOR';s.player={x:550,y:600};movePlayer(s,0,-100);expect(s.player.y).toBe(600);movePlayer(s,-100,0);expect(s.player.x).toBe(450);});
  it('two woods fire the stove for five minutes',()=>{const s=initialState(1000);addItem(s,'wood',2);s.selected='wood';const stove=entity('stove','STONE_STOVE','Cocina',0,0,100,90,90,30);action(s,stove);expect(s.fireUntil).toBe(0);action(s,stove);expect(s.fireUntil).toBe(301000);});
  it('only cooks with a burning stove and the exact ingredients; takes one minute',()=>{const s=initialState(0);addItem(s,'strawberry',4);addItem(s,'flour',1);addItem(s,'egg',2);expect(startRecipe(s,'cake')).toBe(false);s.fireUntil=300000;expect(startRecipe(s,'cake')).toBe(true);expect(s.cookAt).toBe(60000);expect(count(s,'strawberry')).toBe(0);expect(count(s,'egg')).toBe(0);expect(startRecipe(s,'cake')).toBe(false);});
  it('one flour uses two wheat and takes a minute, no overlapping jobs',()=>{const s=initialState(0);addItem(s,'wheat',4);expect(startRecipe(s,'flour')).toBe(true);expect(count(s,'wheat')).toBe(2);expect(s.millAt).toBe(60000);expect(startRecipe(s,'flour')).toBe(false);});
  it('old mine saves get the current collision box', () => {
    const s = normalizeState({ ...initialState(0), entities: [entity('m', 'MINE_T1', 'Mina', 0, 0, 130, 218, 116, 24, true)] }, 0)!;
    expect(s.entities[0]!.fw).toBe(90);
  });
  it('activating a mine costs energy with the pickaxe; when ready the cart comes out full and is collected without the pickaxe',()=>{const s=initialState(0);addItem(s,'pickaxe',1);const mine=entity('mine','MINE_T1','Mina',0,0,130,218,116,24,true);s.entities.push(mine);updateTime(s,0);expect(mine.cart).toBe('idle');expect(MINE_FRAME[mine.cart!]).toBe(1);s.selected='pickaxe';expect(action(s,mine)).toMatch(/activada/);expect(s.energy).toBe(90);expect(mine.cart).toBe('working');expect(MINE_FRAME[mine.cart!]).toBe(2);updateTime(s,MINE_WAIT_MS-1);expect(mine.cart).toBe('working');updateTime(s,MINE_WAIT_MS);expect(mine.cart).toBe('full');expect(MINE_FRAME[mine.cart!]).toBe(0);s.selected='hand';vi.spyOn(Math,'random').mockReturnValue(.99);expect(action(s,mine)).toMatch(/Has recogido/);vi.restoreAllMocks();expect(count(s,'metal')).toBeGreaterThanOrEqual(5);expect(count(s,'metal')).toBeLessThanOrEqual(12);expect(s.energy).toBe(90);expect(mine.cart).toBe('idle');expect(s.miningLevel).toBe(2);});
  it('an idle mine needs the pickaxe equipped and 10 energy; each tier drops its own ore',()=>{const s=initialState(0);const mine=entity('mine','MINE_T2','Mina',0,0,130,218,116,24,true);s.entities.push(mine);updateTime(s,0);s.selected='hand';expect(action(s,mine)).toMatch(/Equipa el pico/);expect(mine.cart).toBe('idle');s.selected='pickaxe';s.energy=5;expect(action(s,mine)).toMatch(/10 de energía/);s.energy=100;action(s,mine);updateTime(s,MINE_WAIT_MS);s.selected='hand';vi.spyOn(Math,'random').mockReturnValue(0);action(s,mine);vi.restoreAllMocks();expect(count(s,'coal')).toBe(5);expect(MINES.MINE_T3?.drop).toBe('gold_ore');expect(MINES.MINE_T4?.drop).toBe('voidtonium');expect(PLACEABLE.void_kit).toBe('MINE_T4');});
  it('limits coops to two chickens and produces eggs every five minutes only while fed',()=>{const s=initialState(0);const coop=entity('coop','CHICKEN_COOP','Gallinero',0,0,90,90,70,24,true);s.entities.push(coop);addItem(s,'chicken',3);s.selected='chicken';action(s,coop);action(s,coop);action(s,coop);expect(coop.chickens).toBe(2);expect(count(s,'chicken')).toBe(1);updateTime(s,300000);expect(coop.eggs).toBe(2);updateTime(s,3600000);expect(coop.eggs).toBe(24);updateTime(s,3900000);expect(coop.eggs).toBe(24);});
  it('carpentry turns 4 wood into one plank after 3 minutes and refuses without enough wood',()=>{const s=initialState(0);const bench=carpentry('bench');s.entities.push(bench);updateTime(s,0);expect(startCarpentry(s,bench)).toBe(false);addItem(s,'wood',4);expect(startCarpentry(s,bench)).toBe(true);expect(count(s,'wood')).toBe(0);expect(startCarpentry(s,bench)).toBe(false);updateTime(s,179999);expect(count(s,'plank')).toBe(0);updateTime(s,180000);expect(count(s,'plank')).toBe(1);expect(bench.stationAt).toBeUndefined();});
  it('furnace burns 2 wood for 5 minutes and makes an ingot from 5 metal in 3 minutes only while lit',()=>{const s=initialState(0);const oven=furnace('oven');s.entities.push(oven);updateTime(s,0);expect(startIngot(s,oven)).toBe(false);addItem(s,'wood',2);addFurnaceWood(s,oven);addFurnaceWood(s,oven);expect(count(s,'wood')).toBe(0);expect(oven.furnaceUntil).toBe(FURNACE_MS);addItem(s,'metal',5);expect(startIngot(s,oven)).toBe(true);expect(count(s,'metal')).toBe(0);updateTime(s,INGOT_MS-1);expect(count(s,'ingot')).toBe(0);updateTime(s,INGOT_MS);expect(count(s,'ingot')).toBe(1);});
  it('does not allow purchases without gold',()=>{const s=initialState(0);expect(buy(s,'furnace')).toBe(false);s.gold=1000;expect(buy(s,'furnace')).toBe(true);expect(s.gold).toBe(700);expect(count(s,'furnace')).toBe(1);});
  it('runs the Beto and Rita tutorial sequentially through the gold reward',()=>{const s=initialState(0);talk(s,'beto').apply();s.planted=4;talk(s,'beto').apply();for(const p of s.entities.filter(e=>e.id.startsWith('plot'))) {p.crop='strawberry';p.watered=true;p.readyAt=0;}s.watered=4;talk(s,'beto').apply();s.harvested=4;talk(s,'rita').apply();expect(s.quest).toBe(4);addItem(s,'wood',2);talk(s,'rita').apply();expect(s.quest).toBe(5);s.fireUntil=300000;talk(s,'rita').apply();expect(s.quest).toBe(6);expect(count(s,'wheat_seed')).toBe(4);addItem(s,'cake',1);talk(s,'rita').apply();expect(s.quest).toBe(7);addItem(s,'wheat',4);talk(s,'beto').apply();expect(s.quest).toBe(8);addItem(s,'flour',2);talk(s,'beto').apply();expect(s.quest).toBe(9);addItem(s,'metal',5);talk(s,'beto').apply();expect(s.quest).toBe(10);expect(s.gold).toBe(1000);talk(s,'beto').apply();expect(s.gold).toBe(1000);});
});

describe('recetas de estaciones con lingotes y tablas', () => {
  it('el hacha de hierro necesita 2 lingotes y 2 tablas y sale en 4 minutos', () => {
    const s = initialState(0);
    const bench=carpentry('bench');s.entities.push(bench);
    addItem(s, 'ingot', 2); addItem(s, 'plank', 2);
    expect(startStationJob(s, bench, 'iron_axe')).toBe(true);
    expect(count(s, 'ingot')).toBe(0); expect(count(s, 'plank')).toBe(0);
    updateTime(s, 240000 - 1); expect(count(s, 'iron_axe')).toBe(0);
    updateTime(s, 240000); expect(count(s, 'iron_axe')).toBe(1);
  });
  it('el oro y el acero exigen el horno encendido y no se pueden fundir a la vez', () => {
    const s = initialState(0);
    const oven=furnace('oven');s.entities.push(oven);
    addItem(s, 'gold_ore', 6); addItem(s, 'coal', 3); addItem(s, 'ingot', 4); addItem(s, 'coal', 2);
    expect(startStationJob(s, oven, 'gold_ingot')).toBe(false);
    addItem(s,'wood',2);addFurnaceWood(s,oven);addFurnaceWood(s,oven);
    expect(startStationJob(s, oven, 'gold_ingot')).toBe(true);
    expect(startStationJob(s, oven, 'steel')).toBe(false);
    updateTime(s, s.clock + 240000); expect(count(s, 'gold_ingot')).toBe(1);
  });
  it('la estación del horno guarda el trabajo que está haciendo', () => {
    const s = initialState(0);
    const oven=furnace('oven');s.entities.push(oven);
    addItem(s,'wood',2);addFurnaceWood(s,oven);addFurnaceWood(s,oven);
    addItem(s, 'ingot', 2); addItem(s, 'coal', 2);
    expect(startStationJob(s, oven, 'steel')).toBe(true);
    expect(oven.stationJob).toBe('steel');
    updateTime(s, s.clock + 300000); expect(count(s, 'steel')).toBe(1);
  });
  it('funde 4 metales en un tornillo en 2 minutos con el horno encendido', () => {
    const s = initialState(0);
    const oven=furnace('oven');s.entities.push(oven);
    addItem(s, 'metal', 4);
    expect(startStationJob(s, oven, 'metal_screw')).toBe(false);
    addItem(s,'wood',2);addFurnaceWood(s,oven);addFurnaceWood(s,oven);
    expect(startStationJob(s, oven, 'metal_screw')).toBe(true);
    expect(count(s, 'metal')).toBe(0);
    updateTime(s, 120000 - 1); expect(count(s, 'metal_screw')).toBe(0);
    updateTime(s, 120000); expect(count(s, 'metal_screw')).toBe(1);
  });
  it('fabrica una maceta con 4 tablas y 4 tornillos en 4 minutos', () => {
    const s = initialState(0);
    const bench=carpentry('bench');s.entities.push(bench);
    addItem(s, 'plank', 4); addItem(s, 'metal_screw', 4);
    expect(startStationJob(s, bench, 'wooden_pot')).toBe(true);
    expect(count(s, 'plank')).toBe(0); expect(count(s, 'metal_screw')).toBe(0);
    updateTime(s, 240000 - 1); expect(count(s, 'wooden_pot')).toBe(0);
    updateTime(s, 240000); expect(count(s, 'wooden_pot')).toBe(1);
  });
  it('runs independent carpentry jobs and completes each at its own time', () => {
    const s = initialState(0);
    const first = carpentry('bench-1'), second = carpentry('bench-2');
    s.entities.push(first, second); addItem(s, 'wood', 8);
    expect(startStationJob(s, first, 'plank')).toBe(true);
    updateTime(s, 60000);
    expect(startStationJob(s, second, 'plank')).toBe(true);
    expect(first.stationAt).toBe(180000);
    expect(second.stationAt).toBe(240000);
    updateTime(s, 180000);
    expect(count(s, 'plank')).toBe(1);
    expect(first.stationAt).toBeUndefined();
    expect(second.stationAt).toBe(240000);
    updateTime(s, 240000);
    expect(count(s, 'plank')).toBe(2);
  });
  it('keeps furnace fuel and crafting jobs independent per furnace', () => {
    const s = initialState(0);
    const first = furnace('furnace-1'), second = furnace('furnace-2');
    s.entities.push(first, second); addItem(s, 'wood', 4); addItem(s, 'metal', 10);
    addFurnaceWood(s, first); addFurnaceWood(s, first);
    expect(first.furnaceUntil).toBe(FURNACE_MS);
    expect(second.furnaceUntil).toBeUndefined();
    expect(startStationJob(s, first, 'ingot')).toBe(true);
    expect(startStationJob(s, second, 'ingot')).toBe(false);
    addFurnaceWood(s, second); addFurnaceWood(s, second);
    expect(startStationJob(s, second, 'ingot')).toBe(true);
    expect(first.stationAt).toBe(INGOT_MS);
    expect(second.stationAt).toBe(INGOT_MS);
    updateTime(s, INGOT_MS);
    expect(count(s, 'ingot')).toBe(2);
  });
  it('migrates legacy global station timers onto their matching placed stations', () => {
    const s = initialState(0);
    const bench = carpentry('bench'), oven = furnace('oven');
    s.entities.push(bench, oven);
    const saved = {
      ...s,
      carpentryAt: 180000, carpentryJob: 'plank' as const,
      furnaceAt: 120000, furnaceJob: 'metal_screw' as const, furnaceUntil: 300000, furnaceWood: 1,
    };

    const migrated = normalizeState(saved, 0)!;

    expect(migrated.entities.find(e => e.id === 'bench')).toMatchObject({ stationAt: 180000, stationJob: 'plank' });
    expect(migrated.entities.find(e => e.id === 'oven')).toMatchObject({ stationAt: 120000, stationJob: 'metal_screw', furnaceUntil: 300000, furnaceWood: 1 });
    expect(migrated).not.toHaveProperty('carpentryAt');
    expect(migrated).not.toHaveProperty('furnaceAt');
  });
});

describe('semillas de mini árboles', () => {
  it.each([
    ['sunflower_seed', 'sunflower', 15],
    ['olive_seed', 'olive', 18],
    ['cacao_seed', 'cacao', 20],
    ['coffee_seed', 'coffee', 18],
  ] as const)('compra %s, la añade al inventario y permite plantarla', (seed, tree, price) => {
    const s = initialState(0);
    s.gold = 100;
    expect(ITEMS[seed].price).toBe(price);
    expect(buy(s, seed)).toBe(true);
    expect(s.gold).toBe(100 - price);
    expect(count(s, seed)).toBe(1);
    s.selected = seed;
    const pot = entity('pot-purchase', 'WOODEN_POT', 'Maceta de Madera', 300, 400, 64, 58.31, 50, 24, true);
    expect(action(s, pot)).toMatch(/Semilla de mini árbol plantada/);
    expect(pot.miniTree).toBe(tree);
  });
  it.each([
    ['sunflower_seed', 'sunflower'],
    ['olive_seed', 'olive'],
    ['cacao_seed', 'cacao'],
    ['coffee_seed', 'coffee'],
  ] as const)('%s crece en una maceta y devuelve su fruto correcto', (seed, tree) => {
      const s = initialState(0);
      const plot = entity('plot-mini-tree', 'PLOT_EMPTY', 'Parcela', 300, 400, PLOT_SIZE, PLOT_SIZE, 0, 0, true);
      addItem(s, seed, 1); s.selected = seed;
      expect(action(s, plot)).toBe('Necesitas una maceta');
      expect(count(s, seed)).toBe(1);
      expect(plot.crop).toBeUndefined();
      const pot = entity('pot-mini-tree', 'WOODEN_POT', 'Maceta de Madera', 300, 400, 64, 58.31, 50, 24, true);
      expect(action(s, pot)).toMatch(/Semilla de mini árbol plantada/);
      expect(pot.miniTree).toBe(tree);
      expect(pot.miniTreeMatureAt).toBe(MINI_TREE_GROW_MS);
      expect(pot.miniTreeReadyAt).toBe(MINI_TREE_GROW_MS + MINI_TREE_PRODUCTION_MS);
      expect(pot.miniTreeHarvestCount).toBe(0);
      expect(count(s, seed)).toBe(0);
      expect(miniTreeStage(pot, s)).toBe(0);
      addItem(s, seed, 1);
      s.selected = seed;
      expect(action(s, pot)).toBe('Esta maceta ya tiene un mini árbol.');
      expect(count(s, seed)).toBe(1);
      updateTime(s, MINI_TREE_GROW_MS / 2);
      expect(miniTreeStage(pot, s)).toBe(1);
      updateTime(s, MINI_TREE_GROW_MS);
      expect(miniTreeStage(pot, s)).toBe(1);
      updateTime(s, MINI_TREE_GROW_MS + MINI_TREE_PRODUCTION_MS - 1);
      expect(miniTreeStage(pot, s)).toBe(1);
      updateTime(s, MINI_TREE_GROW_MS + MINI_TREE_PRODUCTION_MS);
      expect(miniTreeStage(pot, s)).toBe(2);
      expect(action(s, pot)).toMatch(/¡Has cosechado/);
      expect(count(s, MINI_TREE_FRUITS[tree])).toBe(MINI_TREE_FRUIT_COUNT);
      expect(pot.miniTreeHarvestCount).toBe(1);
      expect(pot.miniTreeReadyAt).toBe(s.clock + MINI_TREE_PRODUCTION_MS);
      expect(miniTreeStage(pot, s)).toBe(1);
    });
  it('pudre el árbol tras cinco cosechas y permite volver a sembrar en la misma maceta', () => {
    const s = initialState(0);
    const pot = entity('pot-wear', 'WOODEN_POT', 'Maceta', 300, 400, 64, 58.31, 50, 24, true);
    addItem(s, 'coffee_seed', 1); s.selected = 'coffee_seed';
    action(s, pot);
    for (let harvest = 1; harvest <= MINI_TREE_MAX_HARVESTS; harvest++) {
      updateTime(s, pot.miniTreeReadyAt!);
      expect(miniTreeStage(pot, s)).toBe(2);
      action(s, pot);
      expect(count(s, 'coffee')).toBe(harvest * MINI_TREE_FRUIT_COUNT);
      if (harvest < MINI_TREE_MAX_HARVESTS) {
        expect(pot.miniTree).toBe('coffee');
        expect(pot.miniTreeHarvestCount).toBe(harvest);
      }
    }
    expect(pot.miniTree).toBeUndefined();
    expect(pot.miniTreeMatureAt).toBeUndefined();
    expect(pot.miniTreeReadyAt).toBeUndefined();
    addItem(s, 'olive_seed', 1); s.selected = 'olive_seed';
    expect(action(s, pot)).toMatch(/Semilla de mini árbol plantada/);
    expect(pot.miniTree).toBe('olive');
    expect(pot.miniTreeHarvestCount).toBe(0);
  });
  it('mantiene la producción y el contador independientes por maceta', () => {
    const s = initialState(0);
    const first = entity('pot-first', 'WOODEN_POT', 'Maceta', 300, 400, 64, 58.31, 50, 24, true);
    const second = entity('pot-second', 'WOODEN_POT', 'Maceta', 400, 400, 64, 58.31, 50, 24, true);
    addItem(s, 'sunflower_seed', 1); s.selected = 'sunflower_seed'; action(s, first);
    updateTime(s, 1000);
    addItem(s, 'cacao_seed', 1); s.selected = 'cacao_seed'; action(s, second);
    expect(first.miniTreeReadyAt).toBe(MINI_TREE_GROW_MS + MINI_TREE_PRODUCTION_MS);
    expect(second.miniTreeReadyAt).toBe(MINI_TREE_GROW_MS + MINI_TREE_PRODUCTION_MS + 1000);
    updateTime(s, first.miniTreeReadyAt!);
    action(s, first);
    expect(first.miniTreeHarvestCount).toBe(1);
    expect(second.miniTreeHarvestCount).toBe(0);
    expect(second.miniTreeReadyAt).toBeGreaterThan(s.clock);
    expect(count(s, 'sunflower')).toBe(MINI_TREE_FRUIT_COUNT);
    expect(count(s, 'cacao')).toBe(0);
  });
  it('registra la maceta como objeto colocable', () => {
    expect(PLACEABLE.wooden_pot).toBe('WOODEN_POT');
  });
  it('alinea macetas entre sí sin alterar el imán de parcelas', () => {
    const pot = entity('potA', 'WOODEN_POT', 'Maceta', 300, 400, 64, 58.31, 50, 24, true);
    const nearPot = entity('potB', 'WOODEN_POT', 'Maceta', 365, 402, 64, 58.31, 50, 24, true);
    expect(magneticPotSnap(nearPot, [pot])).toEqual({ x: 364, y: 400 });
    expect(magneticPotSnap(nearPot, [entity('plot', 'PLOT_EMPTY', 'Parcela', 300, 400, PLOT_SIZE, PLOT_SIZE, 0, 0, true)])).toEqual({ x: 365, y: 402 });
    expect(magneticSnap(nearPot, [pot])).toEqual({ x: 365, y: 402 });
  });
});

describe('imán de parcelas en los 4 lados', () => {
  const base = () => entity('plotA', 'PLOT_EMPTY', 'Parcela', 300, 400, PLOT_SIZE, PLOT_SIZE, 0, 0, true);
  const plot = (id: string, x: number, y: number) => entity(id, 'PLOT_EMPTY', 'Parcela', x, y, PLOT_SIZE, PLOT_SIZE, 0, 0, true);
  it('encaja a la izquierda, derecha, arriba y abajo, borde con borde', () => {
    const p = base();
    expect(magneticSnap(plot('plotG', 249, 402), [p]).x).toBe(252);
    expect(magneticSnap(plot('plotG', 353, 402), [p]).x).toBe(348);
    expect(magneticSnap(plot('plotG', 302, 346), [p]).y).toBe(352);
    expect(magneticSnap(plot('plotG', 302, 453), [p]).y).toBe(448);
  });
  it('no encaja a 15 px o más', () => {
    const p = base();
    expect(magneticSnap(plot('plotG', 228, 402), [p]).x).toBe(228);
  });
  it('nunca se superpone con otra parcela', () => {
    const a = base(), b = plot('b', 300, 452);
    const snapped = magneticSnap(plot('plotG', 302, 349), [a, b]);
    const overlapsA = snapped.x < a.x+a.w && snapped.x+48 > a.x && snapped.y < a.y+a.h && snapped.y+48 > a.y;
    expect(overlapsA).toBe(false);
  });
});

describe('vaca: leche, ordeño y ciclo con alimento', () => {
  const cow = (s: ReturnType<typeof initialState>) => { const c = entity('cow1', 'COW', 'Vaca', 500, 500, 102, 165, 88, 24, true); s.entities.push(c); return c; };
  it('no come sola: sólo empieza un ciclo al darle alimento', () => {
    const s = initialState(0); const c = cow(s); addItem(s, 'cow_food', 1); s.selected = 'cow_food';
    updateTime(s, s.clock + 3600000 + 1000);
    expect(c.fedUntil).toBeUndefined(); expect(c.milk ?? 0).toBe(0);
    expect(action(s, c)).toBe('Vaca alimentada: comerá durante 50:00.');
    expect(cowEating(c, s.clock)).toBe(true);
  });
  it('produce 1 leche al minuto 50 y deja de comer al terminar el ciclo', () => {
    const s = initialState(0); const c = cow(s); addItem(s, 'cow_food', 1); s.selected = 'cow_food'; action(s, c);
    const start = s.clock;
    updateTime(s, start + COW_EAT_MS - 1); expect(c.milk ?? 0).toBe(0);
    updateTime(s, start + COW_EAT_MS); expect(c.milk).toBe(1);
    updateTime(s, start + COW_CYCLE_MS); expect(c.fedUntil).toBeUndefined(); expect(c.milk).toBe(1);
  });
  it('no se puede alimentar con la ubre llena', () => {
    const s = initialState(0); const c = cow(s); c.milk = 5; addItem(s, 'cow_food', 1); s.selected = 'cow_food';
    expect(action(s, c)).toBe('La vaca tiene la ubre llena: ordéñala primero.');
    expect(c.fedUntil).toBeUndefined();
  });
  it('el ordeño retira toda la leche al inventario', () => {
    const s = initialState(0); const c = cow(s); c.milk = 3;
    s.selected = 'hand';
    expect(action(s, c)).toContain('Has ordeñado 3');
    expect(count(s, 'milk')).toBe(3); expect(c.milk).toBe(0);
  });
});

describe('molino, maíz y comida de animales', () => {
  it('cada receta del molino tarda 1 minuto y entrega su comida', () => {
    const s = initialState(0);
    addItem(s, 'corn', 1); addItem(s, 'wheat', 1);
    expect(startMill(s, 'cow_food')).toBe(true);
    expect(s.millAt).toBe(60000); expect(s.millRecipe).toBe('cow_food');
    expect(count(s, 'corn')).toBe(0); expect(count(s, 'wheat')).toBe(0);
    expect(startMill(s, 'chicken_food')).toBe(false);
  });
  it('comida de cerdo necesita maíz y zanahoria; comida de pollo sólo maíz', () => {
    const s = initialState(0);
    addItem(s, 'corn', 2); addItem(s, 'carrot', 1);
    expect(startMill(s, 'pig_food')).toBe(true);
    s.millAt = 0;
    expect(startMill(s, 'chicken_food')).toBe(true);
  });
  it('el maíz se planta en una parcela y se cosecha al inventario', () => {
    const s = initialState(0);
    const plot = entity('plotZ', 'PLOT_EMPTY', 'Parcela', 420, 465, PLOT_SIZE, PLOT_SIZE, 0, 0, true);
    addItem(s, 'corn_seed', 1); s.selected = 'corn_seed';
    action(s, plot);
    expect(plot.crop).toBe('corn');
    plot.watered = true; plot.readyAt = 0; s.selected = 'scissors';
    action(s, plot);
    expect(count(s, 'corn')).toBe(1); expect(plot.crop).toBeUndefined();
  });
  it('la comida de cerdo alimenta al cerdo y la de vaca no sirve para él', () => {
    const s = initialState(0);
    const pig = entity('pig1', 'PIG', 'Cerdo', 500, 500, 80, 130, 56, 24, true);
    addItem(s, 'cow_food', 1); s.selected = 'cow_food';
    expect(action(s, pig)).not.toContain('alimentado');
    addItem(s, 'pig_food', 1); s.selected = 'pig_food';
    expect(action(s, pig)).toContain('Cerdo alimentado');
    expect(pig.fedUntil).toBeDefined();
  });
});

describe('casa: planta baja y segundo piso', () => {
  it('subir por la escalera al segundo piso, apareciendo junto al hueco', () => {
    const s = initialState(0); s.scene = 'HOUSE_INTERIOR'; s.player = { x: 550, y: 540 };
    expect(stairTrigger(s)).toBe(true);
    expect(s.scene).toBe('HOUSE_UPPER_INTERIOR');
    expect(s.player).toEqual(UPPER_SPAWN);
  });
  it('bajar por el hueco a la planta baja, apareciendo en el centro', () => {
    const s = initialState(0); s.scene = 'HOUSE_UPPER_INTERIOR'; s.player = { x: 805, y: 600 };
    expect(stairTrigger(s)).toBe(true);
    expect(s.scene).toBe('HOUSE_INTERIOR');
    expect(s.player).toEqual(LOWER_SPAWN);
  });
  it('las posiciones de aparición no disparan la escalera al instante', () => {
    const s = initialState(0); s.scene = 'HOUSE_INTERIOR'; s.player = { ...LOWER_SPAWN };
    expect(stairTrigger(s)).toBe(false);
    s.scene = 'HOUSE_UPPER_INTERIOR'; s.player = { ...UPPER_SPAWN };
    expect(stairTrigger(s)).toBe(false);
  });
  it('la escalera sólo funciona en su planta', () => {
    const s = initialState(0); s.scene = 'HOUSE_INTERIOR';
    const down = { id: 'stairs_down', asset: 'STAIRS' } as Parameters<typeof useStairs>[1];
    expect(useStairs(s, down)).toBe(false);
  });
  it('Rita queda a la derecha de la escalera y no se superpone con ella', () => {
    const s = initialState(0); s.scene = 'HOUSE_INTERIOR';
    const ents = sceneEntities(s);
    const rita = ents.find(e => e.id === 'rita'); const stairs = ents.find(e => e.id === 'stairs_up'); const door = ents.find(e => e.id === 'exit');
    if (!rita || !stairs || !door) throw new Error('missing entities');
    expect(rita.x).toBeGreaterThan(stairs.x + stairs.w);
    expect(overlaps(rita, stairs)).toBe(false);
    expect(overlaps(door, stairs)).toBe(false);
    const b = bounds('HOUSE_INTERIOR');
    expect(rita.x + rita.w).toBeLessThanOrEqual(b.x + b.w);
  });
  it('el segundo piso usa el mismo área jugable de 740×380', () => {
    expect(bounds('HOUSE_UPPER_INTERIOR')).toEqual({ x: 180, y: 280, w: 740, h: 380 });
  });
});

describe('cámara de la casa', () => {
  it('centra la imagen de la planta baja y del segundo piso; otras escenas usan el centro normal', () => {
    expect(roomViewCenter('HOUSE_INTERIOR')).toEqual({ x: 550, y: 472.4 });
    expect(roomViewCenter('HOUSE_UPPER_INTERIOR')).toEqual({ x: 550, y: 472.4 });
    expect(roomViewCenter('SUNVILLE')).toBeNull();
  });
});

// Blindaje del sistema de parcelas (ver README, "Sistema de parcelas"). No relajar estas reglas sin revisar el README.
describe('sistema de parcelas blindado', () => {
  it('todas las parcelas iniciales son movibles, no sólidas y de 48×48', () => {
    const s = initialState(0);
    const plots = s.entities.filter(e => e.id.startsWith('plot'));
    expect(plots.length).toBe(4);
    for (const p of plots) { expect(p.movable).toBe(true); expect(p.solid).toBe(false); expect(p.fw).toBe(0); expect(p.w).toBe(PLOT_SIZE); expect(p.h).toBe(PLOT_SIZE); }
  });
  it('cualquier posición a menos de 15 px de un lado queda alineada en los dos ejes', () => {
    const p = entity('plotA', 'PLOT_EMPTY', 'Parcela', 400, 400, PLOT_SIZE, PLOT_SIZE, 0, 0, true);
    for (let d = -14; d <= 14; d++) {
      const right = magneticSnap(entity('plotB', 'PLOT_EMPTY', 'Parcela', 448 + d, 400 + d, PLOT_SIZE, PLOT_SIZE, 0, 0, true), [p]);
      expect(right).toEqual({ x: 448, y: 400 });
      const left = magneticSnap(entity('plotB', 'PLOT_EMPTY', 'Parcela', 352 + d, 400 + d, PLOT_SIZE, PLOT_SIZE, 0, 0, true), [p]);
      expect(left).toEqual({ x: 352, y: 400 });
      const below = magneticSnap(entity('plotB', 'PLOT_EMPTY', 'Parcela', 400 + d, 448 + d, PLOT_SIZE, PLOT_SIZE, 0, 0, true), [p]);
      expect(below).toEqual({ x: 400, y: 448 });
      const above = magneticSnap(entity('plotB', 'PLOT_EMPTY', 'Parcela', 400 + d, 352 + d, PLOT_SIZE, PLOT_SIZE, 0, 0, true), [p]);
      expect(above).toEqual({ x: 400, y: 352 });
    }
  });
  it('una parcela que toca por un lado se alinea en el otro eje aunque esté desplazada más de 15 px', () => {
    const p = entity('plotA', 'PLOT_EMPTY', 'Parcela', 400, 400, PLOT_SIZE, PLOT_SIZE, 0, 0, true);
    expect(magneticSnap(entity('plotB', 'PLOT_EMPTY', 'Parcela', 420, 457, PLOT_SIZE, PLOT_SIZE, 0, 0, true), [p])).toEqual({ x: 400, y: 448 });
  });
  it('la colocación exactamente encima de otra parcela se rechaza', () => {
    const s = initialState(1000);
    const p = entity('plotA', 'PLOT_EMPTY', 'Parcela', 300, 400, PLOT_SIZE, PLOT_SIZE, 0, 0, true);
    s.entities = [p, entity('plotB', 'PLOT_EMPTY', 'Parcela', 300, 400, PLOT_SIZE, PLOT_SIZE, 0, 0, true)];
    expect(canPlace(s, s.entities[1]!)).toBe(false);
  });
});

describe('fases de los cultivos', () => {
  it('brote sin riego, brote hasta la mitad, crecido después y cosecha al terminar', () => {
    const s = initialState(0);
    const e = entity('plot0', 'PLOT_EMPTY', 'Parcela', 420, 465, PLOT_SIZE, PLOT_SIZE, 0, 0, true);
    e.crop = 'strawberry';
    expect(cropStage(e, s)).toBe(0);
    e.watered = true; e.readyAt = s.clock + CROP_GROW_MS;
    expect(cropStage(e, s)).toBe(0);
    e.readyAt = s.clock + CROP_GROW_MS / 2 - 1;
    expect(cropStage(e, s)).toBe(1);
    e.readyAt = s.clock;
    expect(cropStage(e, s)).toBe(2);
  });
});

describe('Tienda de Marta: semillas y cosechas separadas',()=>{
  const plot=():Entity=>({id:'plot0',asset:'PLOT_EMPTY',label:'Parcela',x:0,y:0,w:56,h:56,fw:0,fh:0,solid:false,movable:true});
  it('sells carrot seeds, not the carrot harvest',()=>{
    const s=initialState(0); s.gold=100;
    expect(buy(s,'carrot_seed',1)).toBe(true);
    expect(count(s,'carrot_seed')).toBe(1);
    expect(count(s,'carrot')).toBe(0);
  });
  it('buying the carrot harvest cannot be planted',()=>{
    const s=initialState(0); s.gold=100;
    buy(s,'carrot',1); s.selected='carrot';
    const e=plot();
    action(s,e);
    expect(e.crop).toBeUndefined();
    expect(count(s,'carrot')).toBe(1);
  });
  it('plants carrot seeds as a carrot crop and harvests a carrot',()=>{
    const s=initialState(0); s.gold=100;
    buy(s,'carrot_seed',1); s.selected='carrot_seed';
    const e=plot();
    action(s,e);
    expect(e.crop).toBe('carrot');
    expect(count(s,'carrot_seed')).toBe(0);
    expect(count(s,'carrot')).toBe(0);
    e.watered=true; e.readyAt=s.clock; s.selected='scissors';
    action(s,e);
    expect(count(s,'carrot')).toBe(1);
    expect(count(s,'carrot_seed')).toBe(0);
    expect(e.crop).toBeUndefined();
  });
  it('corn seeds plant corn and harvest corn, not seeds',()=>{
    const s=initialState(0); s.gold=100;
    buy(s,'corn_seed',1); s.selected='corn_seed';
    const e=plot();
    action(s,e);
    expect(e.crop).toBe('corn');
    e.watered=true; e.readyAt=s.clock; s.selected='scissors';
    action(s,e);
    expect(count(s,'corn')).toBe(1);
    expect(count(s,'corn_seed')).toBe(0);
  });
  it.each([
    ['lettuce_seed', 'lettuce'],
    ['tomato_seed', 'tomato'],
    ['blueberry_seed', 'blueberry'],
    ['pumpkin_seed', 'pumpkin'],
    ['potato_seed', 'potato'],
    ['grape_seed', 'grape'],
    ['sugar_cane_seed', 'sugar_cane'],
    ['pepper_seed', 'pepper'],
  ] as const)('buys and plants %s as %s, then harvests the crop', (seed, crop) => {
    const s=initialState(0); s.gold=100;
    expect(buy(s,seed,1)).toBe(true);
    expect(count(s,seed)).toBe(1);
    expect(count(s,crop)).toBe(0);
    s.selected=seed;
    const e=plot();
    action(s,e);
    expect(e.crop).toBe(crop);
    expect(count(s,seed)).toBe(0);
    e.watered=true; e.readyAt=s.clock; s.selected='scissors';
    action(s,e);
    expect(count(s,crop)).toBe(1);
    expect(count(s,seed)).toBe(0);
  });
});

describe('árboles frutales: colocación, cosecha y tala', () => {
  const tree = (asset: 'APPLE_TREE' | 'BANANA_TREE' | 'COCONUT_TREE'): Entity => ({ id: `${asset}-1`, asset, label: 'Árbol', x: 0, y: 0, w: 100, h: 140, fw: 90, fh: 24, solid: true, movable: false });
  it('el banano madura en 5 minutos y el manzano ya tiene frutos al colocarse', () => {
    const s = initialState(0);
    const banana = tree('BANANA_TREE'); initFruitTree(banana, s);
    expect(fruitTreeStage(banana, s)).toBe(0);
    s.clock = banana.fruitTreeMatureAt! - 1; expect(fruitTreeStage(banana, s)).toBe(0);
    s.clock = banana.fruitTreeMatureAt!; expect(fruitTreeStage(banana, s)).toBe(2);
    const apple = tree('APPLE_TREE'); initFruitTree(apple, s);
    expect(fruitTreeStage(apple, s)).toBe(2);
    expect(FRUIT_TREE_GROW_MS).toBe(300000);
  });
  it('el hacha cosecha 2 frutos, el árbol vuelve a vacío y reinicia los 5 minutos', () => {
    const s = initialState(0); s.energy = 10; s.selected = 'axe';
    const coconut = tree('COCONUT_TREE'); initFruitTree(coconut, s);
    s.clock = coconut.fruitTreeMatureAt!;
    expect(action(s, coconut)).toContain('Has cosechado 2 coco');
    expect(count(s, 'coconut')).toBe(2);
    expect(fruitTreeStage(coconut, s)).toBe(1);
    expect(coconut.fruitTreeReadyAt).toBe(s.clock + FRUIT_TREE_PRODUCTION_MS);
  });
  it('sin frutos listos, el hacha golpea el árbol sin cosechar', () => {
    const s = initialState(0); s.energy = 10; s.selected = 'axe';
    const banana = tree('BANANA_TREE'); initFruitTree(banana, s);
    expect(action(s, banana)).toBe('Golpe 1/3');
    expect(banana.hits).toBe(1);
    expect(count(s, 'banana')).toBe(0);
  });
  it('los árboles frutales no tienen límite de cosechas', () => {
    const s = initialState(0); s.energy = 20; s.selected = 'axe';
    const apple = tree('APPLE_TREE'); initFruitTree(apple, s);
    for (let i = 0; i < 6; i++) {
      s.clock = apple.fruitTreeReadyAt!;
      expect(action(s, apple)).toContain('Has cosechado 2 manzana');
    }
    expect(count(s, 'apple')).toBe(6 * FRUIT_TREE_FRUIT_COUNT);
    expect(apple.removed).toBeUndefined();
    expect(apple.stumpUntil).toBeUndefined();
  });
  it.each(['APPLE_TREE', 'BANANA_TREE', 'COCONUT_TREE'] as const)('%s se tala como el árbol T1 y vuelve a crecer', (asset) => {
    const s = initialState(0); s.energy = 10; s.selected = 'axe';
    const fruitTree = tree(asset); initFruitTree(fruitTree, s);
    s.entities.push(fruitTree);
    fruitTree.fruitTreeReadyAt = FRUIT_TREE_PRODUCTION_MS;
    for (let i = 1; i < 3; i++) {
      expect(action(s, fruitTree)).toBe(`Golpe ${i}/3`);
    }
    expect(action(s, fruitTree)).toContain('1 madera T1');
    expect(fruitTree.removed).toBeUndefined();
    expect(fruitTree.stumpUntil).toBe(TREE_REGROW_MS);
    expect(fruitTreeStage(fruitTree, s)).toBe(0);
    expect(action(s, fruitTree)).toMatch(/Tocón/);
    expect(count(s, 'wood')).toBe(1);

    updateTime(s, fruitTree.stumpUntil! - 1);
    expect(fruitTree.stumpUntil).toBeDefined();
    updateTime(s, fruitTree.stumpUntil!);
    expect(fruitTree.stumpUntil).toBeUndefined();
    expect(fruitTree.fruitTreeHarvestCount).toBe(0);
    expect(fruitTreeStage(fruitTree, s)).toBe(2);
    expect(action(s, fruitTree)).toContain('Has cosechado');
  });
  it('el hacha de hierro tala árboles frutales en dos golpes como en el T1', () => {
    const s = initialState(0); s.energy = 4; s.selected = 'iron_axe';
    const banana = tree('BANANA_TREE'); initFruitTree(banana, s);
    expect(action(s, banana)).toBe('Golpe 1/2');
    expect(action(s, banana)).toContain('1 madera T1');
    expect(banana.stumpUntil).toBe(TREE_REGROW_MS);
  });
  it('restaura los frutales agotados de partidas anteriores como tocones', () => {
    const apple = { ...tree('APPLE_TREE'), fruitTree: 'apple' as const, removed: true };
    const migrated = normalizeState({ ...initialState(0), entities: [apple] }, 1000)!;
    expect(migrated.entities[0]).toMatchObject({ stumpUntil: 1000 + TREE_REGROW_MS, fruitTree: 'apple' });
    expect(migrated.entities[0]?.removed).toBeUndefined();
  });
});

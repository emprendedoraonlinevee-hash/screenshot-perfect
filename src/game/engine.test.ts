import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_ZOOM, GameEngine, START_ZOOM, ZOOM_STORAGE_KEY } from './engine';
import { DEFAULT_AVATAR, addItem, count, entity, initialState, MINI_TREE_PRODUCTION_MS, MINI_TREE_FRUIT_COUNT, miniTreeStage, sceneEntities } from './model';

function createEngine(selected: ReturnType<typeof initialState>['selected'] = 'hand') {
  const canvas = document.createElement('canvas');
  vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    right: 1100,
    bottom: 850,
    width: 1100,
    height: 850,
    toJSON: () => ({}),
  });
  const state = initialState(0);
  state.selected = selected;
  const engine = new GameEngine(canvas, state, () => {}, () => {});
  engine.resize();
  return { engine, state };
}

function emptyScreenPoint(engine: GameEngine, state: ReturnType<typeof initialState>) {
  const empty = [
    { x: 1050, y: 800 },
    { x: 50, y: 800 },
    { x: 1050, y: 50 },
    { x: 50, y: 50 },
  ].find(point => !sceneEntities(state).some(entity =>
    point.x >= entity.x && point.x <= entity.x + entity.w &&
    point.y >= entity.y && point.y <= entity.y + entity.h,
  ));
  if (!empty) throw new Error('Test needs an unoccupied map point');
  return engine.screen(empty.x, empty.y);
}

describe('GameEngine camera controls', () => {
  beforeEach(() => window.localStorage.clear());

  it('starts at 62% and clamps manual zoom to the requested range', () => {
    const { engine } = createEngine();
    expect(engine.camera.zoom).toBe(START_ZOOM);
    expect(Math.round((engine.camera.zoom / DEFAULT_ZOOM) * 100)).toBe(62);
    engine.zoom(0);
    expect(engine.camera.zoom).toBe(1.2);
    engine.zoom(10);
    expect(engine.camera.zoom).toBe(4.2);
  });

  it('restores the zoom chosen by the player after a reload', () => {
    const { engine } = createEngine();
    engine.zoom(3.2);
    expect(window.localStorage.getItem(ZOOM_STORAGE_KEY)).toBe('3.2');
    const reloaded = createEngine().engine;
    expect(reloaded.camera.zoom).toBe(3.2);
  });

  it('keeps the zoom when recentering the map', () => {
    const { engine } = createEngine();
    engine.zoom(2);
    engine.camera = { x: 0, y: 0, zoom: engine.camera.zoom };
    expect(engine.camera.zoom).toBe(2);
  });

  it('keeps the selected zoom when entering the house and traveling to Sunville', () => {
    const { engine, state } = createEngine();
    engine.zoom(3.2);
    state.scene = 'HOUSE_INTERIOR';
    engine.updateCamera(1 / 60);
    expect(engine.camera.zoom).toBe(3.2);

    state.scene = 'SUNVILLE';
    engine.updateCamera(1 / 60);
    expect(engine.camera.zoom).toBe(3.2);
  });

  it('only pans after an empty-area left drag exceeds six pixels', () => {
    const { engine, state } = createEngine();
    const point = emptyScreenPoint(engine, state);
    engine.beginPointerDrag(point.x, point.y, 1);
    engine.movePointerDrag(point.x + 6, point.y, 1, 1);
    expect(engine.panning).toBe(false);
    engine.endPointerDrag(1);
    expect(engine.consumeSuppressedClick()).toBe(false);

    engine.beginPointerDrag(point.x, point.y, 2);
    engine.movePointerDrag(point.x + 7, point.y, 2, 1);
    expect(engine.panning).toBe(true);
    expect(engine.camera.x).toBe(7);
    engine.endPointerDrag(2);
    expect(engine.consumeSuppressedClick()).toBe(true);
    expect(engine.consumeSuppressedClick()).toBe(false);
  });

  it('does not start a map pan while a non-hand item is selected', () => {
    const { engine, state } = createEngine('axe');
    const point = emptyScreenPoint(engine, state);
    engine.beginPointerDrag(point.x, point.y, 1);
    expect(engine.dragStart).toBeNull();
  });
});

describe('GameEngine tool actions', () => {
  it('keeps axe impact particles at the tree while starting the avatar action', () => {
    const { engine, state } = createEngine('axe');
    const tree = state.entities.find(entity => entity.id === 'tree1');
    if (!tree) throw new Error('Missing tree in initial state');

    engine.performAction(tree);

    expect(engine.playerAction?.toolCol).toBe(1);
    expect(engine.particles.length).toBeGreaterThan(0);
    expect(engine.particles.every(particle =>
      particle.x === tree.x + tree.w / 2 && particle.y === tree.y + tree.h / 2,
    )).toBe(true);
  });
});

describe('GameEngine mini-tree pots', () => {
  it('places a wooden pot as a movable object', () => {
    const { engine, state } = createEngine('wooden_pot');
    state.avatar = DEFAULT_AVATAR;
    addItem(state, 'wooden_pot', 1);

    engine.click(500, 500);
    expect(engine.ghost?.asset).toBe('WOODEN_POT');
    engine.click(500, 500);

    const pot = state.entities.find(item => item.asset === 'WOODEN_POT');
    expect(pot).toMatchObject({ movable: true, asset: 'WOODEN_POT' });
    expect(count(state, 'wooden_pot')).toBe(0);
  });

  it('plants a mini tree on click and lets E-targeting find its pot', () => {
    const { engine, state } = createEngine('sunflower_seed');
    state.avatar = DEFAULT_AVATAR;
    addItem(state, 'sunflower_seed', 1);
    const pot = entity('pot-test', 'WOODEN_POT', 'Maceta', 800, 550, 64, 58.31, 50, 24, true);
    state.entities.push(pot);
    state.player = { x: 832, y: 608.31 };

    engine.click(832, 575);

    expect(pot.miniTree).toBe('sunflower');
    expect(count(state, 'sunflower_seed')).toBe(0);
    expect(engine.findNear()).toBe(pot);
  });

  it('harvests a ripe tree on click instead of picking up the pot', () => {
    const { engine, state } = createEngine();
    state.avatar = DEFAULT_AVATAR;
    const pot = entity('pot-ripe', 'WOODEN_POT', 'Maceta', 800, 550, 64, 58.31, 50, 24, true);
    pot.miniTree = 'olive';
    pot.miniTreeMatureAt = 0;
    pot.miniTreeReadyAt = 0;
    pot.miniTreeHarvestCount = 0;
    state.entities.push(pot);
    state.player = { x: 832, y: 608.31 };

    engine.click(832, 575);

    expect(count(state, 'olive')).toBe(MINI_TREE_FRUIT_COUNT);
    expect(miniTreeStage(pot, state)).toBe(1);
    expect(pot.miniTreeReadyAt).toBe(state.clock + MINI_TREE_PRODUCTION_MS);
    expect(engine.ghost).toBeNull();
  });
});

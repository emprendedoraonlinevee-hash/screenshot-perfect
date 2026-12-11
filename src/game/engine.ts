import { Renderer, TOOL_COLUMNS, fruitPerches, type ActionParticle, type PlayerAction } from './renderer';
import { BirdSystem, type ViewRect } from './birds';
import { stairTrigger, action, advanceAfterPlacement, canEdit, canPlace, consume, count, entity, ITEMS, FRUIT_TREE_BY_ASSET, initFruitTree, MINI_TREE_SEEDS, miniTreeStage, SEED_CROPS, type AvatarFrame, type Item, magneticPotSnap, magneticSnap, mapSize, movePlayer, note, PLACEABLE, sceneEntities, roomViewCenter, toggleSelection, updateTime, type Entity, type GameState } from './model';
import { ASSETS, footprintWidth } from '../config/assets';
/** Punto del mundo que queda en el centro de la vista en escenas fijas. */
const VIEW_CENTER = { x: 550, y: 440 };
export const DEFAULT_ZOOM = 2.65;
/** Zoom inicial de la partida: 62 % respecto a DEFAULT_ZOOM (100 %). */
export const START_ZOOM = DEFAULT_ZOOM * 0.62;
const ZOOM_MIN = 1.2, ZOOM_MAX = 4.2;
/** Clave aparte de la partida: el zoom es preferencia del jugador y sobrevive a F5. */
export const ZOOM_STORAGE_KEY = 'sunville_zoom_v1';
function loadSavedZoom(): number | null {
  try {
    const raw = window.localStorage.getItem(ZOOM_STORAGE_KEY);
    const value = raw === null ? NaN : Number(raw);
    return Number.isFinite(value) ? Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, value)) : null;
  } catch {
    return null;
  }
}
function saveZoom(zoom: number): void {
  try {
    window.localStorage.setItem(ZOOM_STORAGE_KEY, String(zoom));
  } catch {
    // Sin almacenamiento disponible: el zoom sigue funcionando en memoria.
  }
}
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
/** Distancia máxima, desde la base del objeto, para usarlo sin estar encima de él. */
const USE_RANGE = 50;
/** Zona donde un clic selecciona el objeto. La mina usa sólo su parte visible (sin el margen de la tira), no todo el sprite. */
function clickBox(e: Entity): { x: number; y: number; w: number; h: number } {
  // Cocina: sólo la silueta visible (≈64×110 px), para no tapar objetos vecinos.
  if (e.asset === 'STONE_STOVE') return { x: e.x + e.w / 2 - 32, y: e.y + e.h - 110, w: 64, h: 110 };
  if (!e.asset.startsWith('MINE_')) return { x: e.x, y: e.y, w: e.w, h: e.h };
  const size: { height: number; baseInset?: number; topInset?: number } = ASSETS[e.asset as keyof typeof ASSETS];
  const top = e.y + (e.h - size.height) + (size.baseInset ?? 0) + (size.topInset ?? 0);
  const w = footprintWidth(e.asset as keyof typeof ASSETS);
  return { x: e.x + (e.w - w) / 2, y: top, w, h: e.y + e.h - top };
}
/** Si el clic cae sobre varios objetos, la herramienta elige el que puede usar. */
function toolApplies(item: Item | null, e: Entity): boolean {
  if (item === 'axe' || item === 'iron_axe') return e.asset === 'TREE' || !!FRUIT_TREE_BY_ASSET[e.asset];
  if (item === 'pickaxe') return e.asset.startsWith('MINE_');
  if (item === 'wood') return e.id === 'stove';
  if(item&&MINI_TREE_SEEDS[item])return e.asset==='WOODEN_POT'||e.id.startsWith('plot');
  if(item&&SEED_CROPS[item])return e.id.startsWith('plot');
  if(item==='water')return e.id.startsWith('plot');
  if(item==='scissors')return e.id.startsWith('plot')||(e.asset==='WOODEN_POT'&&!!e.miniTree);
  if (item === 'chicken') return e.asset === 'CHICKEN_COOP';
  if (item === 'cow_food') return e.asset === 'COW';
  if (item === 'pig_food') return e.asset === 'PIG';
  if (item === 'chicken_food') return e.asset === 'CHICKEN_COOP';
  return false;
}
export class GameEngine {
  renderer=new Renderer(); keys=new Set<string>(); target:{x:number;y:number}|null=null; ghost:Entity|null=null; ghostItem: keyof typeof PLACEABLE | null=null; carried:Entity|null=null; mouse={x:550,y:450}; playerAction:PlayerAction|null=null; particles:ActionParticle[]=[]; private cameraState={x:0,y:0,zoom:loadSavedZoom()??START_ZOOM}; origin={x:VIEW_CENTER.x,y:VIEW_CENTER.y}; followScene:string|null=null; private cameraScene:string|null=null; private cameraFollowOffset={x:0,y:0}; dragStart:{pointerId:number;x:number;y:number;cameraX:number;cameraY:number}|null=null; panning=false; private suppressClick=false; baseScale=1; width=1100; height=850; frame=0; last=0; uiTime=0; fps=60; frames=0; fpsAt=0; debug=false; stopped=false; pan:{x:number;y:number}|null=null; pointers=new Map<number,{x:number;y:number}>(); pinch=0; avatarFrames=new Map<string,AvatarFrame>(); private avatarAnimation=new Map<string,{x:number;y:number;frameRow:AvatarFrame['frameRow'];frameCol:AvatarFrame['frameCol'];frameAt:number;moving:boolean}>();
  get camera(){return this.cameraState;}
  set camera(next:{x:number;y:number;zoom:number}){this.cameraState={...next,zoom:Math.max(ZOOM_MIN,Math.min(ZOOM_MAX,next.zoom))};}
  constructor(public canvas:HTMLCanvasElement,public state:GameState,public changed:()=>void,public interact:(e:Entity)=>void){}
  private updateAvatarAnimation(id:string,x:number,y:number,now:number):AvatarFrame {
    const previous=this.avatarAnimation.get(id);
    if(!previous){const initial={x,y,frameRow:0 as const,frameCol:0 as const,frameAt:now,moving:false};this.avatarAnimation.set(id,initial);return initial;}
    const dx=x-previous.x,dy=y-previous.y,moving=Math.hypot(dx,dy)>.1;
    const frameRow:AvatarFrame['frameRow']=moving?(Math.abs(dx)>Math.abs(dy)?dx<0?2:3:dy<0?1:0):previous.frameRow;
    let frameCol:AvatarFrame['frameCol']=previous.frameCol;
    let frameAt=previous.frameAt;
    if(!moving)frameCol=0;
    else if(!previous.moving||frameRow!==previous.frameRow){frameCol=0;frameAt=now;}
    else if(now-frameAt>=150){const steps=Math.floor((now-frameAt)/150);frameCol=((frameCol+steps)%4) as AvatarFrame['frameCol'];frameAt+=steps*150;}
    const current={x,y,frameRow,frameCol,frameAt,moving};
    this.avatarAnimation.set(id,current);
    return current;
  }
  /** Indica si el cursor está sobre el canvas (se desactiva al salir). */
  hovering=false;
  /** Acción pendiente: el jugador camina hasta el objeto y la realiza al llegar a su alcance. */
  pending:{entity:Entity;run:()=>void}|null=null;
  /** Entidad bajo el cursor, para mostrar sus relojes al pasar por encima. */
  hoverEntityId(): string|null {if(!this.hovering)return null;const p=this.mouse;const hit=[...sceneEntities(this.state)].reverse().find(e=>!e.removed&&p.x>=e.x&&p.x<=e.x+e.w&&p.y>=e.y-40&&p.y<=e.y+e.h);return hit?.id??null;}
  resize(){const r=this.canvas.getBoundingClientRect();const dpr=Math.min(window.devicePixelRatio||1,2);this.width=r.width;this.height=r.height;this.canvas.width=r.width*dpr;this.canvas.height=r.height*dpr;this.baseScale=Math.min(r.width/1100,r.height/850);}
  world(clientX:number,clientY:number){const r=this.canvas.getBoundingClientRect();const z=this.baseScale*this.camera.zoom;return{x:(clientX-r.left-this.width/2-this.camera.x)/z+this.origin.x,y:(clientY-r.top-this.height/2-this.camera.y)/z+this.origin.y};}
  screen(x:number,y:number){const z=this.baseScale*this.camera.zoom;return{x:(x-this.origin.x)*z+this.width/2+this.camera.x,y:(y-this.origin.y)*z+this.height/2+this.camera.y};}
  zoom(next:number,px=this.width/2,py=this.height/2){next=Math.max(ZOOM_MIN,Math.min(ZOOM_MAX,next));const k=next/this.camera.zoom;this.camera.x=px-this.width/2-(px-this.width/2-this.camera.x)*k;this.camera.y=py-this.height/2-(py-this.height/2-this.camera.y)*k;this.camera.zoom=next;saveZoom(next);}
  beginPointerDrag(clientX:number,clientY:number,pointerId:number){
    this.suppressClick=false;
    if((this.state.selected!==null&&this.state.selected!=='hand')||this.carried)return;
    const position=this.world(clientX,clientY);
    const occupied=sceneEntities(this.state).some(e=>position.x>=e.x&&position.x<=e.x+e.w&&position.y>=e.y&&position.y<=e.y+e.h);
    if(occupied)return;
    this.dragStart={pointerId,x:clientX,y:clientY,cameraX:this.camera.x,cameraY:this.camera.y};
    this.panning=false;
  }
  movePointerDrag(clientX:number,clientY:number,pointerId:number,buttons:number){
    const start=this.dragStart;
    if(!start||start.pointerId!==pointerId||(buttons&1)===0)return;
    const dx=clientX-start.x,dy=clientY-start.y;
    if(!this.panning&&Math.hypot(dx,dy)>6){this.panning=true;this.target=null;}
    if(this.panning){
      this.camera.x=clamp(start.cameraX+dx,-this.width*.45,this.width*.45);
      this.camera.y=clamp(start.cameraY+dy,-this.height*.45,this.height*.45);
    }
  }
  endPointerDrag(pointerId:number,cancelled=false){
    const start=this.dragStart;
    if(!start||start.pointerId!==pointerId)return;
    if(this.panning){
      if(!cancelled)this.suppressClick=true;
      if(mapSize(this.state.scene).follow){
        const z=this.baseScale*this.camera.zoom;
        const deltaX=this.camera.x-start.cameraX,deltaY=this.camera.y-start.cameraY;
        const halfW=this.width/2/z,halfH=this.height/2/z;
        const loX=Math.min(halfW,mapSize(this.state.scene).w/2),hiX=Math.max(mapSize(this.state.scene).w-halfW,mapSize(this.state.scene).w/2);
        const loY=Math.min(halfH,mapSize(this.state.scene).h/2),hiY=Math.max(mapSize(this.state.scene).h-halfH,mapSize(this.state.scene).h/2);
        const playerX=clamp(this.state.player.x,loX,hiX),playerY=clamp(this.state.player.y,loY,hiY);
        const offsetX=clamp(this.cameraFollowOffset.x-deltaX/z,loX-playerX,hiX-playerX)-this.cameraFollowOffset.x;
        const offsetY=clamp(this.cameraFollowOffset.y-deltaY/z,loY-playerY,hiY-playerY)-this.cameraFollowOffset.y;
        this.cameraFollowOffset.x+=offsetX;this.cameraFollowOffset.y+=offsetY;
        this.origin.x+=offsetX;this.origin.y+=offsetY;
        this.camera.x+=offsetX*z;this.camera.y+=offsetY*z;
      }
    }
    this.dragStart=null;this.panning=false;
  }
  consumeSuppressedClick(){const suppress=this.suppressClick;this.suppressClick=false;return suppress;}
  /** Sigue suavemente al jugador en mapas grandes y mantiene la vista dentro de los límites. */
  updateCamera(dt:number){
    const s=this.state;const m=mapSize(s.scene);
    if(this.cameraScene!==s.scene){this.cameraScene=s.scene;this.camera.x=0;this.camera.y=0;this.cameraFollowOffset={x:0,y:0};}
    if(this.panning)return;
    if(!m.follow){const rc=roomViewCenter(s.scene);this.origin=rc?{x:rc.x,y:rc.y}:{x:VIEW_CENTER.x,y:VIEW_CENTER.y};this.followScene=null;return;}
    const z=this.baseScale*this.camera.zoom;const halfW=this.width/2/z,halfH=this.height/2/z;
    const loX=Math.min(halfW,m.w/2),hiX=Math.max(m.w-halfW,m.w/2),loY=Math.min(halfH,m.h/2),hiY=Math.max(m.h-halfH,m.h/2);
    const target={x:clamp(s.player.x+this.cameraFollowOffset.x,loX,hiX),y:clamp(s.player.y+this.cameraFollowOffset.y,loY,hiY)};
    if(this.followScene!==s.scene){this.followScene=s.scene;this.origin={...target};}
    else{const k=Math.min(1,dt*6);this.origin={x:this.origin.x+(target.x-this.origin.x)*k,y:this.origin.y+(target.y-this.origin.y)*k};}
    const cx=clamp(this.origin.x-this.camera.x/z,loX,hiX),cy=clamp(this.origin.y-this.camera.y/z,loY,hiY);
    this.camera.x=(this.origin.x-cx)*z;this.camera.y=(this.origin.y-cy)*z;
  }
  findNear():Entity|null {return sceneEntities(this.state).filter(e=>!e.movable||e.asset.startsWith('MINE_')||e.asset==='CARPENTRY'||e.asset==='FURNACE'||e.asset==='COW'||e.asset==='STONE_STOVE'||e.asset==='WOODEN_POT').find(e=>Math.hypot(e.x+e.w/2-this.state.player.x,e.y+e.h-this.state.player.y)<=50)??null;}
  goTo(e:Entity){this.target={x:e.x+e.w/2,y:e.y+e.h+38};}
  /** Clic o tecla 1–5: repetir el mismo ítem lo suelta (la Mano se mantiene). */
  select(item:Item|null){this.ghost=null;this.ghostItem=null;this.carried=null;toggleSelection(this.state,item);this.changed();}
  cancel(){this.ghost=null;this.ghostItem=null;this.carried=null;this.pending=null;this.state.selected=null;this.changed();}
  /** Distancia desde el jugador a la base del objeto: dentro de alcance se puede usar sin estar encima. */
  private near(e:Entity){return Math.hypot(e.x+e.w/2-this.state.player.x,e.y+e.h-this.state.player.y)<=USE_RANGE;}
  performAction(e:Entity):string {
    const s=this.state,item=s.selected,toolCol=item?TOOL_COLUMNS[item]:undefined;
    const before={hits:e.hits,watered:e.watered,crop:e.crop,miniTree:e.miniTree,fruitHarvests:e.fruitTreeHarvestCount,miningLevel:s.miningLevel,cart:e.cart};
    const result=action(s,e);
    const planted=(!!(item&&SEED_CROPS[item])&&e.crop!==before.crop)||(!!(item&&MINI_TREE_SEEDS[item])&&e.miniTree!==before.miniTree);
    const validToolAction=
      (toolCol===1&&(e.hits!==before.hits||e.fruitTreeHarvestCount!==before.fruitHarvests))||
      (toolCol===2&&(s.miningLevel!==before.miningLevel||e.cart!==before.cart))||
      (toolCol===3&&e.watered!==before.watered)||
      (toolCol===4&&e.crop!==before.crop);
    if(validToolAction&&toolCol!==undefined&&toolCol>0){
      const now=performance.now();
      this.playerAction={toolCol,startedAt:now,duration:320,targetX:e.x+e.w/2,targetY:e.y+e.h/2};
      this.emitParticles(e,toolCol,now);
    }else if(planted)this.emitParticles(e,'plant',performance.now());
    return result;
  }
  private emitParticles(e:Entity,kind:1|2|3|4|'plant',startedAt:number){
    const colors=kind===1?['#8B5A2B','#C19A6B']:kind===2?['#FFD700','#FFF8DC']:kind===3?['#38BDF8','#BAE6FD']:kind===4||kind==='plant'?['#4ADE80','#FACC15']:[];
    const x=e.x+e.w/2,y=e.y+e.h/2;
    for(let i=0,count=6+Math.floor(Math.random()*5);i<count;i++){
      this.particles.push({x,y,vx:(Math.random()-.5)*95,vy:-25-Math.random()*75,color:colors[Math.floor(Math.random()*colors.length)]!,size:Math.random()<.5?3:4,startedAt,duration:500+Math.random()*250});
    }
  }
  click(x:number,y:number){const s=this.state;if(!s.avatar)return;
    if(this.ghost){const test={...this.ghost,x:x-this.ghost.w/2,y:y-this.ghost.h};Object.assign(test,test.asset==='WOODEN_POT'?magneticPotSnap(test,s.entities):magneticSnap(test,s.entities));if(!canPlace(s,test)){note(s,'La base debe estar dentro de la isla y no chocar con otro objeto.');this.changed();return;}if(this.carried){Object.assign(this.carried,{x:test.x,y:test.y});if(this.carried.id==='stove')s.stovePos={x:test.x,y:test.y};}else if(this.ghostItem&&consume(s,this.ghostItem)){initFruitTree(test,s);s.entities.push(test);}this.ghost=null;this.ghostItem=null;this.carried=null;advanceAfterPlacement(s);note(s,'Objeto colocado en tu Speck.');this.changed();return;}
    const item=s.selected;const asset=item?PLACEABLE[item]:null;
    if(asset&&s.scene==='SPECK_EXTERIOR'){const a=ASSETS[asset];const e=entity(`${item}-${s.clock}`,asset,ITEMS[item!].name,x-a.width/2,y-a.height,a.width,a.height,footprintWidth(asset),24,true);this.ghost=e;this.ghostItem=item as keyof typeof PLACEABLE;this.changed();return;}
    const under=sceneEntities(s).filter(e=>{const b=clickBox(e);return x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;}).sort((a,b)=>Math.abs(y-(a.y+a.h))-Math.abs(y-(b.y+b.h)));
    const hit=under.find(e=>toolApplies(item,e))??under[0];
    this.pending=null;
    if(hit){if(hit.asset==='WOODEN_POT'&&hit.miniTree&&miniTreeStage(hit,s)===2){const harvest=()=>note(s,this.performAction(hit));if(this.near(hit))harvest();else{this.goTo(hit);this.pending={entity:hit,run:harvest};}}
      else if(item==='hand'&&hit.movable&&canEdit(s)&&!(hit.asset==='COW'&&(hit.milk??0)>0)){this.carried=hit;this.ghost={...hit};note(s,'Mueve el objeto y haz clic para colocarlo. Esc para cancelar.');}
      else if(hit.asset==='CARPENTRY'||(hit.asset==='FURNACE'&&item!=='wood')){const open=()=>this.interact(hit);if(this.near(hit))open();else{this.goTo(hit);this.pending={entity:hit,run:open};}}
      else if(hit.movable||hit.id==='stove'){const act=()=>{note(s,this.performAction(hit));if(hit.id==='stove'&&item!=='wood')this.interact(hit);};if(this.near(hit))act();else{this.goTo(hit);this.pending={entity:hit,run:act};}}
      else if(this.near(hit))this.interact(hit);else this.goTo(hit);
      this.changed();return;}
    this.target={x,y};
  }
  /** Pájaros decorativos: estado propio, fuera de GameState y del guardado. */
  private readonly birds = new BirdSystem();
  /** Rectángulo visible en coordenadas del mundo. */
  private viewRect(): ViewRect {
    const z = this.baseScale * this.camera.zoom;
    return {
      left: this.origin.x + (-this.width / 2 - this.camera.x) / z,
      right: this.origin.x + (this.width / 2 - this.camera.x) / z,
      top: this.origin.y + (-this.height / 2 - this.camera.y) / z,
      bottom: this.origin.y + (this.height / 2 - this.camera.y) / z,
    };
  }
  start(){this.resize();this.stopped=false;this.last=performance.now();this.fpsAt=this.last;const loop=(now:number)=>{if(this.stopped)return;const dt=Math.min((now-this.last)/1000,.05);this.last=now;const s=this.state;updateTime(s,Date.now());let dx=0,dy=0;
      if(s.avatar){if(this.keys.has('w')||this.keys.has('arrowup'))dy--;if(this.keys.has('s')||this.keys.has('arrowdown'))dy++;if(this.keys.has('a')||this.keys.has('arrowleft'))dx--;if(this.keys.has('d')||this.keys.has('arrowright'))dx++;if(dx||dy)this.target=null;else if(this.target){const tx=this.target.x-s.player.x,ty=this.target.y-s.player.y,d=Math.hypot(tx,ty);if(d<5)this.target=null;else{dx=tx/d;dy=ty/d;}}const len=Math.hypot(dx,dy)||1;movePlayer(s,dx/len*150*dt,dy/len*150*dt);if(stairTrigger(s)){this.pending=null;this.target=null;this.changed();}}
      if(this.pending){if(this.near(this.pending.entity)){const p=this.pending;this.pending=null;this.target=null;p.run();this.changed();}else if(!this.target)this.pending=null;}
      const playerFrame=this.updateAvatarAnimation('player',s.player.x,s.player.y,now);
      if(this.playerAction){
        const progress=(now-this.playerAction.startedAt)/this.playerAction.duration;
        if(progress>=1)this.playerAction=null;
        else{
          const dx=this.playerAction.targetX-s.player.x,dy=this.playerAction.targetY-s.player.y;
          const frameRow:AvatarFrame['frameRow']=Math.abs(dx)>Math.abs(dy)?dx<0?2:3:dy<0?1:0;
          playerFrame.frameRow=frameRow;
          playerFrame.frameCol=0;
          const animation=this.avatarAnimation.get('player');
          if(animation)animation.frameRow=frameRow;
        }
      }
      this.avatarFrames.set('player',playerFrame);
      for(const player of s.remotePlayers)this.avatarFrames.set(`remote:${player.id}`,this.updateAvatarAnimation(`remote:${player.id}`,player.x,player.y,now));
      this.particles=this.particles.filter(particle=>now-particle.startedAt<particle.duration);
      if(this.ghost){this.ghost.x=this.mouse.x-this.ghost.w/2;this.ghost.y=this.mouse.y-this.ghost.h;Object.assign(this.ghost,this.ghost.asset==='WOODEN_POT'?magneticPotSnap(this.ghost,s.entities):magneticSnap(this.ghost,s.entities));}
      this.updateCamera(dt);
      this.birds.update(now, fruitPerches(sceneEntities(s)), this.viewRect());
      const c=this.canvas.getContext('2d');if(c){const dpr=Math.min(window.devicePixelRatio||1,2);c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,this.width,this.height);c.translate(this.width/2+this.camera.x,this.height/2+this.camera.y);const z=this.baseScale*this.camera.zoom;c.scale(z,z);c.translate(-this.origin.x,-this.origin.y);this.renderer.hoverId=this.hoverEntityId();this.renderer.draw(c,s,now,this.ghost,this.debug,this.avatarFrames,this.playerAction,this.particles,this.birds.views(now));}
      this.frames++;if(now-this.fpsAt>=1000){this.fps=Math.round(this.frames*1000/(now-this.fpsAt));this.frames=0;this.fpsAt=now;}if(now-this.uiTime>250){this.uiTime=now;this.changed();}this.frame=requestAnimationFrame(loop);
    };this.frame=requestAnimationFrame(loop);
  }
  stop(){this.stopped=true;cancelAnimationFrame(this.frame);}
}

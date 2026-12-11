import { ASSETS, MERCADO_COUNTER_FRONTS, MERCADO_INTERIOR_NATURAL, MERCADO_INTERIOR_TOP_INSET_PX, MERCADO_INTERIOR_WIDTH_PX, MERCADO_EXTERIOR_CROP, WINDMILL_TOWER_RECT, WINDMILL_TOWER_HUB, WINDMILL_BLADES_RECT, WINDMILL_BLADES_HUB, WINDMILL_TOWER_WIDTH_PX, WINDMILL_TOWER_HEIGHT_PX, WINDMILL_BLADES_SPAN_PX, WINDMILL_TURN_MS, CARPENTRY_BACK_EDGE, FRUIT_TREE_BASE_INSET, FRUIT_TREE_FRAMES, FRUIT_TREE_SCALE, CROP_BASE_Y, CROP_BASE_Y_2, CROP_BASE_Y_3, CROP_DRAW_OFFSET_Y, CROP_FRAMES, CROP_FRAMES_2, CROP_FRAMES_3, CROP_PHASE_SCALE_3, CROP_ROW, CROP_SCALE, CROP_SCALE_2, CROP_SCALE_3, CROP_SHEET_BY_TYPE, CROP_STRAWBERRY_HARVEST_SCALE, CROP_SUGAR_CANE_SCALE, MINI_TREE_BASE_Y, MINI_TREE_FRAMES, MINI_TREE_ROW, MINI_TREE_SCALE, WOODEN_POT_DRAW_SCALE, WOODEN_POT_FRAME, WOODEN_POT_SOIL_CENTER, CARPENTRY_FRAME_SHIFT_PX, HOUSE_CHIMNEY_TOP_PX, PLOT_FRAME_PX, HOUSE_SOURCE_WIDTH, TREE_STUMP_BOTTOM_ROW, TREE_STUMP_OFFSET_PX, TREE_TRUNK_BOTTOM_ROW } from '../config/assets';
import { bounds, COW_EAT_MS, COW_CYCLE_MS, cowEating, cropStage, formatTime, miniTreeStage, fruitTreeStage, FRUIT_TREE_BY_ASSET, MINE_FRAME, footprint, questAvailable, ready, sceneEntities, type Avatar, type AvatarFrame, type Entity, type GameState, type Item, type RemotePlayer } from './model';
import { getProcessedLayerSheet } from './sprite-tint';
import { BIRD_PIXEL, birdPixels, type BirdView, type PerchTarget } from './birds';

/**
 * Árboles donde pueden posarse los pájaros (solo visual): el árbol normal vivo (no tocones)
 * y el manzano. El bananero y el cocotero no reciben pájaros.
 */
export function perchTrees(entities: Entity[]): PerchTarget[] {
  const out: PerchTarget[] = [];
  for (const e of entities) {
    if (e.removed) continue;
    if (e.asset === 'TREE' && e.stumpUntil === undefined) {
      // El árbol normal se dibuja centrado en x y con su base en y+h; la copa empieza cerca de su parte alta.
      out.push({ id: e.id, x: e.x + e.w / 2, y: e.y + e.h - ASSETS.TREE.height + ASSETS.TREE.height * 0.15 });
      continue;
    }
    if (e.asset !== 'APPLE_TREE' || e.stumpUntil !== undefined) continue;
    const key = e.asset;
    const frames = FRUIT_TREE_FRAMES[key];
    const frame = frames[frames.length - 1];
    if (!frame) continue;
    const dh = (frame[3] - frame[1]) * FRUIT_TREE_SCALE[key];
    const top = e.y + e.h - FRUIT_TREE_BASE_INSET - dh;
    out.push({ id: e.id, x: e.x + e.w / 2, y: top + dh * 0.12 });
  }
  return out;
}
const C={sky:'#c9e7eb',grass:'#97b76a',edge:'#63864d',wood:'#8c6345',dark:'#334333',cream:'#fff3d6',green:'#4e7650',stone:'#a4aaa0'};
const LAYER_ASSETS = {
  body: { boy: 'CHAR_BODY_BOY', girl: 'CHAR_BODY_GIRL' },
  outfit: { overalls: 'CHAR_OUTFIT_OVERALLS', dress: 'CHAR_OUTFIT_DRESS' },
  hair: { short: 'CHAR_HAIR_SHORT', messy: 'CHAR_HAIR_MESSY', pigtails: 'CHAR_HAIR_PIGTAILS', long: 'CHAR_HAIR_LONG', buns: 'CHAR_HAIR_BUNS' },
} as const;
const IDLE_FRAME: AvatarFrame = { frameRow: 0, frameCol: 0 };
export type ToolColumn = 0 | 1 | 2 | 3 | 4;
export const TOOL_COLUMNS: Partial<Record<Item, ToolColumn>> = {
  hand: 0, axe: 1, pickaxe: 2, water: 3, scissors: 4,
};
export interface PlayerAction {
  toolCol: 1 | 2 | 3 | 4;
  startedAt: number;
  duration: number;
  targetX: number;
  targetY: number;
}
export interface ActionParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: 3 | 4;
  startedAt: number;
  duration: number;
}
/**
 * Y-sorting de las parcelas: según la base (borde inferior del marco), de la más alta a la más baja.
 * Cada parcela dibuja su marco y luego su cultivo. Así un cultivo de una parcela de abajo puede tapar el marco de la parcela de arriba.
 */

/** Destellos de cosecha de los cultivos listos: un núcleo de luz cálida y seis rayos finos que alternan dorado y plateado.
 * Son cálculos sin estado (dependen solo del tiempo y del id), así que no guardan partículas. Máximo tres por cultivo. */
const SPARKLE_COUNT = 3;
const SPARKLE_MS = 5000;
function sparkleSeed(id:string){let h=0;for(let i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))|0;return (h>>>0)%1000/1000;}
function drawSparkles(c:CanvasRenderingContext2D,e:Entity,time:number,x:number,y:number,w:number,h:number){
  const seed=sparkleSeed(e.id);const cx=x+w/2,bottom=y+h*0.8,top=y+h*0.05,spread=w*0.28;
  c.save();
  for(let i=0;i<SPARKLE_COUNT;i++){
    const phase=(seed+i/SPARKLE_COUNT)%1;
    const t=((time/SPARKLE_MS)+phase)%1;             // 0 abajo → 1 arriba
    const fade=Math.max(0,Math.sin(Math.PI*t));      // aparece y se desvanece
    const a=fade*(0.7+0.3*Math.sin(time/450+i*2.1+seed*9));
    if(a<0.04)continue;
    const px=cx+Math.sin(t*Math.PI*2+i)*spread,py=bottom+(top-bottom)*t;
    const r=5;
    const glow=c.createRadialGradient(px,py,0,px,py,r);
    glow.addColorStop(0,`rgba(255,246,214,${a})`);glow.addColorStop(0.4,`rgba(255,211,107,${a*0.45})`);glow.addColorStop(1,'rgba(255,211,107,0)');
    c.fillStyle=glow;c.beginPath();c.arc(px,py,r,0,Math.PI*2);c.fill();
    for(let k=0;k<6;k++){
      const ang=k*Math.PI/3+seed*Math.PI/3+i*0.35,L=k%2?9:6;
      const nx=-Math.sin(ang)*0.5,ny=Math.cos(ang)*0.5;
      c.fillStyle=k%2?`rgba(233,241,255,${a*0.85})`:`rgba(255,211,107,${a*0.85})`;
      c.beginPath();c.moveTo(px+nx,py+ny);c.lineTo(px+Math.cos(ang)*L,py+Math.sin(ang)*L);c.lineTo(px-nx,py-ny);c.closePath();c.fill();
    }
  }
  c.restore();
}
/** Temblor de las minas activas, como un martillo neumático: hasta 2 px en X e Y con ciclos rápidos e irregulares.
 * Solo afecta al dibujo, nunca a la caja, al hitbox ni al imán. */
const MINE_SHAKE_PX = 1;
const MINE_SHAKE_X_MS = 420;
const MINE_SHAKE_Y_MS = 540;
/** Fracción del ciclo que dura cada golpe; el resto del ciclo la mina queda quieta. */
const MINE_JOLT_WINDOW = 0.18;
/** Golpe seco: arranca con toda la amplitud y vuelve a cero en pocas fracciones de segundo, sin movimiento suave. */
function mineJolt(time:number,period:number,phase:number,amplitude:number){
  const cycle=time/period+phase,p=cycle%1;
  if(p>MINE_JOLT_WINDOW)return 0;
  const sign=Math.floor(cycle)%2===0?1:-1;
  return sign*Math.round(amplitude*(1-p/MINE_JOLT_WINDOW));
}
export function plotsInDrawOrder(entities: Entity[]): Entity[] {
  return entities.filter(e => e.id.startsWith('plot')).sort((a, b) => (a.y + a.h) - (b.y + b.h));
}
export class Renderer {
  private static imageCache = new Map<string,HTMLImageElement>();
  images = Renderer.imageCache;
  static cachePreloadedImages(images: ReadonlyMap<string,HTMLImageElement>) {
    for(const [key,image] of images)Renderer.imageCache.set(key,image);
  }
  constructor() {
    for(const [key,a] of Object.entries(ASSETS)) {
      if(a.url && !Renderer.imageCache.has(key)) {
        const image=new Image();
        image.src=a.url;
        Renderer.imageCache.set(key,image);
      }
    }
  }
  rect(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,color:string){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
  text(c:CanvasRenderingContext2D,text:string,x:number,y:number,color=C.dark,size=12){c.font=`${size}px "DM Sans", sans-serif`;c.fillStyle=color;c.textAlign='center';c.fillText(text,x,y);}
  drawToolSprite(c:CanvasRenderingContext2D,col:ToolColumn,row:0|1,x:number,y:number,size:number,rotation=0,inset=3){
    const image=this.images.get('TOOLS_SHEET');
    if(!image?.complete||!image.naturalWidth)return false;
    const sourceW=image.naturalWidth/5,sourceH=image.naturalHeight/3,drawSize=size-inset*2;
    c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    if(rotation){c.translate(x+size/2,y+size/2);c.rotate(rotation);c.drawImage(image,col*sourceW,row*sourceH,sourceW,sourceH,-drawSize/2,-drawSize/2,drawSize,drawSize);}
    else c.drawImage(image,col*sourceW,row*sourceH,sourceW,sourceH,x+inset,y+inset,drawSize,drawSize);
    c.restore();
    return true;
  }
  drawActionParticles(c:CanvasRenderingContext2D,time:number,particles:ActionParticle[]){
    c.save();c.imageSmoothingEnabled=false;
    for(const particle of particles){
      const progress=(time-particle.startedAt)/particle.duration;
      if(progress<0||progress>=1)continue;
      const elapsed=(time-particle.startedAt)/1000;
      c.globalAlpha=1-progress;
      this.rect(c,particle.x+particle.vx*elapsed,particle.y+particle.vy*elapsed+70*elapsed*elapsed,particle.size,particle.size,particle.color);
    }
    c.restore();
  }
  avatar(c:CanvasRenderingContext2D,x:number,baseY:number,a:Avatar,frame:AvatarFrame=IDLE_FRAME,scale=1){
    c.save();
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    const bodyAsset=ASSETS[LAYER_ASSETS.body[a.gender]];
    const fittedScale=scale>1?Math.min(scale,c.canvas.width/bodyAsset.width,baseY/bodyAsset.height):scale;
    const destW=bodyAsset.width*fittedScale,destH=bodyAsset.height*fittedScale,destX=Math.round(x-destW/2),destY=Math.round(baseY-destH);
    const layers=[
      [LAYER_ASSETS.body[a.gender],a.skinColor,'body'],
      [LAYER_ASSETS.outfit[a.outfitStyle],a.outfitColor,'outfit'],
      [LAYER_ASSETS.hair[a.hairStyle],a.hairColor,'hair'],
    ] as const;
    for(const [key,color,layerType] of layers){
      const image=this.images.get(key);
      if(!image?.complete||!image.naturalWidth)continue;
      const sheet=getProcessedLayerSheet(image,color,layerType);
      const sourceW=sheet.width/4,sourceH=sheet.height/4;
      c.drawImage(sheet,frame.frameCol*sourceW,frame.frameRow*sourceH,sourceW,sourceH,destX,destY,destW,destH);
    }
    c.restore();
  }
  private npcAvatar(c:CanvasRenderingContext2D,x:number,baseY:number,skin:string,hair:string,shirt:string,longHair=false){
    c.save();c.translate(Math.round(x),Math.round(baseY));const r=(rx:number,ry:number,w:number,h:number,color:string)=>this.rect(c,rx,ry,w,h,color);
    r(-9,-3,18,5,'#33433325');r(-9,-10,7,9,'#453e37');r(2,-10,7,9,'#453e37');r(-10,-26,20,17,shirt);r(-15,-24,5,14,skin);r(10,-24,5,14,skin);r(-10,-42,20,17,skin);r(-12,-46,24,10,hair);r(-12,-40,5,11,hair);if(longHair){r(8,-40,6,22,hair);r(-13,-40,5,20,hair);}r(-5,-35,3,3,'#3f302b');r(4,-35,3,3,'#3f302b');r(-1,-29,4,2,'#ba7658');r(-8,-21,16,2,'#ffffff35');c.restore();
  }
  drawEntity(c:CanvasRenderingContext2D,e:Entity,s:GameState,time:number,ghost=false){const {x,y,w,h}=e;const base=y+h;
    if(e.asset.startsWith('NPC_')){
      const npcAsset=e.id==='seller'?'NPC_ANIMALS':e.id==='banker'?'NPC_BANKER':e.asset;
      const image=this.images.get(npcAsset);
      c.save();if(ghost)c.globalAlpha=.65;
      const imageReady=image!==undefined&&image.complete&&image.naturalWidth>0&&image.naturalHeight>0;
      const spriteHeight=imageReady?ASSETS[npcAsset].height:46;
      if(imageReady&&image){
        const spriteWidth=spriteHeight*image.naturalWidth/image.naturalHeight;
        c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
        c.drawImage(image,x+w/2-spriteWidth/2,base-spriteHeight,spriteWidth,spriteHeight);
      }else{
        this.npcAvatar(c,x+w/2,base,'#e2ae80',e.id==='beto'?'#695448':'#795146',e.id==='beto'?'#71908d':e.id==='rita'?'#b8756b':'#c2924f',e.id==='rita');
        if(e.id==='beto'){this.rect(c,x-3,y+1,38,6,'#c9b179');this.rect(c,x+5,y-7,22,10,'#e1c58a');}
      }
      if(questAvailable(s,e.id))this.tag(c,'!',x+w/2,base-spriteHeight-31,'#f4c968',18);else if(e.id==='beto'||e.id==='rita')this.tag(c,'?',x+w/2,base-spriteHeight-29,'#fff3d6',16);
      this.text(c,e.label,x+w/2,base-spriteHeight-4,C.dark,12);
      c.restore();return;
    }
    const image=this.images.get(e.asset);c.save();if(ghost)c.globalAlpha=.65;
      if(e.asset==='WOODEN_POT'){
        const [x0,y0,x1,y1]=WOODEN_POT_FRAME;
        const potW=w*WOODEN_POT_DRAW_SCALE,potH=h*WOODEN_POT_DRAW_SCALE;
        const potX=x+(w-potW)/2,potY=y+(h-potH)/2;
        if(image?.complete&&image.naturalWidth){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(image,x0,y0,x1-x0,y1-y0,potX,potY,potW,potH);}
        if(e.miniTree){
          const row=MINI_TREE_ROW[e.miniTree];
          if(row!==undefined){
            const stage=miniTreeStage(e,s);const frame=MINI_TREE_FRAMES[row]?.[stage];const treeImage=this.images.get('MINI_TREES');const baseY=MINI_TREE_BASE_Y[row]?.[stage];
            if(treeImage?.complete&&treeImage.naturalWidth&&frame&&baseY!==undefined){
              const scale=MINI_TREE_SCALE[e.miniTree];const [sx,sy,sx1,sy1]=frame;const dw=(sx1-sx)*scale,dh=(sy1-sy)*scale;
              const rootX=potX+(WOODEN_POT_SOIL_CENTER.x-x0)*potW/(x1-x0),rootY=potY+(WOODEN_POT_SOIL_CENTER.y-y0)*potH/(y1-y0);
              const miniDraw=()=>c.drawImage(treeImage,sx,sy,sx1-sx,sy1-sy,rootX-dw/2,rootY-(baseY-sy)*scale,dw,dh);
              miniDraw();
              const nextStageAt=stage===2?s.clock:e.miniTreeMatureAt!==undefined&&s.clock<e.miniTreeMatureAt?e.miniTreeMatureAt:e.miniTreeReadyAt??s.clock;
              this.timer(c,e,stage===2?'¡Frutos!':formatTime(nextStageAt-s.clock),rootX,rootY-(baseY-sy)*scale-12,C.cream);
            }
          }
        }
        c.restore();return;
      }else if(e.asset==='HOUSE'){
      // Casa: sólo el sprite, anclado en la base del footprint.
      const size:{width:number;height:number;baseInset?:number;anchorX?:number}=ASSETS.HOUSE;
      if(image?.complete&&image.naturalWidth){
        const houseBase=footprint(e);const baseY=houseBase.y+houseBase.h;
        c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
        const houseX=x+w/2-(size.anchorX??size.width/2),houseY=baseY-size.height+(size.baseInset??0);
        c.drawImage(image,houseX,houseY,size.width,size.height);
        // Cocina encendida dentro de la casa: humo suave que sale por la chimenea.
        if(s.fireUntil>s.clock){const k=size.width/HOUSE_SOURCE_WIDTH;this.chimneySmoke(c,houseX+HOUSE_CHIMNEY_TOP_PX.x*k,houseY+HOUSE_CHIMNEY_TOP_PX.y*k,time);}
      }
      c.restore();return;
    }else if(e.asset.startsWith('MINE_')){
      // Tira de 3 fotogramas: se recorta el fotograma del estado y se ancla en la base (y+h).
      const cart=e.cart??'idle';const size:{width:number;height:number;frames?:number;baseInset?:number;topInset?:number}=ASSETS[e.asset];const frames=size.frames??3;const spriteTop=y+h-size.height+(size.baseInset??0);
      // Una mina activa (carrito dentro o lleno) tiembla con cada golpe; la inactiva queda en su posición exacta.
      // Cada mina tiene su propia fase y su propio ritmo (según su id), así no tiemblan todas al unísono.
      const mineSeed=sparkleSeed(e.id);const rateX=0.8+0.4*((mineSeed*7.31)%1),rateY=0.8+0.4*((mineSeed*3.77)%1);
      // Solo tiembla mientras el carrito trabaja dentro; con el carrito lleno afuera, la mina queda quieta.
      const shakeX=cart==='working'?mineJolt(time,MINE_SHAKE_X_MS*rateX,mineSeed,MINE_SHAKE_PX):0;
      const shakeY=cart==='working'?mineJolt(time,MINE_SHAKE_Y_MS*rateY,mineSeed*3.7,MINE_SHAKE_PX):0;
      if(image?.complete&&image.naturalWidth){const fw=image.naturalWidth/frames,fh=image.naturalHeight;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(image,MINE_FRAME[cart]*fw,0,fw,fh,x+w/2-size.width/2+shakeX,spriteTop+shakeY,size.width,size.height);}
      const top=spriteTop+(size.topInset??0)-14;
      if(cart==='full')this.tag(c,'Recoger',x+w/2,top,C.cream);else if(cart==='working'&&e.cartAt!==undefined)this.timer(c,e,formatTime(e.cartAt-s.clock),x+w/2,top,C.cream);
      c.restore();return;
    }else if(FRUIT_TREE_BY_ASSET[e.asset]){
      // Árbol frutal: se dibuja solo su contenido opaco, con la base del tronco en la misma posición que la del T1.
      if (e.stumpUntil !== undefined) {
        const stump = this.images.get('TREE_STUMP');
        const size = ASSETS.TREE_STUMP;
        const baseY = y + h - FRUIT_TREE_BASE_INSET;
        const drawX = x + w / 2 - size.width / 2;
        const drawY = baseY - size.height;
        if (stump?.complete && stump.naturalWidth) {
          c.imageSmoothingEnabled = true;
          c.imageSmoothingQuality = 'high';
          c.drawImage(stump, drawX, drawY, size.width, size.height);
        }
        this.timer(c, e, formatTime(e.stumpUntil - s.clock), drawX + size.width / 2, drawY - 12, C.cream);
      } else {
        const key=e.asset as keyof typeof FRUIT_TREE_FRAMES;const frames=FRUIT_TREE_FRAMES[key];
        const stage=e.fruitTree?fruitTreeStage(e,s):0;const frame=frames[frames.length===1?0:stage]??frames[0];
        if(image?.complete&&image.naturalWidth&&frame){const [fx0,fy0,fx1,fy1]=frame;const sc=FRUIT_TREE_SCALE[key];const dw=(fx1-fx0)*sc,dh=(fy1-fy0)*sc;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(image,fx0,fy0,fx1-fx0,fy1-fy0,x+w/2-dw/2,y+h-FRUIT_TREE_BASE_INSET-dh,dw,dh);}
        if(e.fruitTree&&stage<2)this.timer(c,e,formatTime(((stage===0?e.fruitTreeMatureAt:e.fruitTreeReadyAt)??s.clock)-s.clock),x+w/2,y-8,'#fff3d6');
      }
    }else if(e.asset==='TREE'){
      // Árbol y tocón comparten escala y base; el tocón se coloca donde está su tronco dentro del árbol completo.
      const stumped=e.stumpUntil!==undefined;const sprite=stumped?this.images.get('TREE_STUMP'):image;const size=stumped?ASSETS.TREE_STUMP:ASSETS.TREE;
      const treeLeft=x+w/2-ASSETS.TREE.width/2;const scale=ASSETS.TREE.height/1200;
      const drawX=stumped?treeLeft+TREE_STUMP_OFFSET_PX*scale:treeLeft;
      const baseY=y+h;
      // El tocón se alinea con la base visible del tronco: sus píxeles inferiores coinciden con los del árbol.
      const stumpTop=baseY-ASSETS.TREE.height+(TREE_TRUNK_BOTTOM_ROW-TREE_STUMP_BOTTOM_ROW)*scale;const drawY=stumped?stumpTop:baseY-size.height;
      if(sprite?.complete&&sprite.naturalWidth){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(sprite,drawX,drawY,size.width,size.height);}
      // El contador va justo encima del tocón (caja a 2 px de su borde superior).
      if(stumped)this.timer(c,e,formatTime(e.stumpUntil!-s.clock),drawX+size.width/2,drawY-12,C.cream);else if(e.hits)this.tag(c,`${e.hits}/3`,x+w/2,y-8,C.cream);
      c.restore();return;
    }else if(e.asset==='STAIRS'){c.restore();return;
    }else if(e.asset==='COW'){
      // Vaca: 3 fotogramas que se alternan en secuencia cada 2,5 s (pastando). Cada vaca empieza en un punto distinto del ciclo.
      const size:{width:number;height:number;frames?:number;baseInset?:number;anchorX?:number}=ASSETS.COW;const frames=size.frames??3;
      const eating=cowEating(e,s.clock);const state=eating?1+(Math.floor(time/700)%2):0;
      const baseY=y+h;const spriteTop=baseY-size.height+(size.baseInset??0);
      if(image?.complete&&image.naturalWidth){const fw=image.naturalWidth/frames,fh=image.naturalHeight;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(image,state*fw,0,fw,fh,x+w/2-(size.anchorX??size.width/2),spriteTop,size.width,size.height);}
      if(eating){const start=(e.fedUntil??0)-COW_CYCLE_MS;const p=Math.max(0,Math.min(1,(s.clock-start)/COW_EAT_MS));const bx=x+w/2-20,by=spriteTop+30;c.fillStyle='#1d2a33';c.fillRect(bx-1,by-1,42,7);c.fillStyle='#4aa3df';c.fillRect(bx,by,40*p,5);}
      if((e.milk??0)>0)this.tag(c,`🥛 ${e.milk}`,x+w/2,spriteTop+14,C.cream);
    }else if(e.asset==='PIG'){
      // Cerdo: de pie, echado y de patas arriba durmiendo. Cambia de estado con pausas (de pie más tiempo) y cada cerdo arranca en un punto distinto del ciclo.
      const size:{width:number;height:number;frames?:number;baseInset?:number;anchorX?:number}=ASSETS.PIG;const frames=size.frames??3;
      const durations=[6000,5000,5000];const total=durations.reduce((t,d)=>t+d,0);
      let t=(time+((e.x*37+e.y*11)%total))%total,state=0;for(;state<frames-1;state++){const d=durations[state]??0;if(t<d)break;t-=d;}
      const baseY=y+h;const spriteTop=baseY-size.height+(size.baseInset??0);
      if(image?.complete&&image.naturalWidth){const fw=image.naturalWidth/frames,fh=image.naturalHeight;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(image,state*fw,0,fw,fh,x+w/2-(size.anchorX??size.width/2),spriteTop,size.width,size.height);}
    }else if(e.asset==='CHICKEN_COOP'){
      // Tira de 3 estados: 0, 1 o 2 gallinas en el techo. Se ancla en la base del footprint.
      const size:{width:number;height:number;frames?:number;baseInset?:number;anchorX?:number}=ASSETS[e.asset];const frames=size.frames??3;const state=Math.min(frames-1,Math.max(0,e.chickens??0));
      const baseY=y+h;const spriteTop=baseY-size.height+(size.baseInset??0);
      if(image?.complete&&image.naturalWidth){const fw=image.naturalWidth/frames,fh=image.naturalHeight;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(image,state*fw,0,fw,fh,x+w/2-(size.anchorX??size.width/2),spriteTop,size.width,size.height);}
      if((e.eggs??0)>0)this.tag(c,`🥚 ${e.eggs}`,x+w/2,spriteTop-14,C.cream);
      c.restore();return;
    }else if(e.asset==='CARPENTRY'){
      // Tira de 4 estados: reposo (0) y 3 movimientos (1–3) sólo mientras se fabrica. Mismo tamaño fijo en todos los fotogramas.
      const size:{width:number;height:number;frames?:number;baseInset?:number;anchorX?:number}=ASSETS[e.asset];const frames=size.frames??4;
      const working=e.stationAt!==undefined&&e.stationAt>s.clock;const state=working?1+(Math.floor(time/300)%(frames-1)):0;
      const baseY=y+h;const spriteTop=baseY-size.height+(size.baseInset??0);
      if(image?.complete&&image.naturalWidth){const fw=image.naturalWidth/frames,fh=image.naturalHeight;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
        // Por debajo del sprite: las herramientas que pasan por el borde siguen por encima.
        const k=size.width/fw,ox=x+w/2-(size.anchorX??size.width/2),e0=CARPENTRY_BACK_EDGE;c.fillStyle='#050403';c.fillRect(ox+e0.x0*k,spriteTop+e0.y0*k,(e0.x1-e0.x0)*k,e0.rows*k);c.drawImage(image,state*fw,0,fw,fh,x+w/2-(size.anchorX??size.width/2)+(CARPENTRY_FRAME_SHIFT_PX[state]??0)*(size.width/fw),spriteTop,size.width,size.height);}
      c.restore();return;
    }else if(e.asset==='STONE_STOVE'){
      // Cocina de piedra movible (sin caja de colisión). El fuego ya viene pintado en la boca: se tapa cuando está apagada y se ilumina cuando está encendida.
      const size:{width:number;height:number;baseInset?:number;anchorX?:number}=ASSETS[e.asset];
      const k=size.width/1024;const spriteTop=y+h-size.height+(size.baseInset??0);const ox=x+w/2-(size.anchorX??size.width/2);
      if(image?.complete&&image.naturalWidth){
        c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(image,ox,spriteTop,size.width,size.height);
        const lit=s.fireUntil>s.clock;
        if(!lit){c.fillStyle='rgba(26,17,13,0.94)';c.fillRect(ox+410*k,spriteTop+738*k,135*k,68*k);}
        else{
          this.chimneySmoke(c,ox+600*k,spriteTop+137*k,time);
          this.hearthLight(c,ox+477*k,spriteTop+773*k,k,time);
        }
      }
      if(s.cookAt){if(s.cookAt>s.clock)this.timer(c,e,formatTime(s.cookAt-s.clock),ox+600*k,spriteTop-6,C.cream);else this.tag(c,'¡Lista!',ox+600*k,spriteTop-6,C.cream);}
      c.restore();return;
    }else if(e.asset==='FURNACE'){
      // Horno de 2 estados: puerta cerrada mientras arde (fotograma 1) o abierta apagado (fotograma 2). Anclado en la base, tamaño fijo.
      const size:{width:number;height:number;frames?:number;baseInset?:number;anchorX?:number}=ASSETS[e.asset];const frames=size.frames??2;
      const furnaceUntil=e.furnaceUntil??0,stationAt=e.stationAt??0;const lit=furnaceUntil>s.clock;const state=lit?0:1;
      const baseY=y+h;const spriteTop=baseY-size.height+(size.baseInset??0);const ox=x+w/2-(size.anchorX??size.width/2);
      if(image?.complete&&image.naturalWidth){const fw=image.naturalWidth/frames,fh=image.naturalHeight;const k=size.width/fw;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
        c.drawImage(image,state*fw,0,fw,fh,ox,spriteTop,size.width,size.height);
        if(lit){const elapsed=s.clock-(furnaceUntil-300000),remaining=furnaceUntil-s.clock;this.furnaceSmoke(c,ox,spriteTop,k,time);this.furnaceLight(c,ox,spriteTop,k,time,Math.min(1,elapsed/600,remaining/600));}
        if(lit)this.timer(c,e,formatTime(furnaceUntil-s.clock),ox+317*k,spriteTop+51*k-14,C.cream);
        if(stationAt>s.clock)this.timer(c,e,`🪙 ${formatTime(stationAt-s.clock)}`,ox+317*k,spriteTop+51*k-40,C.cream);}
      c.restore();return;
    }else if(image&&!e.id.startsWith('plot')&&e.asset!=='WINDMILL'){c.drawImage(image,x,y,w,h);c.restore();return;}
    const r=(rx:number,ry:number,rw:number,rh:number,color:string)=>this.rect(c,x+rx,y+ry,rw,rh,color);
    if(e.id.startsWith('plot')){if(image?.complete&&image.naturalWidth){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(image,PLOT_FRAME_PX.x,PLOT_FRAME_PX.y,PLOT_FRAME_PX.w,PLOT_FRAME_PX.h,x,y,w,h);}if(e.watered){c.fillStyle='rgba(30,18,8,0.22)';c.fillRect(x,y,w,h);}
      if(e.crop){this.drawCrop(c,e,s,x,y,w,h,time);const mature=ready(e,s);if(!e.watered)this.text(c,'♦',x+w/2,y-8,'#68adcc',23);else if(!mature)this.timer(c,e,formatTime((e.readyAt??0)-s.clock),x+w/2,y-13,'#fff3d6');}
    } else if(e.asset==='FOUNTAIN'){r(6,70,118,33,'#89988e');r(0,62,130,25,'#b8bdb0');r(12,65,106,16,'#82b8c1');r(52,24,26,47,'#a3aaa0');r(31,23,69,12,'#c8cebc');r(37,20,57,6,'#88c4ce');r(59,0,11,25,'#b8d5c6');r(61,-5,6,15,'#94d3dc');for(let i=0;i<5;i++)r(20+i*20,42+Math.sin(time/350+i)*7,3,10,'#c9ebee');
    } else if(e.asset==='WINDMILL'){
      // Torre y aspa salen de la misma hoja PNG. La torre se ancla a la base (y+h) y el aspa gira alrededor del buje.
      if(image?.complete&&image.naturalWidth){
        const tw=WINDMILL_TOWER_WIDTH_PX,th=WINDMILL_TOWER_HEIGHT_PX;const tx=x+w/2-tw/2,ty=y+h-th;
        const T=WINDMILL_TOWER_RECT,k=th/T.h;
        c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
        c.drawImage(image,T.x,T.y,T.w,T.h,tx,ty,T.w*k,th);
        const hubX=tx+WINDMILL_TOWER_HUB.x*k,hubY=ty+WINDMILL_TOWER_HUB.y*k;
        const B=WINDMILL_BLADES_RECT,bk=WINDMILL_BLADES_SPAN_PX/B.h;
        c.save();c.translate(hubX,hubY);c.rotate((time*2*Math.PI)/WINDMILL_TURN_MS);
        c.drawImage(image,B.x,B.y,B.w,B.h,-WINDMILL_BLADES_HUB.x*bk,-WINDMILL_BLADES_HUB.y*bk,B.w*bk,B.h*bk);
        c.restore();
      }
      if(s.millAt){if(s.millAt>s.clock)this.timer(c,e,formatTime(s.millAt-s.clock),x+w/2,y-15,C.cream);else this.tag(c,'¡Listo!',x+w/2,y-15,C.cream);}
    } else if(e.asset==='DOOR'&&e.id==='market'){
      // Mercado: edificio fijo de la plaza, anclado a su base (y+h).
      const mk=this.images.get('MERCADO_EXTERIOR');
      if(mk?.complete&&mk.naturalWidth){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(mk,MERCADO_EXTERIOR_CROP.x,MERCADO_EXTERIOR_CROP.y,MERCADO_EXTERIOR_CROP.w,MERCADO_EXTERIOR_CROP.h,x,y,w,h);}
      c.restore();return;
    } else if(e.asset==='DOOR'&&e.id==='exit'&&s.scene==='MARKET_INTERIOR'){
      // La salida del mercado es la abertura inferior de la imagen: no se dibuja nada encima.
      c.restore();return;
    } else if(e.asset==='DOOR'&&e.id==='exit'&&s.scene==='HOUSE_INTERIOR'){
      // Salida de la casa: alfombra en el suelo; la flecha aparece sólo al acercarse. Sin texto flotante.
      r(8,80,64,18,'#9c3b32');r(11,83,58,12,'#d8a25a');r(14,86,52,6,'#9c3b32');
      if(Math.hypot(s.player.x-(x+w/2),s.player.y-(y+h/2))<110){r(36,46,8,14,'#f3e3b0');r(32,60,16,3,'#f3e3b0');r(34,63,12,3,'#f3e3b0');r(36,66,8,3,'#f3e3b0');}
      c.restore();return;
    } else if(e.asset==='DOOR'){r(0,15,w,h-15,'#b4a37c');r(0,3,w,18,'#7d8b6b');r(8,24,w-16,h-24,'#d7c89e');r(w/2-18,h-54,36,54,'#7b7355');r(w/2-12,h-47,24,47,'#9a8962');r(w/2+6,h-30,4,5,'#ead19a');if(e.id!=='exit'){r(8,35,w-16,24,'#eee2b9');this.text(c,e.id==='pets'?'ANIMALES':e.id==='market'?'MERCADO':'BANCO',x+w/2,y+51,C.dark,10);}
    }
    if(!e.id.startsWith('plot')){this.text(c,e.label,x+w/2,base+19,C.dark,12);this.text(c,`${w} × ${h} px`,x+w/2,base+31,'#53624790',9);}c.restore();
  }
  /** Luz de fuego dentro de la rejilla: halo rojo con núcleo amarillo que parpadea. `power` (0–1) sube al encender y baja al apagar. */
  /** Luz del horno sin sprite: una elipse profunda que cubre ~80% de la rejilla (318,433 · 128×96 px del sprite) y un núcleo nítido. */
  private furnaceLight(c:CanvasRenderingContext2D,ox:number,top:number,k:number,time:number,power:number){
    const cx=ox+318*k,cy=top+433*k;
    const flick=0.8+0.12*Math.sin(time/85)+0.08*Math.sin(time/31+1.3);
    const a=Math.max(0,Math.min(1,power*flick));if(a<=0)return;
    const rx=64*k*(0.97+0.03*flick),ry=48*k*(0.97+0.03*flick);
    c.save();c.globalCompositeOperation='lighter';
    // Capa profunda: rojo-naranja que llena el hueco de la rejilla y se apaga hacia los bordes.
    c.save();c.translate(cx,cy);c.scale(1,ry/rx);
    let g=c.createRadialGradient(0,0,0,0,0,rx);
    g.addColorStop(0,`rgba(255,120,40,${0.85*a})`);g.addColorStop(0.5,`rgba(230,55,18,${0.6*a})`);g.addColorStop(0.8,`rgba(140,20,8,${0.3*a})`);g.addColorStop(1,'rgba(90,10,5,0)');
    c.fillStyle=g;c.fillRect(-rx,-rx,2*rx,2*rx);c.restore();
    // Núcleo nítido: llama amarilla con borde definido.
    const r2=rx*0.6;c.save();c.translate(cx,cy);c.scale(1,ry/rx);
    g=c.createRadialGradient(0,0,0,0,0,r2);
    g.addColorStop(0,`rgba(255,252,210,${a})`);g.addColorStop(0.4,`rgba(255,220,100,${0.95*a})`);g.addColorStop(0.75,`rgba(255,130,30,${0.6*a})`);g.addColorStop(1,'rgba(255,90,20,0)');
    c.fillStyle=g;c.fillRect(-r2,-r2,2*r2,2*r2);c.restore();
    c.restore();
  }
  /** Humo: hilos finos y ondulados que suben desde la chimenea y se desvanecen. */
  /** Humo fino de cigarrillo: volutas que nacen en la chimenea, suben, se ensanchan y se desvanecen. */
  private chimneySmoke(c:CanvasRenderingContext2D,cx:number,cy:number,time:number){
    const life=5200,wisps=3,maxRise=40;c.save();c.lineCap='round';c.lineJoin='round';
    for(let i=0;i<wisps;i++){
      const p=((time+i*life/wisps)%life)/life;
      const alpha=0.4*Math.min(1,p/0.12)*(1-p);
      if(alpha<=0.01)continue;
      const rise=p*maxRise,amp=1+p*5,phase=i*2.1+time/900;
      c.strokeStyle=`rgba(222,222,228,${alpha.toFixed(3)})`;c.lineWidth=0.7+p*1.8;
      c.beginPath();
      for(let j=0;j<=10;j++){
        const q=j/10;const sx=cx+Math.sin(q*3.2+phase)*amp*q;const sy=cy-rise*q;
        if(j)c.lineTo(sx,sy);else c.moveTo(sx,sy);
      }
      c.stroke();
      // Pequeña nube difusa en la punta de la voluta.
      c.fillStyle=`rgba(226,226,232,${(0.1*(1-p)).toFixed(3)})`;
      c.beginPath();c.arc(cx+Math.sin(phase+3.2)*amp,cy-rise,1.5+p*4,0,Math.PI*2);c.fill();
    }
    c.restore();
  }
  private furnaceSmoke(c:CanvasRenderingContext2D,ox:number,top:number,k:number,time:number){
    const cx=ox+317*k,cy=top+54*k,life=2.8;c.lineCap='round';c.strokeStyle='#8e8e94';c.lineWidth=0.5;
    for(let i=0;i<3;i++){const t0=(time/1000+i*0.9)%life;c.globalAlpha=0.55*(1-t0/life);c.beginPath();
      for(let j=0;j<=10;j++){const a=t0-j*0.12;if(a<0)break;const x=cx+Math.sin(a*2.4+i*2)*(1.2+a*2.2);const y=cy-a*16;if(j)c.lineTo(x,y);else c.moveTo(x,y);}
      c.stroke();}
    c.globalAlpha=1;
  }
  /** Cultivo de su hoja: recorte de la fila del tipo y columna de fase, con la base en el centro de la parcela. */
  private drawCrop(c:CanvasRenderingContext2D,e:Entity,s:GameState,x:number,y:number,w:number,h:number,time:number){
    if(!e.crop)return;
    const sheet=CROP_SHEET_BY_TYPE[e.crop];if(!sheet)return;
    const img=this.images.get(sheet);if(!img?.complete||!img.naturalWidth)return;
    const row=CROP_ROW[e.crop];if(row===undefined)return;
    const stage=cropStage(e,s);
    const frames=sheet==='CULTIVOS'?CROP_FRAMES:sheet==='CULTIVOS_2'?CROP_FRAMES_2:CROP_FRAMES_3;
    const baseYs=sheet==='CULTIVOS'?CROP_BASE_Y:sheet==='CULTIVOS_2'?CROP_BASE_Y_2:CROP_BASE_Y_3;
    const sheetScale=sheet==='CULTIVOS'?CROP_SCALE:sheet==='CULTIVOS_2'?CROP_SCALE_2:CROP_SCALE_3;
    const phaseScale=e.crop==='strawberry'&&stage===2?CROP_STRAWBERRY_HARVEST_SCALE:1;
    const sheetPhaseScale=sheet==='CULTIVOS_3'?CROP_PHASE_SCALE_3[stage]:1;
    const typeScale=e.crop==='sugar_cane'?CROP_SUGAR_CANE_SCALE:1;
    const scale=sheetScale*phaseScale*sheetPhaseScale*typeScale;
    const frame=frames[row]?.[stage];const baseY=baseYs[row]?.[stage];if(!frame||baseY===undefined)return;
    const [x0,y0,x1,y1]=frame;const dw=(x1-x0)*scale,dh=(y1-y0)*scale;
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    // Ancla la base del tallo/raíz (no los frutos colgantes) en el centro geométrico de la parcela.
    const ax=x+w/2,ay=y+h/2;
    const dx=ax-dw/2,dy=ay+CROP_DRAW_OFFSET_Y-(baseY-y0)*scale;
    c.drawImage(img,x0,y0,x1-x0,y1-y0,dx,dy,dw,dh);
    if(stage===2)drawSparkles(c,e,time,x,y,w,h);
  }
  /** Luz de la boca de la cocina encendida: halo rojo-naranja con núcleo amarillo que parpadea. Radios medidos en píxeles de la fuente y escalados. */
  private hearthLight(c:CanvasRenderingContext2D,cx:number,cy:number,k:number,time:number){
    const flick=0.85+0.1*Math.sin(time/85)+0.05*Math.sin(time/31+1.3);
    const rx=110*k*flick,ry=80*k*flick;
    c.save();c.globalCompositeOperation='lighter';
    c.save();c.translate(cx,cy);c.scale(1,ry/rx);
    let g=c.createRadialGradient(0,0,0,0,0,rx);
    g.addColorStop(0,'rgba(255,120,40,0.85)');g.addColorStop(0.5,'rgba(230,55,18,0.55)');g.addColorStop(1,'rgba(90,10,5,0)');
    c.fillStyle=g;c.fillRect(-rx,-rx,2*rx,2*rx);c.restore();
    const r2=rx*0.55;c.save();c.translate(cx,cy);c.scale(1,ry/rx);
    g=c.createRadialGradient(0,0,0,0,0,r2);
    g.addColorStop(0,'rgba(255,252,210,1)');g.addColorStop(0.4,'rgba(255,220,100,0.95)');g.addColorStop(1,'rgba(255,90,20,0)');
    c.fillStyle=g;c.fillRect(-r2,-r2,2*r2,2*r2);c.restore();
    c.restore();
  }
  /** Entidad bajo el cursor; los relojes sólo se dibujan para ella. */
  hoverId:string|null=null;
  /** Reloj de cuenta atrás: sólo aparece al pasar el cursor por encima de su elemento. */
  timer(c:CanvasRenderingContext2D,e:Entity,text:string,x:number,y:number,color:string){if(this.hoverId===e.id)this.tag(c,text,x,y,color);}
  tag(c:CanvasRenderingContext2D,text:string,x:number,y:number,color:string,size=11){c.font=`600 ${size}px "DM Sans",sans-serif`;const w=Math.max(size+12,c.measureText(text).width+16);this.rect(c,x-w/2,y-size,w,size+10,'#354833');this.rect(c,x-w/2+2,y-size-2,w-4,size+8,color);this.text(c,text,x,y+1,C.dark,size);}
  /** Plaza pública de Sunville (2400×1800): hierba, caminos cruzados, plaza central y jardines. */
  drawPlaza(c:CanvasRenderingContext2D,time:number){
    const W=2400,H=1800;this.rect(c,0,0,W,H,C.grass);
    for(let i=0;i<320;i++){const x=(i*397)%W,y=(i*211)%H;this.rect(c,x,y,3,3,i%5===0?'#c0ca8270':'#71945955');}
    this.rect(c,60,840,2280,96,'#b9b48f');this.rect(c,64,844,2272,88,'#d6d0ad');
    this.rect(c,1160,60,80,1680,'#b9b48f');this.rect(c,1164,64,72,1672,'#d6d0ad');
    this.rect(c,1000,740,400,300,'#b9b48f');this.rect(c,1006,746,388,288,'#e3d5b0');
    for(let i=0;i<10;i++)this.rect(c,1006+i*40,746,2,288,'#b79c7235');
    const gardens:[number,number][]=[[480,560],[1620,560],[480,1480],[1620,1480],[860,1400],[1340,1400]];
    for(const [x,y] of gardens){this.rect(c,x,y,120,50,'#6e4e35');for(let i=0;i<8;i++)this.rect(c,x+8+i*13,y+8+(i%2)*12+Math.round(Math.sin(time/500+i)),5,5,i%3?'#df6753':'#f4c968');}
    this.rect(c,60,60,2280,8,C.edge);this.rect(c,60,1732,2280,8,C.edge);this.rect(c,60,60,8,1680,C.edge);this.rect(c,2332,60,8,1680,C.edge);
  }
  private drawBirds(c:CanvasRenderingContext2D,birds:BirdView[]){
    for(const bird of birds)for(const px of birdPixels(bird)){c.fillStyle=px.color;c.fillRect(px.x,px.y,BIRD_PIXEL,BIRD_PIXEL);}
  }
  private drawMarketCounterFront(c:CanvasRenderingContext2D,front:typeof MERCADO_COUNTER_FRONTS[number],x0:number,y0:number){
    const img=this.images.get('MERCADO_INTERIOR');if(!img?.complete||!img.naturalWidth)return;
    const k=MERCADO_INTERIOR_WIDTH_PX/MERCADO_INTERIOR_NATURAL.w;
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    c.drawImage(img,front.x,front.y,front.w,front.h,x0+front.x*k,y0+front.y*k,front.w*k,front.h*k);
  }

  draw(c:CanvasRenderingContext2D,s:GameState,time:number,ghost:Entity|null,debug:boolean,avatarFrames:Map<string,AvatarFrame>=new Map(),playerAction:PlayerAction|null=null,particles:ActionParticle[]=[],birds:BirdView[]=[]){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    const b=bounds(s.scene);this.rect(c,-3000,-3000,6000,6000,C.sky);
    for(let i=0;i<9;i++){const cx=((i*239+time/80)%1600)-240,cy=85+(i%3)*235;c.globalAlpha=.36;this.rect(c,cx,cy,110,24,'#fff');this.rect(c,cx+22,cy-17,65,22,'#fff');this.rect(c,cx+42,cy-28,30,18,'#fff');c.globalAlpha=1;}
    const inside=s.scene.endsWith('INTERIOR');const roomArt=s.scene==='HOUSE_INTERIOR'?'INTERIOR_CASA_ESCALERA':s.scene==='HOUSE_UPPER_INTERIOR'?'INTERIOR_CASA_PISO2':s.scene==='MARKET_INTERIOR'?'MERCADO_INTERIOR':null;const roomImage=roomArt?this.images.get(roomArt):undefined;if(!roomArt){this.rect(c,b.x+8,b.y+18,b.w,b.h+15,'#9fbec063');this.rect(c,b.x,b.y+25,b.w,b.h+20,'#817457');this.rect(c,b.x,b.y+14,b.w,b.h+18,'#a18b61');this.rect(c,b.x,b.y,b.w,b.h,inside?'#d2bd91':C.grass);this.rect(c,b.x,b.y+b.h-10,b.w,10,inside?'#a58c67':C.edge);}
    if(roomArt&&roomImage?.complete&&roomImage.naturalWidth){const size:{width:number;height:number;topInset?:number}=ASSETS[roomArt];c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(roomImage,b.x+b.w/2-size.width/2,b.y-(size.topInset??0),size.width,size.height);}
    else if(inside){this.rect(c,b.x,b.y-70,b.w,78,'#9a947b');this.rect(c,b.x+8,b.y-63,b.w-16,63,'#e3d5b0');for(let i=0;i<12;i++)this.rect(c,b.x+i*65,b.y,2,b.h,'#b79c7235');this.rect(c,395,440,310,112,'#b6756370');this.rect(c,408,451,284,88,'#d6a08470');if(s.scene==='MARKET_INTERIOR')for(const x of [240,490,730]){this.rect(c,x,398,120,32,'#9f7b55');this.rect(c,x-5,388,130,14,'#c5a376');}}
    else{for(let i=0;i<190;i++){const x=b.x+16+(i*137%(b.w-32)),y=b.y+17+(i*83%(b.h-34));this.rect(c,x,y,3,3,i%4===0?'#c0ca8270':'#71945955');if(i%19===0){this.rect(c,x,y-4,3,4,'#ece0a1');this.rect(c,x+3,y,3,3,'#c29c73');}}
      if(s.scene==='SPECK_EXTERIOR'){this.rect(c,475,380,40,85,'#c3ba8290');this.rect(c,490,552,187,35,'#c3ba8270');}else{this.rect(c,350,360,390,230,'#c9c5a0');this.rect(c,370,377,350,195,'#d6d0ad');}}
    if(s.scene==='SUNVILLE')this.drawPlaza(c,time);
    type Row={baseY:number;e?:Entity;p?:RemotePlayer;self?:boolean;counter?:typeof MERCADO_COUNTER_FRONTS[number]};
    // Las parcelas son suelo: se dibujan antes que todo lo ordenado por base, así el personaje siempre camina por encima.
    for(const e of plotsInDrawOrder(sceneEntities(s)))this.drawEntity(c,e,s,time);
    const list:Row[]=sceneEntities(s).filter(e=>!e.id.startsWith('plot')).map(e=>({baseY:e.y+e.h,e}));
    for(const p of s.remotePlayers)list.push({baseY:p.y,p});
    list.push({baseY:s.player.y,self:true});list.sort((a,b)=>a.baseY-b.baseY);
    if(s.scene==='MARKET_INTERIOR'){
      const y0=b.y-MERCADO_INTERIOR_TOP_INSET_PX,k=MERCADO_INTERIOR_WIDTH_PX/MERCADO_INTERIOR_NATURAL.w;
      for(const counter of MERCADO_COUNTER_FRONTS)list.push({baseY:y0+(counter.y+counter.h)*k,counter});
      list.sort((a,b)=>a.baseY-b.baseY);
    }
    for(const row of list) {
      if(row.counter)this.drawMarketCounterFront(c,row.counter,b.x+b.w/2-MERCADO_INTERIOR_WIDTH_PX/2,b.y-MERCADO_INTERIOR_TOP_INSET_PX);
      else if(row.e){this.drawEntity(c,row.e,s,time);if(debug&&row.e.solid){const f=footprint(row.e);c.strokeStyle='#ff6378';c.strokeRect(f.x,f.y,f.w,f.h);}}
      else if(row.p){this.avatar(c,row.p.x,row.p.y,row.p.avatar,avatarFrames.get(`remote:${row.p.id}`)??IDLE_FRAME);this.tag(c,row.p.name,row.p.x,row.p.y-58,C.cream,11);}
      else {
        const avatar=s.avatar??{gender:'boy',skinColor:'default',outfitStyle:'overalls',outfitColor:'#d88b3b',hairStyle:'short',hairColor:'#55382b'};
        const frame=avatarFrames.get('player')??IDLE_FRAME;
        const progress=playerAction?Math.max(0,Math.min(1,(time-playerAction.startedAt)/playerAction.duration)):1;
        if(playerAction&&progress<1){
          const dx=playerAction.targetX-s.player.x,dy=playerAction.targetY-s.player.y,length=Math.hypot(dx,dy)||1;
          const bounce=Math.sin(progress*Math.PI)*3.5;
          const playerX=s.player.x+dx/length*bounce,playerY=s.player.y+dy/length*bounce;
          this.avatar(c,playerX,playerY,avatar,{...frame,frameCol:0});
        }else this.avatar(c,s.player.x,s.player.y,avatar,frame);
      }
    }
    this.drawBirds(c,birds);
    this.drawActionParticles(c,time,particles);
    if(ghost)this.drawEntity(c,ghost,s,time,true);
  }
}

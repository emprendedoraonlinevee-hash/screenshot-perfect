import { Renderer } from './renderer';
import { action, advanceAfterPlacement, canEdit, canPlace, consume, entity, ITEMS, type AvatarFrame, type Item, magneticSnap, mapSize, movePlayer, note, PLACEABLE, sceneEntities, toggleSelection, updateTime, type Entity, type GameState } from './model';
import { ASSETS } from '../config/assets';
/** Punto del mundo que queda en el centro de la vista en escenas fijas. */
const VIEW_CENTER = { x: 550, y: 440 };
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export class GameEngine {
  renderer=new Renderer(); keys=new Set<string>(); target:{x:number;y:number}|null=null; ghost:Entity|null=null; ghostItem: keyof typeof PLACEABLE | null=null; carried:Entity|null=null; mouse={x:550,y:450}; private cameraState={x:0,y:0,zoom:1.6}; origin={x:VIEW_CENTER.x,y:VIEW_CENTER.y}; followScene:string|null=null; private cameraScene:string|null=null; baseScale=1; width=1100; height=850; frame=0; last=0; uiTime=0; fps=60; frames=0; fpsAt=0; debug=false; stopped=false; pan:{x:number;y:number}|null=null; pointers=new Map<number,{x:number;y:number}>(); pinch=0; avatarFrames=new Map<string,AvatarFrame>(); private avatarAnimation=new Map<string,{x:number;y:number;frameRow:AvatarFrame['frameRow'];frameCol:AvatarFrame['frameCol'];frameAt:number;moving:boolean}>();
  get camera(){return this.cameraState;}
  set camera(next:{x:number;y:number;zoom:number}){this.cameraState={...next,zoom:1.6};}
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
  resize(){const r=this.canvas.getBoundingClientRect();const dpr=Math.min(window.devicePixelRatio||1,2);this.width=r.width;this.height=r.height;this.canvas.width=r.width*dpr;this.canvas.height=r.height*dpr;this.baseScale=Math.min(r.width/1100,r.height/850);}
  world(clientX:number,clientY:number){const r=this.canvas.getBoundingClientRect();const z=this.baseScale*this.camera.zoom;return{x:(clientX-r.left-this.width/2-this.camera.x)/z+this.origin.x,y:(clientY-r.top-this.height/2-this.camera.y)/z+this.origin.y};}
  screen(x:number,y:number){const z=this.baseScale*this.camera.zoom;return{x:(x-this.origin.x)*z+this.width/2+this.camera.x,y:(y-this.origin.y)*z+this.height/2+this.camera.y};}
  zoom(next:number,px=this.width/2,py=this.height/2){next=Math.max(.8,Math.min(2.6,next));const k=next/this.camera.zoom;this.camera.x=px-this.width/2-(px-this.width/2-this.camera.x)*k;this.camera.y=py-this.height/2-(py-this.height/2-this.camera.y)*k;this.camera.zoom=next;}
  /** Sigue suavemente al jugador en mapas grandes y mantiene la vista dentro de los límites. */
  updateCamera(dt:number){
    const s=this.state;const m=mapSize(s.scene);
    if(this.cameraScene!==s.scene){this.cameraScene=s.scene;this.camera.zoom=1.6;this.camera.x=0;this.camera.y=0;}
    if(!m.follow){this.origin={x:VIEW_CENTER.x,y:VIEW_CENTER.y};this.followScene=null;return;}
    const z=this.baseScale*this.camera.zoom;const halfW=this.width/2/z,halfH=this.height/2/z;
    const loX=Math.min(halfW,m.w/2),hiX=Math.max(m.w-halfW,m.w/2),loY=Math.min(halfH,m.h/2),hiY=Math.max(m.h-halfH,m.h/2);
    const target={x:clamp(s.player.x,loX,hiX),y:clamp(s.player.y,loY,hiY)};
    if(this.followScene!==s.scene){this.followScene=s.scene;this.origin={...target};}
    else{const k=Math.min(1,dt*6);this.origin={x:this.origin.x+(target.x-this.origin.x)*k,y:this.origin.y+(target.y-this.origin.y)*k};}
    const cx=clamp(this.origin.x-this.camera.x/z,loX,hiX),cy=clamp(this.origin.y-this.camera.y/z,loY,hiY);
    this.camera.x=(this.origin.x-cx)*z;this.camera.y=(this.origin.y-cy)*z;
  }
  findNear():Entity|null {return sceneEntities(this.state).filter(e=>!e.movable).find(e=>Math.hypot(e.x+e.w/2-this.state.player.x,e.y+e.h-this.state.player.y)<=50)??null;}
  goTo(e:Entity){this.target={x:e.x+e.w/2,y:e.y+e.h+38};}
  /** Clic o tecla 1–5: repetir el mismo ítem lo suelta (la Mano se mantiene). */
  select(item:Item|null){this.ghost=null;this.ghostItem=null;this.carried=null;toggleSelection(this.state,item);this.changed();}
  cancel(){this.ghost=null;this.ghostItem=null;this.carried=null;this.state.selected=null;this.changed();}
  click(x:number,y:number){const s=this.state;if(!s.avatar)return;
    if(this.ghost){const test={...this.ghost,x:x-this.ghost.w/2,y:y-this.ghost.h};Object.assign(test,magneticSnap(test,s.entities));if(!canPlace(s,test)){note(s,'La base debe estar dentro de la isla y no chocar con otro objeto.');this.changed();return;}if(this.carried)Object.assign(this.carried,{x:test.x,y:test.y});else if(this.ghostItem&&consume(s,this.ghostItem)){s.entities.push(test);}this.ghost=null;this.ghostItem=null;this.carried=null;advanceAfterPlacement(s);note(s,'Objeto colocado en tu Speck.');this.changed();return;}
    const item=s.selected;const asset=item?PLACEABLE[item]:null;
    if(asset&&s.scene==='SPECK_EXTERIOR'){const a=ASSETS[asset];const e=entity(`${item}-${s.clock}`,asset,ITEMS[item!].name,x-a.width/2,y-a.height,a.width,a.height,a.width-14,24,true);this.ghost=e;this.ghostItem=item as keyof typeof PLACEABLE;this.changed();return;}
    const hit=sceneEntities(s).sort((a,b)=>(b.y+b.h)-(a.y+a.h)).find(e=>x>=e.x&&x<=e.x+e.w&&y>=e.y&&y<=e.y+e.h);
    if(hit){if(item==='hand'&&hit.movable&&canEdit(s)){this.carried=hit;this.ghost={...hit};note(s,'Mueve el objeto y haz clic para colocarlo. Esc para cancelar.');}else if(hit.movable||hit.id==='stove'){note(s,action(s,hit));if(hit.id==='stove'&&item!=='wood')this.interact(hit);}else if(Math.hypot(hit.x+hit.w/2-s.player.x,hit.y+hit.h-s.player.y)<=50)this.interact(hit);else this.goTo(hit);this.changed();return;}
    this.target={x,y};
  }
  start(){this.resize();this.stopped=false;this.last=performance.now();this.fpsAt=this.last;const loop=(now:number)=>{if(this.stopped)return;const dt=Math.min((now-this.last)/1000,.05);this.last=now;const s=this.state;updateTime(s,Date.now());let dx=0,dy=0;
      if(s.avatar){if(this.keys.has('w')||this.keys.has('arrowup'))dy--;if(this.keys.has('s')||this.keys.has('arrowdown'))dy++;if(this.keys.has('a')||this.keys.has('arrowleft'))dx--;if(this.keys.has('d')||this.keys.has('arrowright'))dx++;if(dx||dy)this.target=null;else if(this.target){const tx=this.target.x-s.player.x,ty=this.target.y-s.player.y,d=Math.hypot(tx,ty);if(d<5)this.target=null;else{dx=tx/d;dy=ty/d;}}const len=Math.hypot(dx,dy)||1;movePlayer(s,dx/len*150*dt,dy/len*150*dt);}
      this.avatarFrames.set('player',this.updateAvatarAnimation('player',s.player.x,s.player.y,now));
      for(const player of s.remotePlayers)this.avatarFrames.set(`remote:${player.id}`,this.updateAvatarAnimation(`remote:${player.id}`,player.x,player.y,now));
      if(this.ghost){this.ghost.x=this.mouse.x-this.ghost.w/2;this.ghost.y=this.mouse.y-this.ghost.h;Object.assign(this.ghost,magneticSnap(this.ghost,s.entities));}
      this.updateCamera(dt);
      const c=this.canvas.getContext('2d');if(c){const dpr=Math.min(window.devicePixelRatio||1,2);c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,this.width,this.height);c.translate(this.width/2+this.camera.x,this.height/2+this.camera.y);const z=this.baseScale*this.camera.zoom;c.scale(z,z);c.translate(-this.origin.x,-this.origin.y);this.renderer.draw(c,s,now,this.ghost,this.debug,this.avatarFrames);}
      this.frames++;if(now-this.fpsAt>=1000){this.fps=Math.round(this.frames*1000/(now-this.fpsAt));this.frames=0;this.fpsAt=now;}if(now-this.uiTime>250){this.uiTime=now;this.changed();}this.frame=requestAnimationFrame(loop);
    };this.frame=requestAnimationFrame(loop);
  }
  stop(){this.stopped=true;cancelAnimationFrame(this.frame);}
}

import { createServerFn } from '@tanstack/react-start';
import { getCookie, setCookie, setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
const cookieName = 'sunville-save';
async function saveKey(create=false) {
  let token=getCookie(cookieName);
  if(!token && create){token=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');setCookie(cookieName,token,{httpOnly:true,secure:true,sameSite:'none',path:'/',maxAge:31536000});}
  if(!token || !/^[a-f0-9]{64}$/.test(token))throw new Error('Partida no identificada. Recarga para continuar.');
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
  return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
}
export const loadGame = createServerFn({method:'POST'}).handler(async()=>{
  setResponseHeader('Cache-Control','no-store');const key=await saveKey(true);
  const {supabaseAdmin}=await import('../integrations/supabase/client.server');
  const {data,error}=await supabaseAdmin.from('game_saves').select('state').eq('save_key',key).maybeSingle();if(error)throw new Error('No se pudo recuperar la partida.');return data?.state??null;
});
export const saveGame = createServerFn({method:'POST'}).inputValidator((input:unknown)=>z.object({state:z.string().max(100000)}).parse(input)).handler(async({data})=>{
  setResponseHeader('Cache-Control','no-store');const key=await saveKey();const parsed=JSON.parse(data.state);if(parsed.version!==1 || !Array.isArray(parsed.entities)||parsed.entities.length>300)throw new Error('Partida no válida.');
  const {supabaseAdmin}=await import('../integrations/supabase/client.server');
  const {error}=await supabaseAdmin.from('game_saves').upsert({save_key:key,state:parsed,updated_at:new Date().toISOString()});if(error)throw new Error('No se pudo guardar la partida.');return {saved:true};
});

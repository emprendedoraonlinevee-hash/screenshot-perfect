import { ClientOnly, createFileRoute } from '@tanstack/react-router';
import LoadingScreen from '../components/LoadingScreen';
import SunvilleGame from '../components/SunvilleGame';
export const Route = createFileRoute('/')({
  head:()=>({meta:[{title:'Sunville · Tu pequeña gran aventura'},{name:'description',content:'Cultiva, construye y descubre tu propio rincón del mundo. Una acogedora aventura de granja en Canvas.'},{property:'og:title',content:'Sunville · Tu pequeña gran aventura'},{property:'og:description',content:'Un pequeño mundo. Infinitas posibilidades. Crea tu avatar y descubre Sunville.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
  component:Index,
});
function Index(){return <ClientOnly fallback={<LoadingScreen percentage={0} complete={false}/>}><SunvilleGame/></ClientOnly>;}

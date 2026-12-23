import React,{useEffect,useRef,useState} from 'react';
import {AlertCircle,Loader2} from 'lucide-react';
export type GoogleMapLayerType='roadmap'|'satellite'|'hybrid'|'terrain';
declare global { interface Window { google?: any; } }
const KEY=(import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
let loader:Promise<void>|null=null;
function loadGoogle():Promise<void>{
 if(window.google?.maps) return Promise.resolve();
 if(!KEY) return Promise.reject(new Error('Add VITE_GOOGLE_MAPS_API_KEY to enable Google Maps.'));
 if(!loader) loader=new Promise((resolve,reject)=>{
  const old=document.querySelector<HTMLScriptElement>('script[data-thrive-google-maps]');
  if(old){old.addEventListener('load',()=>resolve(),{once:true});old.addEventListener('error',()=>reject(new Error('Google Maps could not load.')),{once:true});return;}
  const script=document.createElement('script');script.dataset.thriveGoogleMaps='true';script.src=`https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY)}&v=weekly`;script.async=true;script.defer=true;script.onload=()=>resolve();script.onerror=()=>reject(new Error('Google Maps could not load. Check the API key and enabled Maps JavaScript API.'));document.head.appendChild(script);
 });
 return loader;
}
export const GoogleRouteMap:React.FC<{route:[number,number][];layer:GoogleMapLayerType;onLayerChange:(v:GoogleMapLayerType)=>void;height?:number}> = ({route,layer,onLayerChange,height=340})=>{
 const node=useRef<HTMLDivElement>(null);const map=useRef<any>(null);const line=useRef<any>(null);const markers=useRef<any[]>([]);const [error,setError]=useState('');const [loading,setLoading]=useState(true);
 useEffect(()=>{let live=true;loadGoogle().then(()=>{if(!live||!node.current)return;const center=route.length?{lat:route[0][0],lng:route[0][1]}:{lat:12.9716,lng:77.5946};map.current=new window.google.maps.Map(node.current,{center,zoom:route.length?16:12,mapTypeId:layer,fullscreenControl:true,streetViewControl:false,mapTypeControl:true,gestureHandling:'greedy'});line.current=new window.google.maps.Polyline({map:map.current,path:[],strokeColor:'#6B4EFF',strokeOpacity:.95,strokeWeight:5});setLoading(false);}).catch(e=>{if(live){setError(e instanceof Error?e.message:'Google Maps unavailable');setLoading(false);}});return()=>{live=false;markers.current.forEach(m=>m.setMap(null));line.current?.setMap(null);};},[]);
 useEffect(()=>{if(!map.current||!window.google?.maps)return;map.current.setMapTypeId(layer);},[layer]);
 useEffect(()=>{if(!map.current||!window.google?.maps)return;line.current?.setPath(route.map(([lat,lng])=>({lat,lng})));markers.current.forEach(m=>m.setMap(null));markers.current=[];if(route.length){const bounds=new window.google.maps.LatLngBounds();route.forEach((p,i)=>{const pos={lat:p[0],lng:p[1]};bounds.extend(pos);if(i===0||i===route.length-1||i%Math.max(1,Math.round(route.length/5))===0)markers.current.push(new window.google.maps.Marker({position:pos,map:map.current,label:i===0?'S':i===route.length-1?'':'•',title:i===0?'Start':i===route.length-1?'Current position':'Route point'}));});map.current.fitBounds(bounds,40);}},[route]);
 if(error)return <div className="flex min-h-[300px] flex-col items-center justify-center gap-2 bg-[#F8F5FF] p-5 text-center"><AlertCircle className="h-6 w-6 text-amber-600"/><p className="text-sm font-semibold text-[#4B3B70]">Google Maps unavailable</p><p className="max-w-md text-xs text-[#7C729B]">{error}</p><p className="text-[11px] text-[#8A80A4]">The Leaflet route map remains available as a fallback.</p></div>;
 return <div className="relative" style={{height}}><div ref={node} className="h-full w-full"/>{loading&&<div className="absolute inset-0 flex items-center justify-center bg-[#F8F5FF]/90 text-xs text-[#6E648C]"><Loader2 className="mr-2 h-4 w-4 animate-spin"/>Loading Google Maps…</div>}<div className="absolute bottom-3 left-3 z-10 flex gap-1 rounded-xl bg-white/95 p-1 shadow">{(['roadmap','satellite','hybrid','terrain'] as const).map(v=><button key={v} onClick={()=>onLayerChange(v)} className={`rounded-lg px-2 py-1 text-[10px] font-semibold capitalize ${layer===v?'bg-[#6B4EFF] text-white':'text-[#5B507A] hover:bg-[#F3EEFF]'}`}>{v}</button>)}</div></div>;
};

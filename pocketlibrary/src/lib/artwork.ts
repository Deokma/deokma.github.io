import fs from 'node:fs';
import path from 'node:path';
import entries from '../../data/artwork.json';
export type Artwork={id:string;title:string;asset:string;fallback:string|null;source:string;author:string;license:string|null;licenseUrl:string|null;kind:'cover'|'screenshot';remote:boolean;provider:string};
const local:Artwork[]=entries.filter(e=>fs.existsSync(path.resolve('public/artwork',e.id+'.'+e.extension))).map(e=>({...e,asset:'artwork/'+e.id+'.'+e.extension,source:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(e.file.replaceAll(' ','_')),kind:'screenshot',fallback:null,remote:false,provider:'Wikimedia Commons'}));
const refs=path.resolve('data/image-refs.json');
const allowed=(url:string)=>/^https:\/\/raw\.githubusercontent\.com\/(?:PortsMaster\/PortMaster-New\/main\/ports\/|PortsMaster-MV\/PortMaster-MV-New\/main\/ports\/|libretro-thumbnails\/[\w.-]+\/master\/Named_Boxarts\/)[^?#]+$/.test(url);
const groups:Record<string,Record<string,Artwork>>=fs.existsSync(refs)?JSON.parse(fs.readFileSync(refs,'utf8')).groups:{};
const remote=Object.values(groups).flatMap(g=>Object.values(g)).filter(e=>e.remote&&allowed(e.asset)&&(!e.fallback||allowed(e.fallback)));
const images=new Map(local.map(a=>[a.id,a]));
for(const image of remote){
  const existing=images.get(image.id);
  // Prefer an explicitly identified cover; keep a licensed local screenshot as fallback.
  if(!existing||image.kind==='cover')images.set(image.id,{...image,fallback:existing?.asset||image.fallback});
}
export const artworkFor=(id:string)=>images.get(id);
export const artworkEntries=[...images.values()];
export const featuredArtwork=local;
export const artworkURL=(asset:string,base:string)=>asset.startsWith('https://')?asset:base+asset;

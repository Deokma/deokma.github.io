import fs from 'node:fs';
import path from 'node:path';
import entries from '../../data/artwork.json';
const images=new Map(entries.filter(e=>fs.existsSync(path.resolve('public/artwork',e.id+'.'+e.extension))).map(e=>[e.id,{...e,asset:'artwork/'+e.id+'.'+e.extension,source:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(e.file.replaceAll(' ','_'))}]));
export const artworkFor=(id:string)=>images.get(id);
export const artworkEntries=[...images.values()];

type Item={id:string;title:string;provider:string;platform:string|null};
export function titleKey(title:string){return title.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();}
export function entityKey(id:string){return /^wd-(q[1-9][0-9]*)-q[1-9][0-9]*$/.exec(id)?.[1];}
export function indexRelated<T extends Item>(records:T[]){
  const entities=new Map<string,T[]>(),titles=new Map<string,T[]>();
  function add(map:Map<string,T[]>,key:string,p:T){const list=map.get(key);if(list)list.push(p);else map.set(key,[p]);}
  for(const p of records){const entity=entityKey(p.id);if(entity)add(entities,entity,p);const title=titleKey(p.title);if(title)add(titles,title,p);}
  return (p:T)=>{
    const entity=entityKey(p.id),confirmed=entity?(entities.get(entity)||[]).filter(x=>x.id!==p.id):[];
    const excluded=new Set([p.id,...confirmed.map(x=>x.id)]);
    const possible=(titles.get(titleKey(p.title))||[]).filter(x=>!excluded.has(x.id)).slice(0,20);
    return {confirmed,possible};
  };
}

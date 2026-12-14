import {useEffect,useRef,useState} from 'react';
type Props={title:string;label:string;src:string|null;fallback:string|null;kind:string|null};
export default function ArtworkTile({title,label,src,fallback,kind}:Props){
  const [failed,setFailed]=useState(0);
  const url=failed===0?src:failed===1?fallback:null;
  const image=useRef<HTMLImageElement>(null);
  useEffect(()=>{const node=image.current;if(node?.complete&&node.naturalWidth===0)setFailed(n=>n+1);},[url]);
  return <div className={'tile art-tile'+(kind==='cover'?' art-cover':'')} aria-hidden="true">
    <span className="tile-title">{title}</span><small>{label}</small>
    {url&&<img ref={image} key={url} src={url} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={()=>setFailed(n=>n+1)}/>}
  </div>;
}

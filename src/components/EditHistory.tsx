"use client";

import { useEffect, useRef, useState } from "react";
import { Undo2, Redo2 } from "lucide-react";

type History = { key:string; items:string[]; index:number; field:Element|null; time:number };

export function useEditHistory(
  key:string,
  content:Record<string,unknown>,
  restore:(snapshot:Record<string,unknown>)=>void
) {
  // Draft validation can reorder object keys. Preserve array order, including page order.
  const json=JSON.stringify(content,(_,value)=>{
    if(!value||typeof value!=="object"||Array.isArray(value))return value
    return Object.fromEntries(Object.keys(value).sort().map(k=>[k,value[k]]))
  });
  const ref=useRef<History>({key,items:[json],index:0,field:null,time:0});
  const [counts,setCounts]=useState([0,0]);
  useEffect(()=>{
    const history=ref.current;
    if(history.key!==key){
      ref.current={key,items:[json],index:0,field:null,time:0};
      setCounts([0,0]);
      return;
    }
    if(history.items[history.index]===json)return;
    const active=document.activeElement;
    const field=active?.matches('textarea,input:not([type]),input[type=text],input[type=email],input[type=color],input[type=range]')?active:null;
    const now=Date.now();
    // Keep a short typing burst together and discard the redo branch after a new edit.
    history.items.length=history.index+1;
    if(field && field===history.field && now-history.time<750)history.items.pop();
    history.items.push(json);
    if(history.items.length>31)history.items.shift();
    history.index=history.items.length-1;
    history.field=field;
    history.time=now;
    setCounts([history.index,0]);
  },[json,key]);

  function move(delta:number){
    const h=ref.current, target=h.index+delta;
    if(h.key!==key||!h.items[target])return;
    restore(JSON.parse(h.items[target]));
    h.index=target;
    h.field=null;
    setCounts([target,h.items.length-target-1]);
  }
  return <div className="editHistory" role="group" aria-label="Edit history">
    <button type="button" title="Undo" aria-label="Undo" disabled={!counts[0]} onClick={()=>move(-1)}><Undo2 size={15}/>Undo</button>
    <button type="button" title="Redo" aria-label="Redo" disabled={!counts[1]} onClick={()=>move(1)}><Redo2 size={15}/>Redo</button>
  </div>;
}

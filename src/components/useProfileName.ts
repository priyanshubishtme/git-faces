"use client";
import {useEffect,useState} from "react"
import {remembered, remember} from "./session"
let pending:Promise<string>|undefined
export function useProfileName() {
 const [login,set]=useState("")
 useEffect(()=>{
   let active=true
   const sync=()=>set(remembered())
   sync()
   window.addEventListener("profilechanged",sync)
   window.addEventListener("storage",sync)
   if(!remembered()){
     pending??=fetch("/api/account?view=identity").then(r=>r.ok?r.json():null).then(s=>s?.login||"").catch(()=>"").finally(()=>pending=undefined)
     pending.then(name=>{if(active&&name&&!remembered())remember(name)})
   }
   return ()=>{active=false;window.removeEventListener("profilechanged",sync);window.removeEventListener("storage",sync)}
 },[])
 return login
}

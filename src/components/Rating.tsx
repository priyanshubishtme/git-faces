"use client"
import {Star} from "lucide-react"
import {useState} from "react"
export function Rating(){
 const [stars,set]=useState(0)
 const [status,report]=useState("")
 const [busy,send]=useState(false)
 return <section className="wrap rateSite">
 <div><h2>How was GitFaces?</h2><p role="status">{status||"Rate your experience from one to five stars."}</p></div>
 <form onSubmit={async e=>{
 e.preventDefault()
 if(!stars||busy)return
 send(true)
 try{
 const response=await fetch("/api/feedback",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:"GitFaces rating "+stars+"/5",page:location.pathname})})
 if(!response.ok)throw Error()
 report("Thanks for rating GitFaces.")
 }catch{report("Couldn’t send your rating. Please try again.")}
 finally{send(false)}
 }}>
 {[1,2,3,4,5].map(n=><button type="button" aria-label={n+" out of 5"} aria-pressed={stars===n} key={n} onClick={()=>{set(n);report("")}}><Star size={24} fill={stars>=n?"#ff702e":"none"}/></button>)}
 <button type="submit" className="btn-primary" disabled={!stars||busy||status.startsWith("Thanks")}>{busy?"Sending…":"Rate"}</button>
 </form></section>
}

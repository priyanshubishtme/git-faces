import {Showcase} from "./Showcase";
import "./showcase.css";
export const metadata={title:"GitFaces · Showcase"};
export default async function Page({searchParams}:{searchParams:Promise<{u?:string;saved?:string}>}){
 const p=await searchParams;
 return <Showcase initial={typeof p.u==="string"&&/^[a-z0-9-]{1,39}$/i.test(p.u)?p.u:""} savedOnly={p.saved==="1"}/>
}

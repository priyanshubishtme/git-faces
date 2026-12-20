"use client"
import Link from "next/link"
export default function ErrorPage({reset}:{reset:()=>void}){
 return <div className="wrap profileStart" role="alert"><h1>That view couldn’t load</h1><p>Try again or choose another GitHub profile.</p><button className="btn-primary" onClick={reset}>Retry</button><Link href="/signin">My profile</Link></div>
}

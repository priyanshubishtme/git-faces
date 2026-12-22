import { getGithubProfile as direct, GithubApiError } from "./github.ts";
import { svgOrigin } from "./portable.ts";
import { sanitizeUsername } from "./utils.ts";
import type { ProfileData } from "./types.ts";

export { GithubApiError };

// Use the renderer's public snapshot when GitHub throttles the web host.
// This module is intentionally excluded from the renderer and offline ZIP.
export function webProfiles(load=direct, send=fetch) {
  const pending = new Map<string,Promise<ProfileData>>();
  const cache = new Map<string,{expires:number; data:ProfileData}>();
  async function resolve(login:string):Promise<ProfileData>{
    try {
      return await load(login);
    } catch (error) {
      if(!(error instanceof GithubApiError) || [400,404].includes(error.status)) throw error;
      try {
        const res=await send(svgOrigin+"/api/github/"+login,{
          cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)
        });
        if(!res.ok)throw error;
        const p=await res.json();
        if(p?.login?.toLowerCase()!==login || !Array.isArray(p.repos) ||
          !Array.isArray(p.languages)|| !Array.isArray(p.contributions?.days) ||
          !Number.isInteger(p.contributions.total))throw error;
        const data:ProfileData={...p,source:"cache"};
        if(cache.size>=50) cache.delete(cache.keys().next().value!);
        cache.set(login,{expires:Date.now()+300000,data});
        return data;
      }catch{throw error}
    }
  }
  return (raw:string)=>{
    const login=sanitizeUsername(raw).toLowerCase();
    const cached=cache.get(login);
    if(cached&&cached.expires>Date.now())return Promise.resolve(cached.data);
    if(!pending.has(login)) pending.set(login,resolve(login).finally(()=>pending.delete(login)));
    return pending.get(login)!;
  }
}
export const getGithubProfile=webProfiles();

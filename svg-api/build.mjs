import {build} from "esbuild"
import {readFileSync, readdirSync} from "node:fs"
const art=Object.fromEntries(readdirSync("src/artwork").filter(f=>f.endsWith(".svg")||f==="LICENSE").map(f=>[f,readFileSync("src/artwork/"+f,"utf8")]))
await build({entryPoints:["svg-api/index.ts"],bundle:true,platform:"node",target:"node24",format:"esm",outfile:".gitfaces-cache/svg/index.mjs",
 banner:{js:'import {createRequire} from "node:module";const require=createRequire(import.meta.url);'},
 define:{GITFACES_ART:JSON.stringify(art)}})

import {neon} from "@neondatabase/serverless"
import {readFileSync} from "node:fs"
const sql=neon(process.env.DATABASE_URL)
const schema=readFileSync(new URL("./schema.sql",import.meta.url),"utf8")
await sql.transaction(schema.split(";").filter(s=>s.trim()).map(s=>sql.query(s)))
console.log(await sql`select current_database(),count(*) from information_schema.tables where table_schema='public'`)

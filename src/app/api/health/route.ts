import {db} from "@/lib/database";
export const dynamic="force-dynamic";
export async function GET(){
  const headers={"Cache-Control":"no-store"};
  const storage=process.env.DATABASE_URL?"postgres":"sqlite";
  const revision=process.env.RENDER_GIT_COMMIT?.slice(0,8);
  try{
    await db().prepare("SELECT id FROM users WHERE 1=0").all();
    return Response.json({ok:true,storage,revision},{headers});
  }catch{
    return Response.json({ok:false,storage,revision},{headers,status:503});
  }
}

import {requireAccount} from "@/lib/access"
import type {NextRequest} from "next/server"
import { generateDesign } from "@/lib/designer-server";
export async function POST(request: NextRequest) {
  const denial=await requireAccount(request)
  if(denial)return denial

  return generateDesign(request);
}

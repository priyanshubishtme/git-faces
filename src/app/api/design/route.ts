import { generateDesign } from "@/lib/designer-server";
export async function POST(request: Request) {
  return generateDesign(request);
}

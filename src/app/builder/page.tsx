import {Faq} from "@/components/Faq"
import { CustomReadmeStudio } from "@/components/CustomReadmeStudio";

export default async function CustomBuilderPage({
  searchParams,
}: {
  searchParams: Promise<{ u?: string }>;
}) {
  const params = await searchParams;
  return <><CustomReadmeStudio initialUsername={params.u || ""} /><Faq kind="readme"/></>
}

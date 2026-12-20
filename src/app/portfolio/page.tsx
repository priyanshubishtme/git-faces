import {Faq} from "@/components/Faq"
import { PortfolioGallery } from "@/components/PortfolioGallery";

export default async function PortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{ u?: string }>;
}) {
  const params = await searchParams;
  return <><PortfolioGallery initialUsername={params.u || ""} /><Faq kind="portfolio"/></>
}

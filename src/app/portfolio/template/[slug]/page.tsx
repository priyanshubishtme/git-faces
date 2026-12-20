import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PortfolioView } from "@/components/PortfolioView";
import { getPortfolioSkin } from "@/lib/skin-catalog";

export default async function PortfolioTemplateDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ u?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const template = getPortfolioSkin(slug);
  if (!template) notFound();

  const prefill=sp.u||""
  return <div className="wrap detailSite">
    <Link href={"/portfolio?u="+encodeURIComponent(prefill)} className="flex items-center gap-2 text-sm"><ArrowLeft size={16}/>All portfolios</Link>
    <div className="siteIntro"><div><h1>{template.name}</h1><p>{template.description}</p></div>
    <form action="/portfolio/builder"><input type="hidden" name="template" value={slug}/><span>@</span>
    <input placeholder="Your username" name="u" aria-label="GitHub username" defaultValue={prefill} required pattern="[a-zA-Z0-9\-]{1,39}"/>
    <button className="btn-primary">Use template <ArrowRight size={16}/></button></form></div>
    <PortfolioView slug={slug} username={prefill||"priyanshubishtme"}/>
  </div>
}

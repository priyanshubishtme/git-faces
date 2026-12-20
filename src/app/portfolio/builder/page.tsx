import { PortfolioBuilderWizard } from "@/components/PortfolioBuilderWizard";

export default async function PortfolioBuilderPage({
  searchParams,
}: {
  searchParams: Promise<{ u?: string; template?: string }>;
}) {
  const params = await searchParams;
  return (
    <PortfolioBuilderWizard
      initialUsername={params.u || ""}
      initialTemplate={params.template || "kinetic-editorial"}
    />
  );
}

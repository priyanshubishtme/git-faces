import { TemplatesBuilder } from "@/components/TemplatesBuilder";

export default async function TemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ u?: string; skin?: string }>;
}) {
  const params = await searchParams;
  return (
    <TemplatesBuilder
      initialUsername={params.u || ""}
      initialSkinSlug={params.skin || "pixel-studio"}
    />
  );
}

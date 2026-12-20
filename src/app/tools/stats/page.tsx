import { StatsLab } from "@/components/StatsLab";
export default async function StatsPage({
  searchParams,
}: {
  searchParams: Promise<{ u?: string; card?: string }>;
}) {
  const { u, card } = await searchParams;
  return (
    <StatsLab
      key={JSON.stringify([u, card])}
      initial={u || ""}
      card={card || ""}
    />
  );
}

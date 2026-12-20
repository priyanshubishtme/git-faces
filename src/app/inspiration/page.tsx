import { ReferenceLibrary } from "@/components/ReferenceLibrary";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ group?: string;u?:string }>;
}) {
  return (
    <ReferenceLibrary user={(await searchParams).u} initial={(await searchParams).group || "Profiles"} />
  );
}

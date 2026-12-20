import { ReferenceLibrary } from "@/components/ReferenceLibrary";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ group?: string }>;
}) {
  return (
    <ReferenceLibrary initial={(await searchParams).group || "Profiles"} />
  );
}

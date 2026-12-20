
import { CustomReadmeStudio } from "@/components/CustomReadmeStudio";

export default async function CustomBuilderPage({
  searchParams,
}: {
  searchParams: Promise<{
    u?: string;format?:string;projects?:string;sections?:string;
    tab?: string;
    skin?: string;
    palette?:string;accent?:string;design?: string;layout?:string;widget?:string;theme?:string;repo?:string;phrase?:string;
  }>;
}) {
  const params = await searchParams;
  return (
    <>
      <CustomReadmeStudio
        key={JSON.stringify(params)}
        initialSkin={params.skin}
        initialPane={params.tab}
        savedName={params.design} initialOptions={params}
        initialUsername={params.u || ""}
      />

    </>
  );
}

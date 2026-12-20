import { Faq } from "@/components/Faq";
import { CustomReadmeStudio } from "@/components/CustomReadmeStudio";

export default async function CustomBuilderPage({
  searchParams,
}: {
  searchParams: Promise<{
    u?: string;
    tab?: string;
    skin?: string;
    design?: string;
  }>;
}) {
  const params = await searchParams;
  return (
    <>
      <CustomReadmeStudio
        key={JSON.stringify(params)}
        initialSkin={params.skin}
        initialPane={params.tab}
        savedName={params.design}
        initialUsername={params.u || ""}
      />
      <Faq kind="readme" />
    </>
  );
}

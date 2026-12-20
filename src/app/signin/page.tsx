import { SignInCard } from "@/components/SignInCard";
import { WorkspaceShelf } from "@/components/WorkspaceShelf";
export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-[1040px] grid md:grid-cols-2 gap-6 items-start px-5 py-16">
      <SignInCard />
      <WorkspaceShelf />
    </div>
  );
}

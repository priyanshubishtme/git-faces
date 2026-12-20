import { SignInCard } from "@/components/SignInCard";

export default function SignInPage() {
  const oauthConfigured = Boolean(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET);

  return (
    <div className="mx-auto max-w-[480px] px-6 pt-32 pb-24">
      <SignInCard oauthConfigured={oauthConfigured} />
    </div>
  );
}

import type { PortfolioSkinMeta } from "@/lib/types";

export function PortfolioMiniPreview({
  skin,
  username = "octocat",
}: {
  skin: PortfolioSkinMeta;
  username?: string;
}) {
  const isDark = skin.bgHex.startsWith("#0") || skin.bgHex.startsWith("#1");
  const border = isDark ? "rgba(255,255,255,0.14)" : "rgba(10,10,10,0.12)";
  const muted = isDark ? "rgba(255,255,255,0.58)" : "rgba(10,10,10,0.55)";

  return (
    <div
      className="w-full h-full p-4 flex flex-col justify-between overflow-hidden select-none"
      style={{ backgroundColor: skin.bgHex, color: skin.fgHex }}
    >
      {/* Mini website top bar */}
      <div
        className="flex items-center justify-between pb-2 border-b text-[9px] font-mono uppercase tracking-[0.06em]"
        style={{ borderColor: border }}
      >
        <span className="font-semibold">@{username}</span>
        <div className="flex items-center gap-2" style={{ color: muted }}>
          <span>Work</span>
          <span>Stack</span>
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: skin.accentHex }}
          />
        </div>
      </div>

      {/* Mini hero section */}
      <div className="py-2.5 grid gap-1.5">
        <span
          className="font-mono text-[8px] uppercase tracking-[0.1em]"
          style={{ color: skin.accentHex }}
        >
          {skin.style} · Portfolio
        </span>
        <p className="text-[16px] font-semibold tracking-[-0.025em] leading-[1.08] max-w-[16ch]">
          Building calm software in public.
        </p>
        <div className="flex items-center gap-2 pt-1">
          <span
            className="px-2 py-0.5 rounded-[2px] text-[8px] font-medium"
            style={{ backgroundColor: skin.fgHex, color: skin.bgHex }}
          >
            View GitHub →
          </span>
          <span
            className="px-2 py-0.5 rounded-[2px] text-[8px] border"
            style={{ borderColor: border, color: muted }}
          >
            Contact
          </span>
        </div>
      </div>

      {/* Mini stats strip + 2 repo cards */}
      <div className="grid gap-2">
        <div
          className="grid grid-cols-3 gap-1 pt-2 border-t text-[8px] font-mono"
          style={{ borderColor: border }}
        >
          <div>
            <strong className="text-[10px] block font-sans">28</strong>
            <span style={{ color: muted }}>repos</span>
          </div>
          <div>
            <strong className="text-[10px] block font-sans">314</strong>
            <span style={{ color: muted }}>stars</span>
          </div>
          <div>
            <strong className="text-[10px] block font-sans" style={{ color: skin.accentHex }}>
              842
            </strong>
            <span style={{ color: muted }}>commits</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {["git-faces", "pixel-cli"].map((repo, i) => (
            <div
              key={repo}
              className="rounded-[2px] p-1.5 border text-[7.5px]"
              style={{ borderColor: border }}
            >
              <div className="flex justify-between font-semibold">
                <span className="truncate">{repo}</span>
                <span style={{ color: skin.accentHex }}>★ {i === 0 ? 142 : 68}</span>
              </div>
              <div
                className="h-1 w-2/3 rounded-full mt-1 opacity-40"
                style={{ backgroundColor: skin.fgHex }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import "@fontsource-variable/inter/index.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./globals.css";
import "./studio.css";
import "./discover.css";
import "./editor.css";
import "./gallery.css";
import "./lab.css";
import "./workbench.css";
import "./custom-studio.css";
import "./revamp.css";
import "./refine.css";

import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FeedbackWidget } from "@/components/FeedbackWidget";

export const metadata: Metadata = {
  title: "GitFaces — GitHub README & portfolio studio",
  description:
    "Turn your GitHub projects and activity into a custom README and a personal portfolio.",
  icons: { icon: "/face.svg" },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main className="min-h-screen">{children}</main>
        <Footer />
        <FeedbackWidget />
      </body>
    </html>
  );
}

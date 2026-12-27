import { Suspense } from "react";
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
import "./finish.css";
import "./workspace.css";

import {Access} from "@/components/Access";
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
        <Access><Navbar />
        <main className="min-h-screen">
          <Suspense fallback={<div className="wrap py-24" role="status">Loading GitFaces…</div>}>
            {children}
          </Suspense>
        </main>
        <Footer />
        <FeedbackWidget /></Access>
      </body>
    </html>
  );
}

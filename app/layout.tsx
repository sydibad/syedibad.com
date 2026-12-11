import type { Metadata } from "next";
import "./globals.css";
import LandingEffects from "./components/LandingEffects";

export const metadata: Metadata = {
  title: "Syed Ibad — Video Editor & Content Strategist",
  description:
    "Syed Ibad ur Rehman is a video editor and content strategist for creators and founders. Retention-first editing, built on strategy.",
  keywords: ["video editor", "YouTube editor", "content strategist", "retention", "Karachi"],
  authors: [{ name: "Syed Ibad ur Rehman" }],
  creator: "Syed Ibad ur Rehman",
  openGraph: {
    title: "Syed Ibad — Video Editor & Content Strategist",
    description:
      "I work upstream of the timeline — positioning, scripting and packaging first — then edit with a retention-first eye.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Syed Ibad — Video Editor & Content Strategist",
    description: "Retention-first video editing for creators and founders.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="js">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}<LandingEffects /></body>
    </html>
  );
}

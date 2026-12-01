import type { Metadata, Viewport } from "next";
import { Fraunces, Source_Serif_4, Inter } from "next/font/google";
import "./globals.css";
import { prisma } from "@/lib/db";
import { PlayerProvider } from "@/components/selah/player-context";
import { SiteChrome } from "@/components/site-chrome";
import type { PlayableEntry } from "@/lib/selah/types";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Teaching Ministry — Catholic Charismatic Renewal",
    template: "%s — Teaching Ministry",
  },
  description:
    "Knowing Christ and Living the Christian Life — Bible Study, Teacher Formation, Workshops and the Recharge Room from the Teaching Ministry, Catholic Charismatic Renewal, Catholic Church of Epiphany, Ologolo, Lekki, Lagos.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#13294B",
};

async function getDefaultTrack(): Promise<PlayableEntry | null> {
  try {
    const entry = await prisma.selahEntry.findFirst({
      where: { isDefault: true, published: true },
    });
    if (!entry) return null;
    return {
      id: entry.id,
      title: entry.title,
      language: entry.language,
      description: entry.description,
      sourceType: entry.sourceType,
      embedUrl: entry.embedUrl,
      audioUrl: entry.audioUrl,
    };
  } catch {
    return null;
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const defaultTrack = await getDefaultTrack();

  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${sourceSerif.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans bg-bg text-ink">
        <PlayerProvider initialTrack={defaultTrack}>
          <SiteChrome>{children}</SiteChrome>
        </PlayerProvider>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://afterbell.rhee.life"),
  alternates: { canonical: "https://afterbell.rhee.life" },
  title: "After Bell | 수험표의 다음 장",
  description: "수능은 끝났고, 우리 시간은 시작. 2027학년도 수험표 혜택을 찾고 친구와 나누세요. 2027년 1월 8일까지 졸업 카운트다운.",
  openGraph: {
    title: "After Bell | 수험표의 다음 장",
    description: "놀이공원부터 맛있는 한 끼까지. 수험표 혜택을 한곳에서 찾고, 졸업까지 남은 시간을 함께 세어요.",
    type: "website",
    locale: "ko_KR",
    siteName: "After Bell",
    url: "https://afterbell.rhee.life",
  },
  twitter: { card: "summary_large_image", title: "After Bell | 수험표의 다음 장", description: "2027학년도 수험표 혜택과 졸업 카운트다운" },
  applicationName: "After Bell",
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#08080b", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><head><link rel="preload" href="/fonts/wanted-sans/WantedSansVariable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" /></head><body>{children}</body></html>;
}

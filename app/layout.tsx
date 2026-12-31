import type { Metadata, Viewport } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ServiceBar from "@/components/ServiceBar";
import Motion from "@/components/Motion";
import VideoModal from "@/components/VideoModal";
import OldLinks from "@/components/OldLinks";


const SITE = "https://hansungchurch.com";
const DESC = "서울 양천구 신정동 한성교회. 도원욱 담임목사의 설교, 예배 안내, 새가족 등록, 교회 소식을 만나보세요.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "한성교회 — 행복한 사람이 행복한 세상을 만듭니다", template: "%s — 한성교회" },
  description: DESC,
  applicationName: "한성교회",
  keywords: ["한성교회", "양천구 교회", "신정동 교회", "도원욱 목사", "대한예수교장로회", "주일예배", "행복한 사람이 행복한 세상을 만듭니다"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", locale: "ko_KR", url: SITE, siteName: "한성교회",
    title: "한성교회 — 행복한 사람이 행복한 세상을 만듭니다", description: DESC,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "한성교회" }],
  },
  twitter: { card: "summary_large_image", title: "한성교회", description: DESC, images: ["/og.jpg"] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  verification: { other: { "naver-site-verification": "a5a31948f08056ae0cff2666ff4a9b3a4d7befa0" } },
};

// 검색엔진이 읽는 교회 정보
const LD = {
  "@context": "https://schema.org",
  "@type": "Church",
  name: "한성교회",
  alternateName: ["대한예수교장로회 한성교회", "Hansung Presbyterian Church"],
  slogan: "행복한 사람이 행복한 세상을 만듭니다",
  url: SITE,
  logo: `${SITE}/brand/hansung-logo.svg`,
  image: `${SITE}/og.jpg`,
  telephone: "+82-2-2603-7200",
  faxNumber: "+82-2-2603-1115",
  email: "happymaker@hansungchurch.com",
  address: {
    "@type": "PostalAddress",
    streetAddress: "신정로13길 21",
    addressLocality: "양천구",
    addressRegion: "서울특별시",
    postalCode: "08081",
    addressCountry: "KR",
  },
  sameAs: [
    "https://www.youtube.com/channel/UCwg1mSaYYvY4zzxyCnjgo7A",
    "https://www.instagram.com/hansung_church/",
    "https://www.facebook.com/hansungcross",
  ],
};
export const viewport: Viewport = { themeColor: "#090909" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Noto+Sans+KR:wght@400;500;700;800;900&display=swap" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD) }} />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-canvas">본문 바로가기</a>
        <Nav />
        <main id="main" className="w-full max-w-full overflow-x-clip">{children}</main>
        <Footer />
        <ServiceBar />
        <Motion />
        <VideoModal />
        <OldLinks />
      </body>
    </html>
  );
}

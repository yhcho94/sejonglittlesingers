import type { Metadata, Viewport } from "next";
import { Noto_Serif_KR } from "next/font/google";
import localFont from "next/font/local";
// 본문 글꼴: 프리텐다드 (SIL OFL, 글자 범위별로 나눠 필요한 부분만 내려받음)
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import { FloatingContact } from "@/components/FloatingContact";
import { SiteMusic } from "@/components/SiteMusic";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { site } from "@/lib/site";
import "./globals.css";
import { REVEAL_BOOT_SCRIPT, RevealObserver } from "@/components/Reveal";
import { VisitRecorder } from "@/components/VisitRecorder";

const notoSerifKr = Noto_Serif_KR({
  variable: "--font-noto-serif-kr",
  weight: ["500", "600", "700"],
  preload: false,
});

// 영문 장식 글꼴 (SEJONG LITTLE SINGERS 등): Cormorant Garamond (SIL OFL, src/app/fonts)
// 빌드 때 구글 글꼴을 내려받다 배포가 실패한 적이 있어 사이트 안 파일로 둠
const cormorant = localFont({
  variable: "--font-cormorant",
  display: "swap",
  src: [
    { path: "./fonts/cormorant-garamond-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/cormorant-garamond-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
});

// 첫 화면(기본) 제목: 합창단 이름 + '세종시 어린이 합창단 공식 홈페이지'
const HOME_TITLE = `${site.name} | 세종시 어린이 합창단 공식 홈페이지`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: HOME_TITLE,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  // 구글은 쓰지 않지만 일부 검색엔진이 참고
  keywords: ["세종시 합창단", "세종시 어린이 합창단", "세종시어린이합창단", "세종합창단", "세종 어린이 합창단", "세종 합창단", "세종리틀싱어즈", "Sejong Little Singers"],
  // iOS 홈 화면에 추가했을 때의 이름과 상단바
  appleWebApp: {
    capable: true,
    title: site.name,
    statusBarStyle: "default",
  },
  // 공유 미리보기 이미지: 사진을 바꿀 때는 파일 이름도 바꿔야 카카오톡 등이 예전 이미지를 다시 쓰지 않습니다 (주소 기준으로 캐시)
  openGraph: {
    title: HOME_TITLE,
    description: site.description,
    siteName: site.name,
    locale: "ko_KR",
    type: "website",
    images: [{ url: "/images/og-clover.jpg", width: 1200, height: 630, alt: `${site.name} 공연 모습` }],
  },
  // 검색엔진 사이트 소유 확인 코드 (공개 값. Vercel 환경변수가 있으면 그 값을 우선)
  verification: {
    // 구글 서치콘솔 (URL 접두어: https://sejonglittlesingers.com)
    google: process.env.GOOGLE_SITE_VERIFICATION || "d7xlIyVQ1tptJm7w4a6ooDwmAAvp_WgA2tMBfKrfGcQ",
    other: {
      // 네이버 서치어드바이저: https://sejonglittlesingers.com (대표 주소), https://www.sejonglittlesingers.com
      "naver-site-verification": process.env.NAVER_SITE_VERIFICATION
        ? [process.env.NAVER_SITE_VERIFICATION]
        : ["af187d752cb32279934e77b3ba62b80cbb6270e0", "9d35db5993cb5daf52e1e45e49e64cebe8bb8647"],
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#121a3a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // js-reveal 클래스는 화면을 그리기 전에 스크립트가 붙이므로 서버 HTML 과 달라도 경고하지 않습니다.
    <html
      lang="ko"
      suppressHydrationWarning
      className={`${notoSerifKr.variable} ${cormorant.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: REVEAL_BOOT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <RevealObserver />
        <VisitRecorder />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <FloatingContact />
        <SiteMusic />
      </body>
    </html>
  );
}

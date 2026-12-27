import type { Metadata } from "next";

// 비밀번호 찾기 화면은 검색 결과에 낼 필요가 없음 (화면은 브라우저 전용 컴포넌트라 여기서 정보 지정)
export const metadata: Metadata = {
  title: "비밀번호 찾기",
  alternates: { canonical: "/forgot-password" },
  robots: { index: false, follow: true },
};

export default function ForgotPasswordLayout({ children }: LayoutProps<"/forgot-password">) {
  return children;
}

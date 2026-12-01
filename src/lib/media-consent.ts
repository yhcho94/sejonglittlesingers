// 초상권(사진·영상) 이용 동의: 신청서·마이페이지·관리자 화면 공통 문구
// 문구를 바꾸면 VERSION 도 올려 주세요. (동의 기록에 어떤 문구에 동의했는지 남습니다)
export const MEDIA_CONSENT_VERSION = "2026-09-24-5y";

// 입단 신청서의 통합 동의(개인정보·이름 게시·초상권 ①②③ 모두 필수) 문구 버전
export const APPLY_CONSENT_VERSION = "2026-12-01-apply-all-5y-v3";

// 입단 필수 동의 체크 칸 이름 (입단 신청서·마이페이지, 서버에서 모두 "on" 인지 확인)
export const ADMISSION_CONSENT_KEYS = ["consent_privacy", "consent_guardian", "consent_name_listing", "consent_media"] as const;

export function hasAllAdmissionConsents(formData: FormData) {
  return ADMISSION_CONSENT_KEYS.every((k) => formData.get(k) === "on");
}

// 초상권 동의 이용 기간 (동의한 날부터)
export const MEDIA_CONSENT_YEARS = 5;

export const MEDIA_ITEMS = [
  {
    key: "channels",
    label: "공식 채널 게시",
    text: "공연·연습·행사 중 촬영한 사진과 영상을 합창단 홈페이지, 유튜브, 네이버 블로그·카페와 앨범·뮤직비디오에 게시하는 것에 동의합니다.",
  },
  {
    key: "press",
    label: "언론·홍보물",
    text: "위 사진과 영상을 언론 보도 자료와 외부 홍보물(공연 포스터·리플릿, 후원·협력 기관 홍보 등)에 사용하는 것에 동의합니다.",
  },
  {
    key: "name",
    label: "이름 표시",
    text: "사진·영상 게시물과 영상 자막에 단원 이름을 표시하는 것에 동의합니다.",
  },
] as const;

export type MediaKey = (typeof MEDIA_ITEMS)[number]["key"];

// 동의 안내 (신청서·마이페이지에 표시)
export const MEDIA_NOTICE = [
  "목적: 합창단 공연·활동 기록과 홍보",
  "항목: 단원의 얼굴이 나온 사진·영상, (③ 동의 시) 이름",
  "이용 기간: 동의한 날부터 5년. 기간이 끝나면 다시 동의를 받으며, 다시 동의하지 않으면 새로 게시하지 않습니다.",
  "이미 배포된 앨범·인쇄물·언론 기사처럼 합창단이 회수할 수 없는 경우가 있습니다.",
  "관객·언론 등 다른 사람이 공연장에서 촬영한 사진·영상은 합창단이 관리할 수 없습니다.",
];

// 동의 유효기간 끝나는 날 (마지막 동의·변경일 + 5년)
export function consentExpiresOn(updatedAt: string | null | undefined) {
  if (!updatedAt) return null;
  const d = new Date(updatedAt);
  if (Number.isNaN(d.getTime())) return null;
  d.setFullYear(d.getFullYear() + MEDIA_CONSENT_YEARS);
  return d.toISOString();
}

// 명부·엑셀 표시용 요약
export function consentSummary(s: { consent_media_channels: boolean; consent_media_press: boolean; name_public: boolean }) {
  const on = [s.consent_media_channels && "공식채널", s.consent_media_press && "언론·홍보", s.name_public && "이름"].filter(Boolean);
  if (on.length === 3) return { level: "all" as const, label: "전체 동의", detail: on.join("·") };
  if (on.length === 0) return { level: "none" as const, label: "미동의", detail: "" };
  return { level: "some" as const, label: "일부 동의", detail: on.join("·") };
}

// 서버에서 폼 값 읽기
export function readMediaConsent(formData: FormData) {
  return {
    channels: formData.get("media_channels") === "on",
    press: formData.get("media_press") === "on",
    name: formData.get("media_name") === "on",
  };
}

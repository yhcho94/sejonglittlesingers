import { supabaseUrl } from "./supabase/env";

// 첫 화면 팝업 (0034): 최상위 관리자가 관리자 → 팝업에서 이미지·연결 주소·게시 기간·순서를 정합니다. (서버·브라우저 공통)
export const POPUP_BUCKET = "site-assets";
export const POPUP_DIR = "popups";
export const POPUP_MAX_BYTES = 2 * 1024 * 1024;
export const POPUP_UPLOAD_RE = /^popups\/[0-9a-f-]{36}\.(png|jpg|webp)$/;
const POPUP_SITE_RE = /^\/images\/popups\/[A-Za-z0-9._-]+\.(png|jpg|webp)$/;

export type SitePopup = {
  id: number;
  title: string;
  image_path: string;
  width: number;
  height: number;
  link_url: string | null;
  starts_on: string | null;
  ends_on: string | null;
  is_active: boolean;
  sort_order: number;
};

export function isPopupImagePath(path: string) {
  return POPUP_UPLOAD_RE.test(path) || POPUP_SITE_RE.test(path);
}

// 올린 이미지는 공개 저장소 주소, 사이트 안 이미지(/images/popups/…)는 그대로
export function popupImageUrl(path: string) {
  return path.startsWith("/") ? path : `${supabaseUrl}/storage/v1/object/public/${POPUP_BUCKET}/${path}`;
}

// 연결 주소: 사이트 안 경로(/apply 등) 또는 http(s) 주소만 (DB 규칙과 같음)
export function isPopupLink(url: string) {
  if (url.length > 500) return false;
  return /^https?:\/\/[^\s<>"]+$/.test(url) || url === "/" || /^\/[^/\\\s<>"][^\s<>"]*$/.test(url);
}

// 오늘(한국 날짜) 게시 중인지
export function todayKst() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());
}

export function isPopupLive(p: SitePopup, today = todayKst()) {
  return p.is_active && (!p.starts_on || p.starts_on <= today) && (!p.ends_on || today <= p.ends_on);
}

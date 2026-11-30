import { connection } from "next/server";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LEGACY_ORG_ENTRIES } from "@/lib/staff";
import { facultyOrgEntries, sortOrgEntries, type FacultyRow, type OrgEntry } from "@/lib/faculty";
import { isFacultyRole } from "@/lib/staff-bio";
import { DEFAULT_LOGO, parseSiteLogo, type SiteLogo } from "@/lib/site-logo";
import { parseSiteStats, type SiteStats } from "@/lib/site-stats";
import type { SitePopup } from "@/lib/site-popups";
import { DEFAULT_MUSIC, parseMusicSettings, type MusicSettings, type MusicTrack } from "@/lib/site-music";
import type { AuditionSong } from "@/lib/audition-songs";
import type { Concert, Faq, Press, Recruitment } from "@/lib/types";

// 공개 화면용 조회. DB 가 아직 준비되지 않았으면 빈 값으로 표시합니다.

export async function getRecruitment(): Promise<Recruitment | null> {
  await connection();
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("recruitment")
    // 전체 칸: 0030 문구 칸이 아직 없어도 읽히도록
    .select("*")
    .eq("id", 1)
    .maybeSingle<Recruitment>();
  return data;
}

export async function listPublishedFaqs(): Promise<Faq[]> {
  await connection();
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("faqs")
    .select("id, question, answer, sort_order, is_published")
    .eq("is_published", true)
    .order("sort_order")
    .order("id")
    .returns<Faq[]>();
  return data ?? [];
}

// 공개 정보만 있는 표라 전체 칸을 읽습니다. (time_tbd 칸이 아직 없어도 오류가 나지 않도록)
const CONCERT_COLUMNS = "*";

export async function listConcerts(when: "upcoming" | "past", limit?: number): Promise<Concert[]> {
  await connection();
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  // 공연 당일에는 '다가오는 공연'에 계속 보이도록 12시간 여유를 둡니다.
  const pivot = new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString();
  let query = supabase.from("concerts").select(CONCERT_COLUMNS).eq("is_published", true);
  query =
    when === "upcoming"
      ? query.gte("starts_at", pivot).order("starts_at", { ascending: true })
      : query.lt("starts_at", pivot).order("starts_at", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data } = await query.returns<Concert[]>();
  return data ?? [];
}

export async function getPublishedConcert(id: number): Promise<Concert | null> {
  await connection();
  if (!isSupabaseConfigured || !Number.isSafeInteger(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("concerts")
    .select(CONCERT_COLUMNS)
    .eq("id", id)
    .eq("is_published", true)
    .maybeSingle<Concert>();
  return data;
}

const PRESS_COLUMNS = "id, title, media, url, published_on, is_published";

export async function listPublishedPress(): Promise<Press[]> {
  await connection();
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("press")
    .select(PRESS_COLUMNS)
    .eq("is_published", true)
    .order("published_on", { ascending: false, nullsFirst: false })
    .order("id", { ascending: false })
    .returns<Press[]>();
  return data ?? [];
}

// 언론사명이 없으면 기사 주소의 도메인을 표시합니다.
export function pressSource(item: Pick<Press, "media" | "url">) {
  if (item.media) return item.media;
  try {
    return new URL(item.url).hostname.replace(/^(www|m)\./, "");
  } catch {
    return "";
  }
}

// 입단 오디션 지정곡 (0018 실행 전이면 빈 목록)
export async function listAuditionSongs(): Promise<AuditionSong[]> {
  await connection();
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("audition_songs")
    .select("slot, title, accompaniment_url, file_path, note")
    .order("slot")
    .returns<AuditionSong[]>();
  if (error) return [];
  return data ?? [];
}

// 현재 활동 단원 수 (DB 에서 집계). 읽지 못하면 null
export async function getActiveSingerCount() {
  await connection();
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("singer_public_counts");
  if (error || !data) return null;
  const total = (data as { singers: number }[]).reduce((sum, c) => sum + c.singers, 0);
  return total > 0 ? total : null;
}

// 공개 '단원 소개': 반별 인원 수 + 활동 단원 이름·반 (게시 중단 요청 단원 제외, DB 함수가 필요한 값만 돌려줌)
// 학년·출생연도는 공개하지 않습니다 (관리자 통계 화면에서만).
export async function getPublicSingers() {
  await connection();
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const [counts, names] = await Promise.all([
    supabase.rpc("singer_public_counts"),
    supabase.rpc("singer_public_names"),
  ]);
  if (names.error) return null;
  return {
    // 0014 적용 전에는 인원 수를 표시하지 않음
    counts: counts.error ? [] : ((counts.data ?? []) as { class_name: string | null; singers: number }[]),
    names: (names.data ?? []) as { name: string; class_name: string | null }[],
  };
}

// 합창단 소개 조직도: 최상위 관리자가 정한 운영진 위치 + 학부모 대표 (이름·역할만). 읽지 못하면 빈 목록
export type { OrgEntry };
export async function getOrgChart(): Promise<OrgEntry[]> {
  await connection();
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("org_chart");
  if (error) return [];
  return (data ?? []) as OrgEntry[];
}

// 조직도 표시 방식: auto(회원 정보로 자동) · legacy(예전 고정 조직도, 기본값·읽지 못할 때)
export type OrgChartSource = "auto" | "legacy";
export async function getOrgChartSource(): Promise<OrgChartSource> {
  await connection();
  if (!isSupabaseConfigured) return "legacy";
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "org_chart_source")
    .maybeSingle<{ value: string }>();
  return !error && data?.value === "auto" ? "auto" : "legacy";
}

// 강사진·운영진 수 (학부모 대표·부대표 포함): 합창단 소개 조직도에 표시되는 사람 수와 같게 셉니다.
// '회원 정보로 자동 표시'면 승인된 운영진 + 학부모 대표·부대표, 아니면 예전(고정) 조직도 인원
export async function getStaffCount() {
  const { entries } = await getPublicOrgEntries();
  const people = new Set(entries.map((e) => e.name));
  return people.size > 0 ? people.size : null;
}

// 합창단 소개 조직도 (홈 화면 인원 수도 같은 기준)
// - 강사진(단장·부지휘자·반주자·이론선생님·사무국장 등)은 강사진 소개 DB(0028)
// - 학부모 대표·부대표 등은 '회원 정보로 자동'이면 회원 정보, 아니면 예전 조직도
// - 강사진 소개 DB 를 읽지 못하면 예전 방식 그대로
export async function getPublicOrgEntries(): Promise<{ entries: OrgEntry[]; auto: boolean; headLabel?: string }> {
  const [source, faculty] = await Promise.all([getOrgChartSource(), getFacultyRows()]);
  const auto = source === "auto";
  const base = auto ? await getOrgChart() : LEGACY_ORG_ENTRIES;
  if (!faculty?.length) return { entries: base, auto };
  const fromFaculty = facultyOrgEntries(faculty);
  const names = new Set(fromFaculty.map((e) => e.name));
  // 자동 표시: 승인됐지만 아직 강사진 소개에 없는 강사도 조직도에 남김
  const others = base.filter((e) => !isFacultyRole(e.role) || (auto && !names.has(e.name)));
  // 맨 위 칸 제목: 강사진 소개의 단장 직함 (예: 단장 · 상임지휘자)
  const headLabel = faculty.find((r) => r.role.startsWith("단장"))?.role;
  return { entries: sortOrgEntries([...fromFaculty, ...others]), auto, headLabel };
}

// 홈·합창단 소개 수치 (최상위 관리자 입력값, 0026). 읽지 못하면 빈 값 → 자동값·기본값으로 표시
export async function getSiteStats(): Promise<SiteStats> {
  await connection();
  if (!isSupabaseConfigured) return {};
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "site_stats")
    .maybeSingle<{ value: string }>();
  return error ? {} : parseSiteStats(data?.value);
}

// 머리글·바닥글 로고 (최상위 관리자 선택, 0027). 읽지 못하면 기본 원형 로고
// 한 화면에서 머리글·바닥글이 함께 부르므로 요청마다 한 번만 읽음
export const getSiteLogo = cache(async (): Promise<SiteLogo> => {
  await connection();
  if (!isSupabaseConfigured) return DEFAULT_LOGO;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "site_logo")
    .maybeSingle<{ value: string }>();
  return error ? DEFAULT_LOGO : parseSiteLogo(data?.value);
});

// 배경음악 설정 + 곡 목록 (0033). 읽지 못하면 꺼짐
// 로그인한 최상위 관리자에게는 '사용 안 함' 곡도 함께 옴 (공개 화면은 is_active 로 한 번 더 거름)
export const getSiteMusic = cache(async (): Promise<{ settings: MusicSettings; tracks: MusicTrack[] }> => {
  await connection();
  if (!isSupabaseConfigured) return { settings: DEFAULT_MUSIC, tracks: [] };
  const supabase = await createClient();
  const [setting, list] = await Promise.all([
    supabase.from("site_settings").select("value").eq("key", "site_music").maybeSingle<{ value: string }>(),
    supabase
      .from("site_music_tracks")
      .select("id, title, file_path, sort_order, is_active")
      .order("sort_order")
      .order("id")
      .returns<MusicTrack[]>(),
  ]);
  return {
    settings: setting.error ? DEFAULT_MUSIC : parseMusicSettings(setting.data?.value),
    tracks: list.error ? [] : (list.data ?? []),
  };
});

// 첫 화면 팝업 (0034). 읽지 못하면 빈 목록
// 로그인한 최상위 관리자에게는 '게시 안 함' 팝업도 함께 옴 (공개 화면은 isPopupLive 로 한 번 더 거름)
export async function listSitePopups(): Promise<SitePopup[]> {
  await connection();
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("site_popups")
    .select("id, title, image_path, width, height, link_url, starts_on, ends_on, is_active, sort_order")
    .order("sort_order")
    .order("id")
    .returns<SitePopup[]>();
  return error ? [] : (data ?? []);
}

// 강사진 소개 약력 (0028). 읽지 못하면 null → 예전(고정) 약력으로 표시
// 첫 화면에서 반 구성·인원 수가 함께 부르므로 요청마다 한 번만 읽음
export const getFacultyRows = cache(async (): Promise<FacultyRow[] | null> => {
  await connection();
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("faculty_bios")
    // 전체 칸: 사진 칸(0029)이 아직 없어도 읽히도록
    .select("*")
    .order("sort_order")
    .order("id");
  if (error) return null;
  return (data ?? []) as FacultyRow[];
});

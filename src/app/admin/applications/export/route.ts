import type { NextRequest } from "next/server";
import { canAccess } from "@/lib/admin-perms";
import { CLASS_OPTIONS } from "@/lib/application-fields";
import { getCurrentUser } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { todayKst } from "@/lib/singers";
import { rosterWorkbook } from "@/lib/singers-xlsx";
import { createClient } from "@/lib/supabase/server";
import { STATUS_LABEL, type Application, type ApplicationStatus } from "@/lib/types";

type Row = Application & { guardian: { guardian_name: string; phone: string; email: string | null } | null };

const STATUSES: ApplicationStatus[] = ["pending", "approved", "rejected"];
const ox = (v: boolean | null | undefined) => (v === true ? "O" : v === false ? "X" : "");

// 입단 신청 현황 엑셀 다운로드 (신청 목록 화면과 같은 상태 조건)
export async function GET(request: NextRequest) {
  const current = await getCurrentUser();
  if (!canAccess(current?.profile, "applications")) {
    return new Response("입단 신청 권한이 있는 관리자만 내려받을 수 있습니다.", { status: 403 });
  }
  const param = request.nextUrl.searchParams.get("status");
  const status = STATUSES.includes(param as ApplicationStatus) ? (param as ApplicationStatus) : null;

  const supabase = await createClient();
  let query = supabase
    .from("applications")
    .select("*, guardian:profiles!applications_guardian_id_fkey(guardian_name, phone, email)")
    .order("created_at", { ascending: false });
  if (status) query = query.eq("status", status);
  const { data, error } = await query.returns<Row[]>();
  if (error) return new Response("입단 신청을 불러오지 못했습니다.", { status: 500 });

  const rows = (data ?? []).map((a, i) => {
    const cls = CLASS_OPTIONS.find((c) => c.name === a.desired_class);
    return {
      No: i + 1,
      신청일시: formatDateTime(a.created_at),
      상태: STATUS_LABEL[a.status],
      "단원 이름": a.child_name,
      생년월일: a.child_birthdate ?? "",
      성별: a.gender ?? "",
      "원하는 반": cls ? `${cls.name} (${cls.day})` : (a.desired_class ?? ""),
      "소속 기관": a.school ?? "",
      "사는 동": a.neighborhood ?? "",
      "보호자 이름": a.guardian_name ?? a.guardian?.guardian_name ?? "",
      "단원과의 관계": a.guardian_relation ?? "",
      "보호자 연락처": a.guardian_phone ?? a.guardian?.phone ?? "",
      "회원 이메일": a.guardian?.email ?? "",
      가입경로: a.join_source ? `${a.join_source}${a.join_source_detail ? ` (${a.join_source_detail})` : ""}` : "",
      "소개해 준 사람": a.referrer ?? "",
      특이사항: a.notes ?? "",
      "개인정보 동의": ox(a.consent_privacy),
      "법정대리인 동의": ox(a.consent_guardian),
      "이름 게시 동의": ox(a.consent_name_listing),
      "초상권 동의": a.consent_media_channels && a.consent_media_press && a.consent_media_name ? "O" : a.consent_media_channels === undefined ? "" : "일부/X",
      심사일시: a.reviewed_at ? formatDateTime(a.reviewed_at) : "",
      "신청자 안내 문구": a.admin_note ?? "",
    };
  });
  const columns = Object.keys(rows[0] ?? emptyRow);
  const body = await rosterWorkbook([{ label: "전체", rows }], columns);

  const { year, month, day } = todayKst(new Date());
  const date = `${year}${String(month).padStart(2, "0")}${String(day).padStart(2, "0")}`;
  const name = `세종리틀싱어즈_입단신청_${status ? STATUS_LABEL[status] : "전체"}_${date}.xlsx`;
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="applications_${date}.xlsx"; filename*=UTF-8''${encodeURIComponent(name)}`,
      "Cache-Control": "private, no-store",
    },
  });
}

// 신청이 한 건도 없을 때 머리글만 있는 파일
const emptyRow = Object.fromEntries(
  ["No", "신청일시", "상태", "단원 이름", "생년월일", "성별", "원하는 반", "소속 기관", "사는 동", "보호자 이름", "단원과의 관계", "보호자 연락처", "회원 이메일", "가입경로", "소개해 준 사람", "특이사항", "개인정보 동의", "법정대리인 동의", "이름 게시 동의", "초상권 동의", "심사일시", "신청자 안내 문구"].map((k) => [k, ""]),
);

"use server";

import { revalidatePath } from "next/cache";
import { adminFor } from "@/lib/auth";
import { POPUP_BUCKET, POPUP_UPLOAD_RE, isPopupLink } from "@/lib/site-popups";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";

// 팝업은 최상위 관리자만 (DB 규칙·저장소 규칙에서도 한 번 더 막힘, 0034)
async function superAdminClient() {
  if (!(await adminFor("members"))) return null;
  return await createClient();
}

function refresh() {
  revalidatePath("/");
  revalidatePath("/admin/popups");
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// 브라우저에서 저장소에 올린 뒤 호출: 목록 맨 뒤에 '게시'로 추가
export async function addSitePopup(path: string, width: number, height: number, title: string): Promise<FormState> {
  const supabase = await superAdminClient();
  if (!supabase) return { error: "최상위 관리자만 올릴 수 있습니다." };
  if (!POPUP_UPLOAD_RE.test(String(path))) return { error: "이미지 정보가 올바르지 않습니다. 다시 올려 주세요." };
  if (![width, height].every((n) => Number.isInteger(n) && n > 0 && n <= 10000)) return { error: "이미지 크기 정보가 올바르지 않습니다." };
  const name = String(title ?? "").trim().slice(0, 200) || "팝업";
  const { data: last } = await supabase
    .from("site_popups")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle<{ sort_order: number }>();
  const { error } = await supabase
    .from("site_popups")
    .insert({ title: name, image_path: path, width, height, sort_order: (last?.sort_order ?? 0) + 1 });
  if (error) {
    await supabase.storage.from(POPUP_BUCKET).remove([path]);
    return { error: "팝업을 저장하지 못했습니다. (0034 SQL 실행 여부를 확인해 주세요)" };
  }
  refresh();
  return { success: "팝업을 추가했습니다. 아래에서 연결 주소·기간을 정해 주세요." };
}

export async function updateSitePopup(_prev: FormState, formData: FormData): Promise<FormState> {
  const supabase = await superAdminClient();
  if (!supabase) return { error: "최상위 관리자만 바꿀 수 있습니다." };
  const id = Number(formData.get("id"));
  const title = String(formData.get("title") ?? "").trim();
  const link = String(formData.get("link_url") ?? "").trim();
  const starts = String(formData.get("starts_on") ?? "").trim();
  const ends = String(formData.get("ends_on") ?? "").trim();
  if (!Number.isSafeInteger(id)) return { error: "잘못된 요청입니다." };
  if (!title || title.length > 200) return { error: "제목을 200자 이내로 입력해 주세요." };
  if (link && !isPopupLink(link)) return { error: "연결 주소는 /apply 처럼 사이트 안 경로나 https:// 주소로 입력해 주세요." };
  if ((starts && !DATE_RE.test(starts)) || (ends && !DATE_RE.test(ends))) return { error: "날짜를 확인해 주세요." };
  if (starts && ends && starts > ends) return { error: "게시 시작일이 종료일보다 늦습니다." };
  const { error } = await supabase
    .from("site_popups")
    .update({
      title,
      link_url: link || null,
      starts_on: starts || null,
      ends_on: ends || null,
      is_active: formData.get("is_active") === "on",
    })
    .eq("id", id);
  if (error) return { error: "저장하지 못했습니다." };
  refresh();
  return { success: "저장했습니다." };
}

// 위·아래로 한 칸 옮기기: 전체 순서를 1부터 다시 매김
export async function moveSitePopup(formData: FormData) {
  const supabase = await superAdminClient();
  const id = Number(formData.get("id"));
  const dir = formData.get("dir") === "up" ? -1 : 1;
  if (!supabase || !Number.isSafeInteger(id)) return;
  const { data } = await supabase.from("site_popups").select("id").order("sort_order").order("id");
  const ids = (data ?? []).map((r) => r.id as number);
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  await Promise.all(ids.map((pid, k) => supabase.from("site_popups").update({ sort_order: k + 1 }).eq("id", pid)));
  refresh();
}

export async function deleteSitePopup(formData: FormData) {
  const supabase = await superAdminClient();
  const id = Number(formData.get("id"));
  if (!supabase || !Number.isSafeInteger(id)) return;
  const { data } = await supabase.from("site_popups").delete().eq("id", id).select("image_path").maybeSingle<{ image_path: string }>();
  // 사이트 안 이미지(/images/popups/…)는 저장소 파일이 아니므로 지울 것이 없음
  if (data && POPUP_UPLOAD_RE.test(data.image_path)) await supabase.storage.from(POPUP_BUCKET).remove([data.image_path]);
  refresh();
}

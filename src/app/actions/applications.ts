"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import type { FormState } from "@/lib/types";
import { APPLY_CONSENT_VERSION, hasAllAdmissionConsents } from "@/lib/media-consent";
import { readApplicationFields } from "@/lib/application-form";

const PHOTO_BUCKET = "application-photos";

function text(formData: FormData, key: string, max: number) {
  const value = formData.get(key);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : null;
}

// 로그인 없이 입단 신청 (보호자 인적사항은 신청서에서 받음). 저장은 DB 함수가 값을 다시 검사하고 과다 제출을 막습니다.
export async function submitApplication(_prev: FormState, formData: FormData): Promise<FormState> {
  // 자동 입력 방지: 사람에게는 보이지 않는 칸이 채워져 있으면 저장하지 않음
  if (text(formData, "website", 200)) return { error: "신청을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요." };

  // 개인정보 수집·이용, 법정대리인, 이름 게시, 초상권 이용에 모두 동의해야 신청 가능
  if (!hasAllAdmissionConsents(formData)) {
    return { error: "개인정보 수집·이용, 이름 게시, 초상권 이용 동의에 모두 체크해 주세요." };
  }
  const fields = readApplicationFields(formData);
  if ("error" in fields) return fields;

  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_application", {
    p: {
      ...fields.values,
      consent_privacy: true,
      consent_guardian: true,
      consent_media_channels: true,
      consent_media_press: true,
      consent_media_name: true,
      consent_media_version: APPLY_CONSENT_VERSION,
      consent_name_listing: true,
    },
  });

  if (error) {
    if (error.message.includes("too_many")) {
      return { error: "짧은 시간에 신청이 많아 잠시 받을 수 없습니다. 잠시 후 다시 시도하거나 합창단에 문의해 주세요." };
    }
    console.error("입단 신청 저장 실패", error.message);
    return { error: "신청을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }

  // 개인정보가 주소창·기록에 남지 않도록 완료 화면 주소에는 아무것도 붙이지 않음
  redirect("/apply/done");
}

// 심사 대기 중인 본인 신청 취소 (RLS 가 본인·대기 상태만 허용)
export async function cancelApplication(formData: FormData) {
  const current = await getCurrentUser();
  if (!current) redirect("/login");

  const id = Number(formData.get("id"));
  if (!Number.isSafeInteger(id)) return;

  const supabase = await createClient();
  const { data: deleted } = await supabase
    .from("applications")
    .delete()
    .eq("id", id)
    .eq("guardian_id", current.user.id)
    .eq("status", "pending")
    .select("photo_path")
    .maybeSingle();

  if (deleted?.photo_path) {
    await supabase.storage.from(PHOTO_BUCKET).remove([deleted.photo_path]);
  }
  revalidatePath("/mypage");
}

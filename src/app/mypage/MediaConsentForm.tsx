"use client";

import { useActionState } from "react";
import { updateMyMediaConsent } from "@/app/actions/account";
import { FormMessage, SubmitButton } from "@/components/form";

// 이름 게시·초상권(①②③) 동의: 항목별 선택 없이 한 번에 동의 (입단 신청서와 같음)
export function MediaConsentForm({
  singer,
}: {
  singer: { id: number; consent_media_channels: boolean; consent_media_press: boolean; name_public: boolean; name_hidden?: boolean };
}) {
  const [state, action] = useActionState(updateMyMediaConsent, undefined);
  const agreed = singer.consent_media_channels && singer.consent_media_press && singer.name_public && !singer.name_hidden;
  if (agreed) {
    return (
      <p className="text-sm">
        현재 상태: <strong className="text-green-700">동의 완료</strong>
      </p>
    );
  }
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="singer_id" value={singer.id} />
      <p className="text-sm">
        현재 상태: <strong className="text-red-700">동의가 필요합니다</strong>
      </p>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="consent_all" required className="mt-1" />
        <span>위 단원 소개 이름 게시와 초상권(사진·영상) 이용(①②③)에 동의합니다.</span>
      </label>
      <FormMessage state={state} />
      <SubmitButton className="btn-outline text-sm" pendingText="저장 중...">
        동의하기
      </SubmitButton>
    </form>
  );
}

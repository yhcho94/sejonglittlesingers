"use client";

import { useActionState } from "react";
import { updateMyMediaConsent } from "@/app/actions/account";
import { AdmissionConsentChecks } from "@/components/AdmissionConsentChecks";
import { FormMessage, SubmitButton } from "@/components/form";

// 입단 필수 동의: 입단 신청서와 같은 내용·같은 체크 칸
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
      <div className="text-sm">
        <AdmissionConsentChecks />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-outline text-sm" pendingText="저장 중...">
        동의하기
      </SubmitButton>
    </form>
  );
}

"use client";

import { useState } from "react";

// 입단 필수 동의 체크: 모두 체크해야 제출됨 (브라우저 required + 서버에서 한 번 더 확인)
const CONSENT_CHECKS = [
  { name: "consent_privacy", text: "위 개인정보 수집·이용에 동의합니다." },
  {
    name: "consent_guardian",
    text: "본인은 신청 아동의 법정대리인으로서, 아동의 개인정보 처리에 동의합니다.",
  },
  {
    name: "consent_name_listing",
    text: "단원 소개에 단원의 이름과 반을 게시하는 데 동의합니다.",
  },
  {
    name: "consent_media",
    text: "위 초상권(사진·영상) 이용(①②③)에 동의합니다.",
  },
] as const;

export function AdmissionConsentChecks() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const all = CONSENT_CHECKS.every((c) => checked[c.name]);
  return (
    <div className="space-y-2 rounded-sm border border-line bg-white p-3">
      <label className="flex items-start gap-2 border-b border-line pb-2 font-semibold text-navy">
        <input
          type="checkbox"
          checked={all}
          onChange={(e) =>
            setChecked(
              Object.fromEntries(
                CONSENT_CHECKS.map((c) => [c.name, e.target.checked]),
              ),
            )
          }
          className="mt-1"
        />
        <span>위 내용에 모두 동의합니다.</span>
      </label>
      {CONSENT_CHECKS.map((c) => (
        <label key={c.name} className="flex items-start gap-2">
          <input
            type="checkbox"
            name={c.name}
            required
            checked={checked[c.name] ?? false}
            onChange={(e) =>
              setChecked((prev) => ({ ...prev, [c.name]: e.target.checked }))
            }
            className="mt-1"
          />
          <span>{c.text}</span>
        </label>
      ))}
    </div>
  );
}

"use client";

import { useActionState } from "react";
import { updateSitePopup } from "@/app/actions/site-popups";
import { FormMessage, SubmitButton } from "@/components/form";
import type { SitePopup } from "@/lib/site-popups";

export function PopupEditForm({ popup }: { popup: SitePopup }) {
  const [state, action] = useActionState(updateSitePopup, undefined);
  const id = (k: string) => `${k}_${popup.id}`;
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={popup.id} />
      <div>
        <label htmlFor={id("title")} className="label">
          제목 (이미지 설명, 화면 읽기 프로그램용)
        </label>
        <input id={id("title")} name="title" required maxLength={200} defaultValue={popup.title} className="input" />
      </div>
      <div>
        <label htmlFor={id("link")} className="label">
          이미지를 누르면 이동할 주소 (선택)
        </label>
        <input
          id={id("link")}
          name="link_url"
          maxLength={500}
          placeholder="/apply 또는 https://..."
          defaultValue={popup.link_url ?? ""}
          className="input"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={id("starts")} className="label">
            게시 시작일 (선택)
          </label>
          <input id={id("starts")} name="starts_on" type="date" defaultValue={popup.starts_on ?? ""} className="input" />
        </div>
        <div>
          <label htmlFor={id("ends")} className="label">
            게시 종료일 (선택)
          </label>
          <input id={id("ends")} name="ends_on" type="date" defaultValue={popup.ends_on ?? ""} className="input" />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_active" defaultChecked={popup.is_active} />
        <strong className="text-navy">게시</strong>
        <span className="text-ink-soft">— 체크를 풀면 지우지 않고 내려 둡니다</span>
      </label>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary px-4 py-2 text-sm" pendingText="저장 중...">
        저장
      </SubmitButton>
    </form>
  );
}

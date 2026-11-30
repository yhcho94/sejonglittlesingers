"use client";

import { useActionState, useState } from "react";
import { adminUpdateApplication } from "@/app/actions/admin";
import { FormMessage, SubmitButton } from "@/components/form";
import { CLASS_OPTIONS, GENDERS, GUARDIAN_RELATIONS } from "@/lib/application-fields";
import { JOIN_SOURCES } from "@/lib/join-source";
import type { Application } from "@/lib/types";

// 관리자가 보호자 대신 신청 내용 수정 (전화·문자로 받은 내용 반영)
export function ApplicationEditForm({ app }: { app: Application }) {
  const [state, action] = useActionState(adminUpdateApplication, undefined);
  const knownRelation = (GUARDIAN_RELATIONS as readonly string[]).includes(app.guardian_relation ?? "");
  const [relation, setRelation] = useState(knownRelation ? (app.guardian_relation ?? "") : app.guardian_relation ? "기타" : "");
  const [joinSource, setJoinSource] = useState(app.join_source ?? "");

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={app.id} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="보호자 이름" name="guardian_name" value={app.guardian_name} max={50} />
        <Field label="보호자 연락처" name="guardian_phone" value={app.guardian_phone} max={20} inputMode="tel" />
        <div>
          <label htmlFor="e_guardian_relation" className="label">
            단원과의 관계 *
          </label>
          <select
            id="e_guardian_relation"
            name="guardian_relation"
            required
            value={relation}
            onChange={(e) => setRelation(e.target.value)}
            className="input"
          >
            <option value="">선택해 주세요</option>
            {GUARDIAN_RELATIONS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
          {relation === "기타" && (
            <input
              name="guardian_relation_detail"
              required
              maxLength={20}
              defaultValue={knownRelation ? "" : (app.guardian_relation ?? "")}
              placeholder="관계 (예: 이모)"
              aria-label="관계 직접 입력"
              className="input mt-2"
            />
          )}
        </div>
        <Field label="단원 이름" name="child_name" value={app.child_name} max={50} />
        <Field label="생년월일" name="child_birthdate" value={app.child_birthdate} type="date" />
        <div>
          <label htmlFor="e_gender" className="label">
            성별 *
          </label>
          <select id="e_gender" name="gender" required defaultValue={app.gender ?? ""} className="input">
            <option value="">선택해 주세요</option>
            {GENDERS.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </div>
        <Field label="소속 기관(학교·유치원)" name="school" value={app.school} max={100} />
        <div>
          <label htmlFor="e_desired_class" className="label">
            원하는 반 *
          </label>
          <select id="e_desired_class" name="desired_class" required defaultValue={app.desired_class ?? ""} className="input">
            <option value="">선택해 주세요</option>
            {CLASS_OPTIONS.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name} ({c.day})
              </option>
            ))}
          </select>
        </div>
        <Field label="사는 동" name="neighborhood" value={app.neighborhood} max={50} />
        <div>
          <label htmlFor="e_join_source" className="label">
            가입경로 *
          </label>
          <select
            id="e_join_source"
            name="join_source"
            required
            value={joinSource}
            onChange={(e) => setJoinSource(e.target.value)}
            className="input"
          >
            <option value="">선택해 주세요</option>
            {JOIN_SOURCES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          {joinSource === "기타" && (
            <input
              name="join_source_detail"
              maxLength={100}
              defaultValue={app.join_source_detail ?? ""}
              placeholder="가입경로 직접 입력"
              aria-label="가입경로 직접 입력"
              className="input mt-2"
            />
          )}
        </div>
        <Field label="소개해 준 사람" name="referrer" value={app.referrer} max={100} required={false} />
      </div>
      <div>
        <label htmlFor="e_notes" className="label">
          특이사항
        </label>
        <textarea id="e_notes" name="notes" rows={3} maxLength={2000} defaultValue={app.notes ?? ""} className="input" />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary" pendingText="저장 중...">
        수정 내용 저장
      </SubmitButton>
    </form>
  );
}

function Field({
  label,
  name,
  value,
  max,
  type = "text",
  required = true,
  inputMode,
}: {
  label: string;
  name: string;
  value: string | null | undefined;
  max?: number;
  type?: string;
  required?: boolean;
  inputMode?: "tel";
}) {
  return (
    <div>
      <label htmlFor={`e_${name}`} className="label">
        {label}
        {required && " *"}
      </label>
      <input
        id={`e_${name}`}
        name={name}
        type={type}
        required={required}
        maxLength={max}
        inputMode={inputMode}
        defaultValue={value ?? ""}
        className="input"
      />
    </div>
  );
}

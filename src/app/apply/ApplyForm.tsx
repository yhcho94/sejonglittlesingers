"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { submitApplication } from "@/app/actions/applications";
import { FormMessage, SubmitButton } from "@/components/form";
import { MEDIA_CONSENT_YEARS } from "@/lib/media-consent";
import { AUDITION_EMAIL, CLASS_OPTIONS, GENDERS, GUARDIAN_RELATIONS } from "@/lib/application-fields";
import { JOIN_SOURCES } from "@/lib/join-source";

export function ApplyForm() {
  const [joinSource, setJoinSource] = useState("");
  const [relation, setRelation] = useState("");
  const [state, action] = useActionState(submitApplication, undefined);

  return (
    <form action={action} className="space-y-7">
      {/* 자동 입력(스팸) 방지용: 사람에게는 보이지 않는 칸 */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="website">웹사이트</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <fieldset className="space-y-4">
        <legend className="mb-2 text-lg font-bold text-navy">보호자 정보</legend>
        <p className="-mt-2 text-xs text-ink-soft">심사 결과는 이 연락처로 전화·문자·카카오톡으로 안내합니다.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="guardian_name" className="label">보호자 이름 *</label>
            <input id="guardian_name" name="guardian_name" required maxLength={50} autoComplete="name" className="input" />
          </div>
          <div>
            <label htmlFor="guardian_phone" className="label">보호자 연락처 *</label>
            <input
              id="guardian_phone"
              name="guardian_phone"
              type="tel"
              required
              pattern="[0-9\-]{9,20}"
              placeholder="010-0000-0000"
              autoComplete="tel"
              className="input"
            />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="guardian_relation" className="label">단원과의 관계 *</label>
            <select
              id="guardian_relation"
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
          </div>
          {relation === "기타" && (
            <div>
              <label htmlFor="guardian_relation_detail" className="label">관계 직접 입력 *</label>
              <input id="guardian_relation_detail" name="guardian_relation_detail" required maxLength={20} placeholder="예: 이모" className="input" />
            </div>
          )}
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-2 text-lg font-bold text-navy">단원(자녀) 정보</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="child_name" className="label">이름 *</label>
            <input id="child_name" name="child_name" required maxLength={50} className="input" />
          </div>
          <div>
            <label htmlFor="child_birthdate" className="label">생년월일 *</label>
            <input
              id="child_birthdate"
              name="child_birthdate"
              type="date"
              required
              className="input"
            />
          </div>
        </div>

        <div role="radiogroup" aria-labelledby="gender-label">
          <p id="gender-label" className="label">성별 *</p>
          <div className="flex gap-3">
            {GENDERS.map((g) => (
              <label key={g} className="flex flex-1 cursor-pointer items-center gap-2 rounded-sm border border-line bg-white px-3 py-2.5 text-sm has-[:checked]:border-navy has-[:checked]:bg-cream">
                <input type="radio" name="gender" value={g} required />
                {g}
              </label>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="school" className="label">소속 기관 *</label>
            <input id="school" name="school" required maxLength={100} placeholder="예: ○○초등학교, ○○유치원" className="input" />
          </div>
          <div>
            <label htmlFor="neighborhood" className="label">사는 동 *</label>
            <input id="neighborhood" name="neighborhood" required maxLength={50} placeholder="예: 소담동" className="input" />
          </div>
        </div>

        <div role="radiogroup" aria-labelledby="class-label">
          <p id="class-label" className="label">원하는 반 *</p>
          <p className="mb-2 text-xs text-ink-soft">반별 남은 자리만큼 선착순으로 배정합니다.</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {CLASS_OPTIONS.map((c) => (
              <label key={c.name} className="flex cursor-pointer items-center gap-2 rounded-sm border border-line bg-white px-3 py-2.5 text-sm has-[:checked]:border-navy has-[:checked]:bg-cream">
                <input type="radio" name="desired_class" value={c.name} required />
                {c.name} <span className="text-ink-soft">({c.day})</span>
              </label>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="join_source" className="label">가입경로 *</label>
            <select
              id="join_source"
              name="join_source"
              required
              value={joinSource}
              onChange={(e) => setJoinSource(e.target.value)}
              className="input"
            >
              <option value="">어떻게 알게 되셨나요?</option>
              {JOIN_SOURCES.map((j) => (
                <option key={j}>{j}</option>
              ))}
            </select>
          </div>
          {joinSource === "기타" && (
            <div>
              <label htmlFor="join_source_detail" className="label">기타 가입경로</label>
              <input
                id="join_source_detail"
                name="join_source_detail"
                maxLength={100}
                placeholder="어떻게 알게 되셨는지 적어 주세요"
                className="input"
              />
            </div>
          )}
        </div>
        <div>
          <label htmlFor="referrer" className="label">소개해 준 단원·보호자 (선택)</label>
          <input
            id="referrer"
            name="referrer"
            maxLength={100}
            placeholder="예: 홍길동(화음반) 어머니 — 지인 우선권 확인용"
            className="input"
          />
        </div>
        <div>
          <label htmlFor="notes" className="label">특이사항 (선택)</label>
          <textarea
            id="notes"
            name="notes"
            rows={4}
            maxLength={2000}
            placeholder="합창·음악 경력, 성격, 선생님이 알아 두면 좋은 점"
            className="input"
          />
          <p className="mt-1 text-xs text-ink-soft">
            알레르기 등 건강에 관한 내용은 이곳에 적지 말고, 입단 후 담당 선생님께 직접 알려 주세요.
          </p>
        </div>
      </fieldset>

      <fieldset className="space-y-4 rounded-sm bg-cream p-4 text-sm">
        <legend className="sr-only">개인정보 수집·이용 및 이름 게시·초상권 이용 동의</legend>
        <p className="font-semibold text-navy">개인정보 수집·이용 및 이름 게시·초상권 이용 동의</p>

        <div>
          <p className="font-medium">1. 개인정보 수집·이용</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-ink-soft">
            <li>
              수집 항목: 보호자 이름·연락처·단원과의 관계, 단원 이름, 생년월일, 성별, 소속 기관, 원하는 반, 사는 동, 가입경로,
              소개해 준 사람·특이사항(적은 경우), 오디션 동영상(이메일로 제출)
            </li>
            <li>이용 목적: 입단 신청 접수·오디션 심사 및 결과 안내(전화·문자·카카오톡), 합창단 운영</li>
            <li>보유 기간: 개인정보처리방침에 따름 (오디션 동영상은 심사 결과를 정한 날부터 30일 이내 삭제)</li>
          </ul>
        </div>

        <div>
          <p className="font-medium">2. 단원 소개 이름 게시</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-ink-soft">
            <li>입단이 승인되면 홈페이지 &lsquo;단원 소개&rsquo;에 단원의 이름과 반을 게시합니다.</li>
          </ul>
        </div>

        <div>
          <p className="font-medium">3. 초상권(사진·영상) 이용 (동의일부터 {MEDIA_CONSENT_YEARS}년)</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-ink-soft">
            <li>목적: 합창단 공연·활동 기록과 홍보</li>
            <li>항목: 단원의 얼굴이 나온 사진·영상, 단원 이름</li>
            <li>① 공식 채널 게시: 공연·연습·행사 중 촬영한 사진과 영상을 합창단 홈페이지, 유튜브, 네이버 블로그·카페와 앨범·뮤직비디오에 게시</li>
            <li>② 언론·홍보물: 위 사진과 영상을 언론 보도 자료와 외부 홍보물(공연 포스터·리플릿, 후원·협력 기관 홍보 등)에 사용</li>
            <li>③ 이름 표시: 사진·영상 게시물과 영상 자막에 단원 이름을 표시</li>
            <li>
              이용 기간: 동의한 날부터 {MEDIA_CONSENT_YEARS}년. 기간이 끝나면 다시 동의를 받으며, 다시 동의하지 않으면 새로 게시하지
              않습니다.
            </li>
            <li>
              동의 후에도 철회를 요청할 수 있습니다. 철회하면 이후 새 게시물에는 사용하지 않고, 요청하시면 이미 올린 게시물도
              삭제하거나 얼굴을 가립니다.
            </li>
            <li>이미 배포된 앨범·인쇄물·언론 기사처럼 합창단이 회수할 수 없는 경우가 있습니다.</li>
            <li>관객·언론 등 다른 사람이 공연장에서 촬영한 사진·영상은 합창단이 관리할 수 없습니다.</li>
          </ul>
        </div>

        <p className="text-ink-soft">
          위 1~3 항목에 모두 동의해야 입단을 신청할 수 있습니다.{" "}
          <Link href="/privacy" target="_blank" className="underline">
            개인정보처리방침
          </Link>
        </p>

        <ConsentChecks />
      </fieldset>

      <section className="rounded-sm border border-gold/60 bg-gold-soft/50 p-4 text-sm leading-relaxed">
        <h2 className="font-semibold text-navy">🎵 오디션 동영상 제출 안내</h2>
        <p className="mt-2">반주에 맞춰 자유곡 1곡을 부르는 모습을 촬영하여 이메일로 보내 주세요.</p>
        <p className="mt-2">
          📩 제출 이메일:{" "}
          <a href={`mailto:${AUDITION_EMAIL}`} className="font-semibold text-navy underline">
            {AUDITION_EMAIL}
          </a>
        </p>
        <p className="mt-2 text-ink-soft">※ 메일 제목에 지원자 이름과 생년월일을 기재해 주세요.</p>
        <p className="mt-1 text-ink-soft">※ 지원서와 동영상이 모두 접수되어야 심사가 진행됩니다.</p>
      </section>

      <FormMessage state={state} />
      <SubmitButton pendingText="신청서 제출 중...">입단 신청서 제출</SubmitButton>
    </form>
  );
}

// 동의 체크: 모두 체크해야 제출됨 (브라우저 required + 서버에서 한 번 더 확인)
const CONSENT_CHECKS = [
  { name: "consent_privacy", text: "위 개인정보 수집·이용에 동의합니다." },
  { name: "consent_guardian", text: "본인은 신청 아동의 법정대리인으로서, 아동의 개인정보 처리에 동의합니다." },
  { name: "consent_name_listing", text: "단원 소개에 단원의 이름과 반을 게시하는 데 동의합니다." },
  { name: "consent_media", text: "위 초상권(사진·영상) 이용(①②③)에 동의합니다." },
] as const;

function ConsentChecks() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const all = CONSENT_CHECKS.every((c) => checked[c.name]);
  return (
    <div className="space-y-2 rounded-sm border border-line bg-white p-3">
      <label className="flex items-start gap-2 border-b border-line pb-2 font-semibold text-navy">
        <input
          type="checkbox"
          checked={all}
          onChange={(e) => setChecked(Object.fromEntries(CONSENT_CHECKS.map((c) => [c.name, e.target.checked])))}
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
            onChange={(e) => setChecked((prev) => ({ ...prev, [c.name]: e.target.checked }))}
            className="mt-1"
          />
          <span>{c.text}</span>
        </label>
      ))}
    </div>
  );
}

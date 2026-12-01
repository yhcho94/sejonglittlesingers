import Link from "next/link";
import { MEDIA_CONSENT_YEARS } from "@/lib/media-consent";

// 입단 필수 동의 내용: 개인정보 수집·이용 · 단원 소개 이름 게시 · 초상권(사진·영상) 이용 (입단 신청서·마이페이지 공통)
// 문구를 바꾸면 lib/media-consent.ts 의 APPLY_CONSENT_VERSION 도 올려 주세요.
export function AdmissionConsentTerms() {
  return (
    <>
      <div>
        <p className="font-medium">1. 개인정보 수집·이용</p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-ink-soft">
          <li>
            수집 항목: 보호자 이름·연락처·단원과의 관계, 단원 이름, 생년월일,
            성별, 소속 기관, 원하는 반, 사는 동, 가입경로, 소개해 준
            사람·특이사항(적은 경우), 오디션 동영상(이메일로 제출)
          </li>
          <li>
            이용 목적: 입단 신청 접수·오디션 심사 및 결과
            안내(전화·문자·카카오톡), 합창단 운영
          </li>
          <li>
            보유 기간: 개인정보처리방침에 따름 (오디션 동영상은 심사 결과를 정한
            날부터 30일 이내 삭제)
          </li>
        </ul>
      </div>

      <div>
        <p className="font-medium">2. 단원 소개 이름 게시</p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-ink-soft">
          <li>
            입단이 승인되면 홈페이지 &lsquo;단원 소개&rsquo;에 단원의 이름과
            반을 게시합니다.
          </li>
        </ul>
      </div>

      <div>
        <p className="font-medium">
          3. 초상권(사진·영상) 이용 (동의일부터 {MEDIA_CONSENT_YEARS}
          년)
        </p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-ink-soft">
          <li>목적: 합창단 공연·활동 기록과 홍보</li>
          <li>항목: 단원의 얼굴이 나온 사진·영상, 단원 이름</li>
          <li>
            ① 공식 채널 게시: 공연·연습·행사 중 촬영한 사진과 영상을 합창단
            홈페이지, 유튜브, 네이버 블로그·카페와 앨범·뮤직비디오에 게시
          </li>
          <li>
            ② 언론·홍보물: 위 사진과 영상을 언론 보도 자료와 외부 홍보물(공연
            포스터·리플릿, 후원·협력 기관 홍보 등)에 사용
          </li>
          <li>③ 이름 표시: 사진·영상 게시물과 영상 자막에 단원 이름을 표시</li>
          <li>
            이용 기간: 동의한 날부터 {MEDIA_CONSENT_YEARS}년. 기간이 끝나면 다시
            동의를 받으며, 다시 동의하지 않으면 새로 게시하지 않습니다.
          </li>
          <li>
            이미 배포된 앨범·인쇄물·언론 기사처럼 합창단이 회수할 수 없는 경우가
            있습니다.
          </li>
          <li>
            관객·언론 등 다른 사람이 공연장에서 촬영한 사진·영상은 합창단이
            관리할 수 없습니다.
          </li>
        </ul>
      </div>

      <div className="rounded-sm border border-gold/50 bg-white/70 p-3">
        <p className="font-medium text-navy">
          2·3 항목을 입단 필수로 받는 이유
        </p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-ink-soft">
          <li>
            합창단은 여러 단원이 함께 무대에 서는 단체 활동이라, 공연·연습·행사
            사진과 영상에는 대부분 여러 단원이 함께 나옵니다.
          </li>
          <li>
            공연 녹화, 방송·언론 취재, 행사 기록 촬영은 미리 알 수 없이 수시로
            이루어지며, 합창단 홍보와 운영(후원·협력 기관 보고, 단원 모집 등)에
            꼭 필요합니다.
          </li>
          <li>
            한 단원이라도 동의하지 않으면 그 단원이 나온 단체 사진·영상 전체를
            쓸 수 없게 되어, 다른 모든 단원의 활동 기록과 홍보까지 막히게
            됩니다.
          </li>
          <li>
            그래서 입단할 때 이 내용에 동의하신 분에 한해 입단을 받고 있습니다.
            동의를 원하지 않으시면 입단하지 않으실 수 있으며, 입단 후 동의를
            철회하시면 단원 활동을 계속할 수 없어 퇴단 처리됩니다.
          </li>
        </ul>
      </div>

      <p className="text-ink-soft">
        위 1~3 항목은 입단 필수 사항으로, 모두 동의해야 입단을 신청할 수
        있습니다.{" "}
        <Link href="/privacy" target="_blank" className="underline">
          개인정보처리방침
        </Link>
      </p>
    </>
  );
}

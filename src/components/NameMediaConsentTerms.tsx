import { MEDIA_CONSENT_YEARS } from "@/lib/media-consent";

// 단원 소개 이름 게시 · 초상권(사진·영상) 이용 동의 내용 (입단 신청서·마이페이지 공통, 모두 필수)
// 문구를 바꾸면 lib/media-consent.ts 의 APPLY_CONSENT_VERSION 도 올려 주세요.
export function NameMediaConsentTerms({ first = 1 }: { first?: number }) {
  return (
    <>
      <div>
        <p className="font-medium">{first}. 단원 소개 이름 게시</p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-ink-soft">
          <li>
            입단이 승인되면 홈페이지 &lsquo;단원 소개&rsquo;에 단원의 이름과
            반을 게시합니다.
          </li>
        </ul>
      </div>

      <div>
        <p className="font-medium">
          {first + 1}. 초상권(사진·영상) 이용 (동의일부터 {MEDIA_CONSENT_YEARS}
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
            동의 후에도 철회를 요청할 수 있습니다. 철회하면 이후 새 게시물에는
            사용하지 않고, 요청하시면 이미 올린 게시물도 삭제하거나 얼굴을
            가립니다.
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
    </>
  );
}

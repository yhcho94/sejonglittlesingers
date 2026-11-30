-- 입단 신청서를 관리자가 대신 수정 (보호자는 계정 없이 신청하므로 직접 고칠 수 없음)
-- SQL Editor 에서 이 파일 전체를 실행합니다. 여러 번 실행해도 안전합니다. (0034 다음에 실행)
--
-- 수정 가능한 칸만 열어 줍니다. 수정 자체는 기존 규칙대로 '입단 신청' 메뉴 권한 관리자만 됩니다.
-- (applications 의 update 정책: 0001 '관리자 심사'(최상위) · 0020 '메뉴 권한 관리자'(applications))
grant update (
  guardian_name, guardian_relation, guardian_phone,
  child_name, child_birthdate, gender, school, desired_class, neighborhood,
  referrer, notes, join_source, join_source_detail
) on public.applications to authenticated;

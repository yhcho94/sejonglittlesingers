-- 첫 화면 팝업: 최상위 관리자가 이미지 · 연결 주소 · 게시 기간 · 순서를 정함
-- SQL Editor 에서 이 파일 전체를 실행합니다. 여러 번 실행해도 안전합니다. (0033 다음에 실행)
--
-- 1) site_popups: 팝업 목록. 누구나 '게시' 팝업만 읽고, 수정은 최상위 관리자만
--    이미지: 저장소 site-assets 의 popups/<uuid>.<확장자> 또는 사이트 안 /images/popups/<파일>
--    기간: starts_on ~ ends_on (한국 날짜, 비우면 제한 없음)
-- 2) 저장소 site-assets(0027, 공개 읽기·2MB): popups/ 경로 올리기·목록·삭제는 최상위 관리자만
-- 3) 2027년도 5기 신입생 모집 포스터를 첫 팝업으로 한 번만 넣음 (지워도 재실행 시 되살아나지 않음)

-- ─────────────────────────────────────────────
-- 1) 팝업 목록
-- ─────────────────────────────────────────────
create table if not exists public.site_popups (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 200),
  image_path text not null check (
    image_path ~ '^popups/[0-9a-f-]{36}\.(png|jpg|webp)$'
    or image_path ~ '^/images/popups/[A-Za-z0-9._-]+\.(png|jpg|webp)$'
  ),
  width integer not null check (width between 1 and 10000),
  height integer not null check (height between 1 and 10000),
  link_url text check (
    link_url is null
    or (char_length(link_url) <= 500 and (link_url ~ '^https?://[^[:space:]<>"]+$' or link_url ~ '^/[^/\\[:space:]<>"][^[:space:]<>"]*$' or link_url = '/'))
  ),
  starts_on date,
  ends_on date,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint site_popups_period check (starts_on is null or ends_on is null or starts_on <= ends_on)
);
alter table public.site_popups enable row level security;

-- 익명은 is_admin() 을 실행할 수 없으므로(0024) 익명·로그인 정책을 나눔
drop policy if exists "팝업 공개 조회" on public.site_popups;
create policy "팝업 공개 조회" on public.site_popups
  for select to anon
  using (is_active);

drop policy if exists "팝업 회원 조회" on public.site_popups;
create policy "팝업 회원 조회" on public.site_popups
  for select to authenticated
  using (is_active or (select public.is_admin()));

drop policy if exists "최상위 관리자 팝업 관리" on public.site_popups;
create policy "최상위 관리자 팝업 관리" on public.site_popups
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

grant select on public.site_popups to anon, authenticated;
grant insert, update, delete on public.site_popups to authenticated;

-- ─────────────────────────────────────────────
-- 2) 팝업 이미지 저장소 (site-assets 의 popups/ 경로)
-- ─────────────────────────────────────────────
drop policy if exists "최상위 관리자 팝업 이미지 업로드" on storage.objects;
create policy "최상위 관리자 팝업 이미지 업로드" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'site-assets'
    and name ~ '^popups/[0-9a-f-]{36}\.(png|jpg|webp)$'
    and (select public.is_admin())
  );
-- 조회·삭제는 0027 의 site-assets 최상위 관리자 정책이 그대로 적용됨

-- ─────────────────────────────────────────────
-- 3) 첫 팝업: 2027년도 5기 신입생 모집 (한 번만)
-- ─────────────────────────────────────────────
do $$
begin
  if exists (select 1 from public.site_settings where key = 'site_popups_seeded') then
    return;
  end if;
  insert into public.site_popups (title, image_path, width, height, link_url, starts_on, ends_on, is_active, sort_order)
  values ('2027년도 세종 리틀싱어즈 5기 신입생 모집', '/images/popups/2027-recruit-5th.jpg', 1055, 1491, '/apply', null, null, true, 1);
  insert into public.site_settings (key, value) values ('site_popups_seeded', 'true');
end;
$$;

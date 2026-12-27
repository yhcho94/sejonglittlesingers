import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { galleryUrl, getAlbum } from "@/lib/gallery";
import { PhotoGrid } from "./PhotoGrid";

async function load(id: string) {
  const data = await getAlbum(Number(id));
  // 관리자로 로그인해 있어도 비공개 앨범은 공개 화면에 보이지 않게
  return data && data.album.is_published ? data : null;
}

export async function generateMetadata({ params }: PageProps<"/gallery/[id]">): Promise<Metadata> {
  const data = await load((await params).id);
  if (!data) return { title: "사진 갤러리" };
  const cover = data.photos.find((p) => p.id === data.album.cover_photo_id) ?? data.photos[0];
  const { album } = data;
  return {
    title: `${album.title} · 사진 갤러리`,
    // 설명이 없으면 날짜·장소·사진 수로 앨범마다 다른 설명을 만들어 검색엔진이 서로 다른 페이지로 보게 함
    description:
      album.description ??
      [album.taken_on?.replaceAll("-", ". "), album.venue, `${album.title} 사진 ${data.photos.length}장`].filter(Boolean).join(" · "),
    alternates: { canonical: `/gallery/${album.id}` },
    openGraph: cover ? { images: [{ url: galleryUrl(cover.path), width: cover.width, height: cover.height }] } : undefined,
  };
}

export default async function AlbumPage({ params }: PageProps<"/gallery/[id]">) {
  const data = await load((await params).id);
  if (!data) notFound();
  const { album, photos } = data;

  return (
    <>
      <PageHeader
        eyebrow={album.taken_on ? album.taken_on.replaceAll("-", ". ") : "Gallery"}
        title={album.title}
        description={album.description ?? undefined}
      />
      <section className="py-7 md:py-10">
        <div className="container-page">
          <div className="mb-6 flex items-center justify-between text-sm">
            <Link href="/gallery" className="text-ink-soft hover:text-navy">
              ← 사진 갤러리
            </Link>
            <span className="flex flex-wrap items-center justify-end gap-x-4 text-ink-soft">
              {album.venue && <span>{album.venue}</span>}
              <span>사진 {photos.length}장</span>
              {album.post_url && (
                <a href={album.post_url} target="_blank" rel="noopener noreferrer" className="text-navy underline-offset-4 hover:underline">
                  블로그 글 보기 ↗
                </a>
              )}
            </span>
          </div>
          <PhotoGrid
            title={album.title}
            photos={photos.map((p) => ({
              id: p.id,
              src: galleryUrl(p.path),
              thumb: galleryUrl(p.thumb_path),
              width: p.width,
              height: p.height,
              caption: p.caption,
            }))}
          />
        </div>
      </section>
    </>
  );
}

import { deleteSitePopup, moveSitePopup } from "@/app/actions/site-popups";
import { ConfirmButton } from "@/components/ConfirmButton";
import { requireAdmin } from "@/lib/auth";
import { listSitePopups } from "@/lib/content";
import { isPopupLive, popupImageUrl, todayKst } from "@/lib/site-popups";
import { PopupEditForm } from "./PopupEditForm";
import { PopupUploader } from "./PopupUploader";

// 최상위 관리자: 첫 화면 팝업 (이미지 올리기 · 연결 주소 · 게시 기간 · 순서 · 삭제)
export default async function PopupsPage() {
  await requireAdmin("members");
  const popups = await listSitePopups();
  const today = todayKst();

  return (
    <>
      <h1 className="mb-2 text-2xl font-bold text-navy">팝업</h1>
      <p className="mb-6 text-sm text-ink-soft">
        홈페이지 첫 화면에 들어오면 게시 중인 팝업이 뜹니다. 여러 개면 위에서부터 차례로 넘겨 볼 수 있습니다. 팝업 아래에는
        &lsquo;하루 동안 보지 않기&rsquo;와 &lsquo;닫기&rsquo;가 있습니다.
      </p>

      <section className="card mb-8">
        <h2 className="mb-4 font-bold text-navy">새 팝업</h2>
        <PopupUploader />
      </section>

      <h2 className="mb-4 font-bold text-navy">팝업 {popups.length}개</h2>
      {popups.length === 0 ? (
        <p className="card text-center text-sm text-ink-soft">아직 팝업이 없습니다.</p>
      ) : (
        <ol className="space-y-4">
          {popups.map((p, i) => {
            const live = isPopupLive(p, today);
            return (
              <li key={p.id} className="card grid gap-5 md:grid-cols-[180px_1fr]">
                <div>
                  {/* eslint-disable-next-line @next/next/no-img-element -- 관리자 미리보기 */}
                  <img src={popupImageUrl(p.image_path)} alt="" className="w-full border border-line" loading="lazy" />
                  <p className={`mt-2 text-center text-xs font-bold ${live ? "text-green-700" : "text-ink-soft"}`}>
                    {live ? "● 지금 게시 중" : !p.is_active ? "게시 안 함" : p.starts_on && p.starts_on > today ? "게시 예정" : "기간 끝남"}
                  </p>
                </div>
                <div>
                  <PopupEditForm popup={p} />
                  <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-line pt-3 text-xs">
                    <span className="text-ink-soft">순서 {i + 1}</span>
                    <form action={moveSitePopup}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="dir" value="up" />
                      <button disabled={i === 0} className="text-navy underline disabled:opacity-30">
                        ▲ 위로
                      </button>
                    </form>
                    <form action={moveSitePopup}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="dir" value="down" />
                      <button disabled={i === popups.length - 1} className="text-navy underline disabled:opacity-30">
                        ▼ 아래로
                      </button>
                    </form>
                    <form action={deleteSitePopup} className="ml-auto">
                      <input type="hidden" name="id" value={p.id} />
                      <ConfirmButton message={`'${p.title}' 팝업을 삭제할까요?`} className="text-red-700 underline">
                        삭제
                      </ConfirmButton>
                    </form>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
}

"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

export type HomePopupItem = { id: number; title: string; src: string; width: number; height: number; link: string | null };

const HIDE_KEY = "sls-popup-hide-until";
const DAY = 24 * 60 * 60 * 1000;

const noop = () => () => {};

function hiddenNow() {
  try {
    return Number(localStorage.getItem(HIDE_KEY) ?? 0) > Date.now();
  } catch {
    return false;
  }
}

// 첫 화면 팝업: 게시 중인 팝업을 차례로 보여 줌. 아래에 '하루 동안 보지 않기' · '닫기'
// 하루 동안 보지 않기 = 이 기기에서 24시간 동안 뜨지 않음 (Esc · 바깥 누르기 = 닫기)
export function HomePopup({ items }: { items: HomePopupItem[] }) {
  const [closed, setClosed] = useState(false);
  const [index, setIndex] = useState(0);
  const closeBtn = useRef<HTMLButtonElement>(null);
  // 저장된 '보지 않기'는 브라우저에서만 알 수 있으므로 서버 화면에서는 닫힌 상태로 그림
  const hidden = useSyncExternalStore(noop, hiddenNow, () => true);
  const open = items.length > 0 && !hidden && !closed;

  const close = useCallback(() => setClosed(true), []);
  const hideForDay = () => {
    try {
      localStorage.setItem(HIDE_KEY, String(Date.now() + DAY));
    } catch {}
    close();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    closeBtn.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  if (!open) return null;
  const item = items[index];
  const many = items.length > 1;
  const move = (d: number) => setIndex((i) => (i + d + items.length) % items.length);

  // eslint-disable-next-line @next/next/no-img-element -- 관리자가 올린 팝업 이미지 (저장소 주소)
  const image = <img src={item.src} alt={item.title} width={item.width} height={item.height} className="block max-h-[calc(100svh-9rem)] w-full object-contain" />;
  const external = item.link && /^https?:\/\//.test(item.link);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      data-print-hide
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="w-full max-w-[min(26rem,calc((100svh-9rem)*0.75))] min-w-[17rem] overflow-hidden rounded-md bg-white shadow-2xl">
        <div className="relative bg-navy-dark">
          {!item.link ? (
            image
          ) : external ? (
            <a href={item.link} target="_blank" rel="noopener noreferrer" aria-label={`${item.title} (새 창)`}>
              {image}
            </a>
          ) : (
            <Link href={item.link} onClick={close}>
              {image}
            </Link>
          )}
          {many && (
            <>
              <button
                type="button"
                onClick={() => move(-1)}
                aria-label="이전 팝업"
                className="absolute top-1/2 left-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => move(1)}
                aria-label="다음 팝업"
                className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white"
              >
                ›
              </button>
              <span className="absolute right-2 bottom-2 rounded-full bg-black/55 px-2 py-0.5 text-xs text-white tabular-nums">
                {index + 1} / {items.length}
              </span>
            </>
          )}
        </div>
        <div className="flex divide-x divide-line border-t border-line text-sm">
          <button type="button" onClick={hideForDay} className="flex-1 py-3 text-ink-soft hover:bg-cream hover:text-navy">
            하루 동안 보지 않기
          </button>
          <button ref={closeBtn} type="button" onClick={close} className="flex-1 py-3 font-bold text-navy hover:bg-cream">
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}

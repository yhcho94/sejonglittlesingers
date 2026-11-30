"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { addSitePopup } from "@/app/actions/site-popups";
import { POPUP_BUCKET, POPUP_DIR, POPUP_MAX_BYTES } from "@/lib/site-popups";
import { createClient } from "@/lib/supabase/client";

const MAX_SIDE = 1600;

// 팝업 이미지 올리기: 긴 쪽 최대 1600px JPG 로 다시 저장 (사진 부가정보 제거, 휴대폰에서도 가볍게)
async function prepare(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  for (const q of [0.88, 0.8, 0.7]) {
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("convert"))), "image/jpeg", q),
    );
    if (blob.size <= POPUP_MAX_BYTES) return { blob, width: canvas.width, height: canvas.height };
  }
  throw new Error("size");
}

export function PopupUploader() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function upload(file: File | undefined) {
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return setMessage({ ok: false, text: "PNG, JPG, WEBP 이미지만 올릴 수 있습니다." });
    setBusy(true);
    setMessage(null);
    try {
      const { blob, width, height } = await prepare(file);
      const path = `${POPUP_DIR}/${crypto.randomUUID()}.jpg`;
      const { error } = await createClient()
        .storage.from(POPUP_BUCKET)
        .upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000", upsert: false });
      if (error) throw error;
      const res = await addSitePopup(path, width, height, file.name.replace(/\.[^.]+$/, ""));
      setMessage({ ok: Boolean(res?.success), text: res?.success ?? res?.error ?? "" });
      router.refresh();
    } catch (e) {
      setMessage({
        ok: false,
        text:
          e instanceof Error && e.message === "size"
            ? "이미지가 너무 큽니다. 크기를 줄여 다시 올려 주세요."
            : "올리지 못했습니다. (0034 SQL 실행 여부와 파일 형식을 확인해 주세요)",
      });
    }
    setBusy(false);
  }

  return (
    <div className="rounded-sm border-2 border-dashed border-line bg-ivory p-5 text-center">
      <label className={`btn-primary cursor-pointer ${busy ? "pointer-events-none opacity-60" : ""}`}>
        {busy ? "올리는 중..." : "팝업 이미지 올리기"}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          disabled={busy}
          onChange={(e) => {
            void upload(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      <p className="mt-3 text-xs text-ink-soft">PNG·JPG·WEBP · 세로 포스터(예: 1055×1491)도 휴대폰 화면에 맞춰 보입니다 · 파일 이름이 제목이 됩니다</p>
      {message && <p className={`mt-2 text-xs ${message.ok ? "text-green-700" : "text-red-700"}`}>{message.text}</p>}
    </div>
  );
}

"use client";

import { Gift, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "hoangduytech_gift_claimed";

/** Hộp quà (nội dung HTML admin nhập). Mỗi khách mở một lần. */
export function GiftBox({ gifts }: { gifts: string[] }) {
  const [available, setAvailable] = useState(false);
  const [html, setHtml] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    try {
      setAvailable(localStorage.getItem(STORAGE_KEY) !== "1");
    } catch {
      setAvailable(true);
    }
  }, []);

  useEffect(() => {
    if (html !== null && !dialog.current?.open) dialog.current?.showModal();
  }, [html]);

  async function open() {
    const picked = gifts[Math.floor(Math.random() * gifts.length)];
    const { default: DOMPurify } = await import("dompurify");
    setHtml(DOMPurify.sanitize(picked));
    setAvailable(false);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Chế độ riêng tư: bỏ qua
    }
  }

  if (!gifts.length) return null;

  return (
    <>
      {available ? (
        <button
          type="button"
          onClick={() => void open()}
          aria-label="Mở quà tặng"
          // Mobile: nằm trong trang để không che thẻ sản phẩm; desktop: nổi góc dưới trái
          className="btn-gold mx-auto mt-6 flex min-h-12 rounded-full px-6 md:fixed md:bottom-6 md:left-6 md:z-30 md:mt-0 md:min-h-14 md:animate-gold-pulse"
        >
          <Gift className="h-5 w-5" aria-hidden="true" />
          <span>Mở quà tặng</span>
        </button>
      ) : null}

      {html !== null ? (
        <dialog
          ref={dialog}
          onClose={() => setHtml(null)}
          aria-label="Quà tặng"
          className="w-[calc(100%-2rem)] max-w-md rounded-card border border-gold-400/30 bg-zinc-950 p-0 text-zinc-50 shadow-2xl shadow-gold-500/30 backdrop:bg-black/75"
        >
          <div className="p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 font-bold text-gold-300">
                <Gift className="h-5 w-5 text-gold-400" aria-hidden="true" />
                Quà tặng dành cho bạn
              </p>
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                aria-label="Đóng"
                className="flex h-11 w-11 items-center justify-center rounded-btn text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-3 rounded-btn border border-white/10 bg-white/5 p-4 text-[15px] text-zinc-200" dangerouslySetInnerHTML={{ __html: html }} />
          </div>
        </dialog>
      ) : null}
    </>
  );
}

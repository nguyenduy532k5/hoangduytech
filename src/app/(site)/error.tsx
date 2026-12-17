"use client";

import { ContactButtons } from "@/components/contact/ContactButtons";

export default function SiteError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="container-page section text-center">
      <h1 className="section-title">Trang đang gặp lỗi</h1>
      <p className="mt-2 text-zinc-400">Bạn nhắn shop để được báo giá, hoặc thử tải lại.</p>
      <ContactButtons position="trong" className="mt-6 justify-center" />
      <button type="button" onClick={reset} className="btn-outline mt-4">
        Thử lại
      </button>
    </div>
  );
}

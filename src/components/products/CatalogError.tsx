import { RotateCw, TriangleAlert } from "lucide-react";
import { ContactButtons } from "@/components/contact/ContactButtons";

/** Không tải được sản phẩm: nói rõ và đưa sẵn nút liên hệ */
export function CatalogError({ retryHref }: { retryHref: string }) {
  return (
    <div role="alert" className="rounded-card border border-gold-500/40 bg-zinc-950/90 p-6 text-center">
      <TriangleAlert className="mx-auto h-6 w-6 text-gold-400" aria-hidden="true" />
      <p className="mt-2 font-bold">Chưa tải được bảng giá</p>
      <p className="mt-1 text-[15px] text-zinc-400">Bạn nhắn shop để được báo giá ngay, hoặc thử tải lại trang.</p>
      <ContactButtons position="trong" className="mt-4 justify-center" />
      <a href={retryHref} className="btn mt-2 text-zinc-300 underline">
        <RotateCw className="h-4 w-4" aria-hidden="true" />
        Tải lại
      </a>
    </div>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-page section text-center">
      <h1 className="section-title">Không tìm thấy trang</h1>
      <p className="mt-2 text-zinc-400">Đường dẫn này không còn hoặc đã đổi.</p>
      <div className="mt-6 flex justify-center gap-2">
        <Link href="/san-pham" className="btn-gold">
          Xem sản phẩm
        </Link>
        <Link href="/lien-he" className="btn-outline">
          Liên hệ shop
        </Link>
      </div>
    </main>
  );
}

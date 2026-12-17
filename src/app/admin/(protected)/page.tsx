import { Card } from "@/components/ui/Card";

export default function Page() {
  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="text-lg font-semibold text-zinc-50">Tổng quan</div>
        <div className="mt-2 text-sm text-zinc-300">
          Ở menu bên trái: sửa sản phẩm và giá “Từ …”, quản lý danh sách AI, cập nhật
          Zalo/Telegram, giờ trực, nội dung web và ảnh phản hồi. Lưu xong web cập nhật ngay.
        </div>
      </Card>
    </div>
  );
}


import { getAdminToken } from "@/lib/admin/AdminAuthProvider";

export async function uploadImage(file: File, folder: "logos" | "testimonials") {
  const form = new FormData();
  form.set("folder", folder);
  form.set("file", file);

  const token = getAdminToken();
  const headers: HeadersInit = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch("/api/admin/products/upload", {
    method: "POST",
    body: form,
    headers,
  });
  const json = (await res.json().catch(() => null)) as any;
  if (!res.ok) throw new Error(json?.error ?? "Upload thất bại");
  return json.data as { publicUrl: string; path: string };
}

import type { Category, Order, Product, Profile, TimeEntry } from "@/types/domain";
import { getAdminToken } from "@/lib/admin/AdminAuthProvider";

/**
 * Fetch JSON từ Admin API với JWT Authorization header
 */
async function adminFetchJson<T>(input: RequestInfo, init?: RequestInit) {
  const token = getAdminToken();

  const headers: HeadersInit = {
    ...(init?.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(input, {
    ...init,
    headers,
  });

  const data = (await res.json().catch(() => null)) as any;

  if (!res.ok) {
    // Nếu unauthorized, có thể token hết hạn
    if (res.status === 401) {
      // Clear token và redirect đến login
      if (typeof window !== "undefined") {
        localStorage.removeItem("hoangduytech_admin_token");
        localStorage.removeItem("hoangduytech_admin_expires");
        window.location.href = "/admin/login";
      }
    }
    throw new Error(data?.error ?? "Admin API error");
  }

  return data as { data?: T; ok?: boolean };
}

function postJson<T>(url: string, body: unknown) {
  return adminFetchJson<T>(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });
}

export type ContentTable = "categories" | "products" | "testimonials";

export async function adminList<T>(table: ContentTable) {
  const res = await adminFetchJson<T[]>(`/api/admin/${table}`);
  return res.data ?? [];
}

export async function adminSave(table: ContentTable, values: Record<string, unknown>) {
  await postJson(`/api/admin/${table}`, values);
}

export async function adminReorder(table: ContentTable, ids: string[]) {
  await postJson(`/api/admin/${table}`, { reorder: ids });
}

export async function adminDelete(table: ContentTable, id: string) {
  await adminFetchJson(`/api/admin/${table}?id=${encodeURIComponent(id)}`, { method: "DELETE" });
}

export const adminListCategories = () => adminList<Category>("categories");
export const adminListProducts = () => adminList<Product>("products");

export async function adminGetSettings() {
  const res = await adminFetchJson<Record<string, unknown> | null>("/api/admin/settings");
  return res.data ?? null;
}

export async function adminUpdateSettings(input: Record<string, unknown>) {
  await postJson("/api/admin/settings", input);
}

export async function adminGetSchemaStatus() {
  const res = await adminFetchJson<{ migrated: boolean; file: string }>("/api/admin/schema");
  return res.data ?? null;
}

export async function adminListOrders() {
  const res = await adminFetchJson<Order[]>("/api/admin/orders");
  return res.data ?? [];
}

export async function adminUpsertOrder(input: Partial<Order> & { id?: string }) {
  await postJson("/api/admin/orders", input);
}

export async function adminDeleteOrder(id: string) {
  await adminFetchJson(`/api/admin/orders?id=${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function adminListTimeEntries() {
  const res = await adminFetchJson<{ profiles: Profile[]; timeEntries: TimeEntry[] }>(
    "/api/admin/attendance"
  );
  return res.data?.timeEntries ?? [];
}

export async function adminUpdateTimeEntry(input: {
  id: string;
  check_out_at?: string | null;
}) {
  await postJson("/api/admin/attendance", { type: "update_time_entry", ...input });
}

export async function adminListProfiles() {
  const res = await adminFetchJson<{ profiles: Profile[]; timeEntries: TimeEntry[] }>(
    "/api/admin/attendance"
  );
  return res.data?.profiles ?? [];
}

/**
 * Copy văn bản. Thử execCommand trước (chạy đồng bộ, hoạt động trong trình duyệt của app
 * Facebook / Zalo / TikTok), không được thì dùng Clipboard API.
 */
export function copyText(text: string, container?: Element | null): Promise<boolean> {
  const host = container ?? document.querySelector("dialog[open]") ?? document.body;
  const previous = document.activeElement as HTMLElement | null;
  const area = document.createElement("textarea");
  area.value = text;
  area.readOnly = true;
  area.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px";
  host.appendChild(area);
  area.focus({ preventScroll: true });
  area.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  previous?.focus?.({ preventScroll: true });

  if (ok) return Promise.resolve(true);
  if (!navigator.clipboard?.writeText) return Promise.resolve(false);
  return navigator.clipboard.writeText(text).then(
    () => true,
    () => false
  );
}

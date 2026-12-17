import { ContactProvider } from "@/components/contact/ContactProvider";
import { FloatingChat } from "@/components/contact/FloatingChat";
import { MobileContactBar } from "@/components/contact/MobileContactBar";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Tracking } from "@/components/tracking/Tracking";
import { getSettings } from "@/lib/catalog/server";

export const revalidate = 60;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();

  return (
    <ContactProvider
      config={{
        zaloNumbers: settings.zalo_numbers,
        telegramUsername: settings.telegram_username,
        hours: settings.support_hours,
        templates: { product: settings.message_template, general: settings.message_template_general }
      }}
    >
      <SiteHeader tagline={settings.slogan} />
      <main>{children}</main>
      <SiteFooter settings={settings} />
      <FloatingChat />
      <MobileContactBar />
      <Tracking />
    </ContactProvider>
  );
}

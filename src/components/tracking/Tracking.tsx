"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef } from "react";
import { captureAttribution, markTrackingReady, TRACKING_IDS, trackPageView } from "@/lib/tracking";

// ID chỉ gồm chữ, số, gạch nối: chặn chèn mã lạ vào script inline
const safe = (id: string | undefined) => (id && /^[A-Za-z0-9_-]+$/.test(id) ? id : null);

function buildBootstrap() {
  const gtm = safe(TRACKING_IDS.gtm);
  const ga4 = safe(TRACKING_IDS.ga4);
  const ads = safe(TRACKING_IDS.googleAds);
  const meta = safe(TRACKING_IDS.meta);
  const tiktok = safe(TRACKING_IDS.tiktok);
  const parts = ["window.dataLayer=window.dataLayer||[];"];

  if (gtm) {
    parts.push(
      `(function(w,d,s,l,i){w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`
    );
  }
  const gtagId = ga4 || ads;
  if (gtagId) {
    parts.push(
      `(function(){var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${gtagId}';document.head.appendChild(s);})();window.gtag=function(){window.dataLayer.push(arguments);};gtag('js',new Date());`,
      ga4 ? `gtag('config','${ga4}');` : "",
      ads ? `gtag('config','${ads}');` : ""
    );
  }
  if (meta) {
    parts.push(
      `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq.disablePushState=true;fbq('init','${meta}');`
    );
  }
  if (tiktok) {
    parts.push(
      `!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=i;ttq._t=ttq._t||{};ttq._t[e]=+new Date;var o=d.createElement("script");o.type="text/javascript";o.async=!0;o.src=i+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load('${tiktok}')}(window,document,'ttq');`
    );
  }
  return parts.join("\n");
}

export function Tracking() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    captureAttribution(window.location.search);
  }, []);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    trackPageView();
  }, [pathname]);

  return (
    <Script
      id="vnai-tracking"
      strategy="afterInteractive"
      // next/script gọi onReady TRƯỚC khi chèn script inline vào trang, nên phải hoãn một nhịp
      onReady={() => queueMicrotask(markTrackingReady)}
      dangerouslySetInnerHTML={{ __html: buildBootstrap() }}
    />
  );
}

"use client";

import { useEffect, useRef } from "react";
import { trackViewContent } from "@/lib/tracking";

export function TrackViewContent({ aiName }: { aiName: string }) {
  const sent = useRef<string | null>(null);

  useEffect(() => {
    if (sent.current === aiName) return;
    sent.current = aiName;
    trackViewContent(aiName);
  }, [aiName]);

  return null;
}

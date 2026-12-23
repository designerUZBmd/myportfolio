"use client";

import { useEffect, useRef } from "react";

/** Ovozsiz aylanadigan video, faqat ekranda ko'ringanda o'ynaydi */
export default function LoopVideo({ src, className }: { src: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { rootMargin: "80px 0px" }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);
  return <video ref={ref} src={src} className={className} muted loop playsInline preload="metadata" />;
}

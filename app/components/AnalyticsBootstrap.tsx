"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { trackEvent, trackPageView } from "@/app/lib/analytics";

function getVisitorId() {
  const storageKey = "ml_visitor_id";
  const existing = localStorage.getItem(storageKey);
  if (existing) return existing;

  const generated =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  localStorage.setItem(storageKey, generated);
  return generated;
}

type TrafficSource = "chatgpt" | "google" | "bing" | "direct" | "referral";

function detectTrafficSource(searchParams: URLSearchParams): TrafficSource {
  const utmSource = (searchParams.get("utm_source") || "").toLowerCase();
  if (utmSource.includes("chatgpt") || utmSource.includes("openai")) return "chatgpt";
  if (utmSource.includes("google")) return "google";
  if (utmSource.includes("bing")) return "bing";

  try {
    if (!document.referrer) return "direct";
    const hostname = new URL(document.referrer).hostname.toLowerCase();
    if (hostname === "chatgpt.com" || hostname.endsWith(".chatgpt.com") || hostname.endsWith(".openai.com")) return "chatgpt";
    if (hostname === "google.com" || hostname.includes(".google.")) return "google";
    if (hostname === "bing.com" || hostname.endsWith(".bing.com")) return "bing";
    if (hostname === window.location.hostname) return "direct";
    return "referral";
  } catch {
    return "referral";
  }
}

function recordFirstPartyPageView(path: string, source: TrafficSource) {
  try {
    const visitorId = getVisitorId();
    const payload = JSON.stringify({
      path,
      title: document.title,
      visitorId,
      source,
    });

    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/analytics/page-view", blob);
      return;
    }

    fetch("/api/analytics/page-view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Analytics must never block the page.
  }
}

export default function AnalyticsBootstrap() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const trackedScrollMarks = useRef<Set<number>>(new Set());
  const isInvoiceRoute = pathname === "/invoice" || pathname === "/invoice-login";

  useEffect(() => {
    if (isInvoiceRoute) return;
    const query = searchParams.toString();
    const path = query ? `${pathname}?${query}` : pathname;
    const source = detectTrafficSource(new URLSearchParams(query));

    trackedScrollMarks.current.clear();
    trackPageView(path);
    recordFirstPartyPageView(path, source);

    if (source === "chatgpt") {
      trackEvent("chatgpt_referral", { page_path: pathname });
    }

    if (pathname.startsWith("/blog/")) {
      trackEvent("view_blog_article", {
        page_path: path,
        blog_slug: pathname.split("/").filter(Boolean)[1],
      });
    }
  }, [isInvoiceRoute, pathname, searchParams]);

  useEffect(() => {
    if (isInvoiceRoute) return;
    const onScroll = () => {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      if (maxScroll <= 0) return;

      const scrollPercent = Math.round((window.scrollY / maxScroll) * 100);
      const marks = [25, 50, 75, 90];

      for (const mark of marks) {
        if (scrollPercent >= mark && !trackedScrollMarks.current.has(mark)) {
          trackedScrollMarks.current.add(mark);
          trackEvent("scroll_depth", {
            percent: mark,
            page_path: pathname,
          });
        }
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => window.removeEventListener("scroll", onScroll);
  }, [isInvoiceRoute, pathname]);

  return null;
}

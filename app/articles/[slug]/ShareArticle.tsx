"use client";

import { useState } from "react";

export default function ShareArticle() {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }
  return <button onClick={share} className="rounded-full border border-sky-300/30 px-5 py-2.5 text-sm font-semibold text-sky-200 transition hover:bg-sky-300/10">{copied ? "Link copied ✓" : "Share article ↗"}</button>;
}

"use client";

import { useEffect, useState } from "react";
import { articleApi } from "@/lib/articles";

export default function ArticleLike({ articleId, initialCount }: { articleId: string; initialCount: number }) {
  const [count, setCount] = useState(initialCount);
  const [liked, setLiked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { void articleApi.likeStatus(articleId).then(result => { setLiked(result.liked); setCount(result.like_count); }).catch(() => undefined); }, [articleId]);
  async function toggle() {
    if (busy) return;
    setBusy(true); setError("");
    try {
      const result = await articleApi.like(articleId);
      setLiked(result.liked); setCount(result.like_count);
    } catch (e) { setError(e instanceof Error ? e.message : "Sign in to react to this story."); }
    finally { setBusy(false); }
  }
  return <div className="flex items-center gap-2">
    <button disabled={busy} onClick={toggle} aria-pressed={liked} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${liked ? "border-rose-400/50 bg-rose-400/10 text-rose-200" : "border-white/10 text-slate-300 hover:border-rose-300/50"}`}>{liked ? "♥ Liked" : "♡ Like"} · {count.toLocaleString()}</button>
    {error && <span role="status" className="text-xs text-rose-300">{error}</span>}
  </div>;
}

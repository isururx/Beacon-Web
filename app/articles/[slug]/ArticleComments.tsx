"use client";

import { useCallback, useEffect, useState } from "react";
import { articleApi, type ArticleComment } from "@/lib/articles";

export default function ArticleComments({ articleId }: { articleId: string }) {
  const [comments, setComments] = useState<ArticleComment[]>([]);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState("");
  const refresh = useCallback(async () => {
    try { setComments(await articleApi.comments(articleId)); }
    catch { setMessage("Comments are temporarily unavailable."); }
  }, [articleId]);
  useEffect(() => { const timer = window.setTimeout(() => { void refresh(); }, 0); return () => window.clearTimeout(timer); }, [refresh]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!body.trim()) return;
    setBusy(true); setMessage("");
    try {
      await articleApi.addComment(articleId, body.trim());
      setBody("");
      setMessage("Your comment was added.");
      await refresh();
    } catch (e) { setMessage(e instanceof Error ? e.message : "Sign in to comment."); }
    finally { setBusy(false); }
  }
  async function submitReply(event: React.FormEvent<HTMLFormElement>, parentId: string) {
    event.preventDefault();
    if (!replyBody.trim()) return;
    setBusy(true); setMessage("");
    try { await articleApi.addComment(articleId, replyBody.trim(), parentId); setReplyBody(""); setReplyTo(null); await refresh(); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Could not post reply."); }
    finally { setBusy(false); }
  }
  return <section className="mt-16 border-t border-white/10 pt-10">
    <h2 className="text-2xl font-semibold text-white">Conversation</h2>
    <form onSubmit={submit} className="mt-5">
      <label htmlFor="article-comment" className="mb-2 block text-sm text-slate-300">Share your thoughts</label>
      <textarea id="article-comment" value={body} onChange={e => setBody(e.target.value)} maxLength={5000} rows={3} placeholder="Write a thoughtful comment..." className="w-full rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm text-white outline-none focus:border-sky-300/50"/>
      <div className="mt-3 flex items-center justify-between gap-3"><span role="status" className="text-xs text-slate-400">{message}</span><button disabled={busy || !body.trim()} className="rounded-full bg-sky-300 px-5 py-2.5 text-sm font-bold text-[#020817] disabled:opacity-40">{busy ? "Posting..." : "Post comment"}</button></div>
    </form>
    <div className="mt-8 space-y-4">
      {comments.length === 0 && <p className="text-sm text-slate-500">No comments yet. Start the conversation.</p>}
      {comments.filter(comment => !comment.parent_id).map(comment => <article key={comment.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
        <p className="text-sm font-semibold text-slate-200">{comment.author_name || "Beacon member"}</p>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-400">{comment.body}</p>
<button onClick={() => setReplyTo(replyTo === comment.id ? null : comment.id)} className="mt-3 text-xs font-semibold text-sky-300">{replyTo === comment.id ? "Cancel reply" : "Reply"}</button>
{replyTo === comment.id && <form onSubmit={event => void submitReply(event, comment.id)} className="mt-3 flex gap-2"><input value={replyBody} onChange={event => setReplyBody(event.target.value)} maxLength={5000} placeholder="Write a reply..." className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-white"/><button disabled={busy || !replyBody.trim()} className="rounded-lg bg-sky-300 px-3 py-2 text-xs font-bold text-[#020817] disabled:opacity-40">Reply</button></form>}
<div className="mt-3 space-y-2 border-l border-white/10 pl-4">{comments.filter(reply => reply.parent_id === comment.id).map(reply => <div key={reply.id} className="rounded-lg bg-white/[0.03] p-3"><p className="text-xs font-semibold text-slate-300">{reply.author_name || "Beacon member"}</p><p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-slate-400">{reply.body}</p></div>)}</div>
</article>)}
    </div>
  </section>;
}

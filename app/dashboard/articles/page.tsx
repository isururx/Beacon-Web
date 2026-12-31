"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { articleApi, type Article, type ArticleCategory } from "@/lib/articles";

export default function ArticlesWorkspacePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [items, setItems] = useState<Article[]>([]);
  const [queue, setQueue] = useState<Article[]>([]);
  const [categories, setCategories] = useState<ArticleCategory[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [feedback, setFeedback] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tab, setTab] = useState<"mine" | "review">("mine");
  const [isReviewer, setIsReviewer] = useState(false);

  useEffect(() => {
    setTab(searchParams.get("view") === "review" ? "review" : "mine");
  }, [searchParams]);

  function switchTab(next: "mine" | "review") {
    setTab(next);
    router.replace(next === "review" ? "/dashboard/articles?view=review" : "/dashboard/articles", { scroll: false });
  }

  const refresh = useCallback(async () => {
    try { setItems(await articleApi.mine()); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not load your articles."); }
    try { setQueue((await articleApi.reviewQueue()).articles); setIsReviewer(true); }
    catch { setQueue([]); setIsReviewer(false); if (tab === "review") setTab("mine"); }
    try { setCategories(await articleApi.categories()); }
    catch { setCategories([]); }
  }, [tab]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void refresh(); }, 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  async function saveDraft(submitImmediately = false) {
    setBusy(true);
    setMessage("");
    const payload = { title: title.trim(), content, category_id: categoryId || undefined };
    try {
      if (editingId) await articleApi.update(editingId, payload);
      else await articleApi.save(payload);
      setTitle("");
      setContent("");
      setCategoryId("");
      setEditingId(null);
      setMessage(submitImmediately ? "Article submitted for approval." : editingId ? "Draft updated." : "Draft saved.");
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save draft.");
    } finally { setBusy(false); }
  }

  async function submit(id: string) {
    try {
      await articleApi.submit(id);
      setMessage("Article submitted to the shared approval queue.");
      await refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Submission failed."); }
  }

  async function addCategory() {
    try {
      const category = await articleApi.createCategory(newCategory.trim());
      setCategories(current => [...current, category].sort((a, b) => a.name.localeCompare(b.name)));
      setNewCategory("");
      setMessage("Article category created.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not create category."); }
  }

  async function decide(article: Article, decision: "approve" | "reject") {
    try {
      await articleApi.claim(article.id);
      await articleApi.decide(article.id, {
        decision,
        feedback: feedback.trim() || undefined,
        scheduled_at: decision === "approve" && scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
      });
      setFeedback("");
      setScheduledAt("");
      setMessage(decision === "approve" ? (scheduledAt ? "Article scheduled." : "Article approved and published.") : "Article returned to its author.");
      await refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Review failed."); }
  }

  return (
    <section className="space-y-8">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-700">Editorial workspace</p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900">Articles</h1>
        <p className="mt-2 text-sm text-slate-500">Write, manage and review stories for Colombo Beacon.</p>
      </header>
      {message && <p role="status" className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm text-sky-800">{message}</p>}
      <div className="flex gap-2 border-b border-slate-200 pb-3">
        <button onClick={() => switchTab("mine")} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === "mine" ? "bg-slate-900 text-white" : "text-slate-600"}`}>My articles</button>
        {isReviewer && <button onClick={() => switchTab("review")} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === "review" ? "bg-slate-900 text-white" : "text-slate-600"}`}>Review queue ({queue.length})</button>}
      </div>

      {tab === "mine" ? (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">{editingId ? "Edit your draft" : "Start a story"}</h2>
            <label className="mt-5 block text-sm font-semibold text-slate-700">Title</label>
            <input value={title} onChange={event => setTitle(event.target.value)} maxLength={220} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900" placeholder="Give your story a title" />
            <label className="mt-4 block text-sm font-semibold text-slate-700">Category</label>
            <select value={categoryId} onChange={event => setCategoryId(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900">
              <option value="">No category</option>
              {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
            <label className="mt-4 block text-sm font-semibold text-slate-700">Article content</label>
            <textarea value={content} onChange={event => setContent(event.target.value)} rows={14} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900" placeholder="Start writing..." />
            <p className="mt-2 text-xs text-slate-500">Draft limit: 3 per member. You can edit drafts and articles returned for revision.</p>
            <div className="mt-5 flex gap-3">
              <button disabled={busy || title.trim().length < 3} onClick={saveDraft} className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white disabled:opacity-40">{busy ? "Saving..." : editingId ? "Update draft" : "Save draft"}</button>
              {editingId && <button onClick={() => { setEditingId(null); setTitle(""); setContent(""); setCategoryId(""); }} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700">Cancel edit</button>}
            </div>
          </div>
          <div className="space-y-3">
            <h2 className="font-bold text-slate-900">My articles</h2>
            {items.length === 0 && <p className="rounded-xl bg-white p-5 text-sm text-slate-500">Your drafts and submissions will appear here.</p>}
            {items.map(article => (
              <div key={article.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex justify-between gap-3"><h3 className="font-semibold text-slate-900">{article.title}</h3><span className="h-fit rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">{article.status}</span></div>
                {article.review_feedback && <p className="mt-2 text-sm text-rose-700">Feedback: {article.review_feedback}</p>}
                {["draft", "rejected"].includes(article.status) && <div className="mt-3 flex gap-4"><button onClick={() => { setEditingId(article.id); setTitle(article.title); setContent(article.content); setCategoryId(article.category_id || ""); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="text-sm font-bold text-slate-700">Edit draft</button><button onClick={() => submit(article.id)} className="text-sm font-bold text-sky-700">Submit for approval →</button></div>}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-bold text-slate-900">Manage categories</h2><div className="mt-3 flex flex-wrap gap-2"><input value={newCategory} onChange={event => setNewCategory(event.target.value)} maxLength={100} placeholder="New category name" className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"/><button disabled={newCategory.trim().length < 2} onClick={addCategory} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white disabled:opacity-40">Add category</button></div></div>
          <p className="text-sm text-slate-500">{queue.length} articles waiting for review.</p>
          {queue.map(article => (
            <div key={article.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-bold text-slate-900">{article.title}</h2>
              <p className="mt-2 line-clamp-5 whitespace-pre-wrap text-sm text-slate-600">{article.content}</p>
              <label className="mt-4 block text-xs font-semibold text-slate-600">Reviewer feedback</label>
              <textarea value={feedback} onChange={event => setFeedback(event.target.value)} rows={2} placeholder="Required when rejecting; optional when approving" className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900" />
              <label className="mt-3 block text-xs font-semibold text-slate-600">Optional publication date</label>
              <input type="datetime-local" value={scheduledAt} onChange={event => setScheduledAt(event.target.value)} className="mt-2 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900" />
              <div className="mt-3 flex flex-wrap gap-3">
                <button onClick={() => decide(article, "approve")} className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white">{scheduledAt ? "Approve & schedule" : "Approve & publish"}</button>
                <button onClick={() => decide(article, "reject")} className="rounded-xl bg-rose-700 px-4 py-2 text-sm font-bold text-white">Reject with feedback</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

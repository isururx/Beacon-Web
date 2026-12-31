"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { articleApi, type Article, type ArticleCategory, type ArticleTag, type ArticleComment } from "@/lib/articles";

export default function ArticlesWorkspacePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [items, setItems] = useState<Article[]>([]);
  const [queue, setQueue] = useState<Article[]>([]);
  const [managedArticles, setManagedArticles] = useState<Article[]>([]);
  const [commentsByArticle, setCommentsByArticle] = useState<Record<string, ArticleComment[]>>({});
  const [categories, setCategories] = useState<ArticleCategory[]>([]);
  const [tags, setTags] = useState<ArticleTag[]>([]);
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [autoSaveState, setAutoSaveState] = useState("");
  const [reviewContents, setReviewContents] = useState<Record<string, string>>({});
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [categoryId, setCategoryId] = useState("");
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [anonymous, setAnonymous] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newTag, setNewTag] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tab, setTab] = useState<"mine" | "review">("mine");
  const [isReviewer, setIsReviewer] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setTab(searchParams.get("view") === "review" ? "review" : "mine"), 0);
    return () => window.clearTimeout(timer);
  }, [searchParams]);

  function switchTab(next: "mine" | "review") {
    setTab(next);
    router.replace(next === "review" ? "/dashboard/articles?view=review" : "/dashboard/articles", { scroll: false });
  }

  const refresh = useCallback(async () => {
    try { setItems(await articleApi.mine()); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not load your articles."); }
    try { setQueue((await articleApi.reviewQueue()).articles); setManagedArticles(await articleApi.manage()); setIsReviewer(true); }
    catch { setQueue([]); setManagedArticles([]); setIsReviewer(false); }
    try { setCategories(await articleApi.categories()); }
    catch { setCategories([]); }
    try { setTags(await articleApi.tags()); }
    catch { setTags([]); }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void refresh(); }, 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  useEffect(() => {
    if (!editingId || busy || title.trim().length < 3) return;
    const timer = window.setTimeout(async () => {
      try {
        await articleApi.update(editingId, { title: title.trim(), excerpt: excerpt.trim() || undefined, content, cover_image_url: coverImageUrl || undefined, category_id: categoryId || undefined, tag_ids: tagIds, is_anonymous: anonymous });
        setAutoSaveState("All changes saved");
      } catch { setAutoSaveState("Autosave failed — use Save draft to retry"); }
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [title, excerpt, content, coverImageUrl, categoryId, tagIds, anonymous, editingId, busy]);
  function resetEditor() {
    setTitle("");
    setExcerpt("");
    setContent("");
    setCoverImageUrl("");
    setCategoryId("");
    setTagIds([]);
    setAnonymous(false);
    setEditingId(null);
  }

  async function persistArticle() {
    const payload = {
      title: title.trim(),
      excerpt: excerpt.trim() || undefined,
      content,
      cover_image_url: coverImageUrl || undefined,
      category_id: categoryId || undefined,
      tag_ids: tagIds,
      is_anonymous: anonymous,
    };
    if (editingId) return articleApi.update(editingId, payload);
    return articleApi.save(payload);
  }

  async function uploadImage(file?: File) {
    if (!file) return;
    setUploading(true);
    setMessage("");
    try {
      const uploaded = await articleApi.uploadMedia(file);
      setContent(current => current + (current && !current.endsWith("\n") ? "\n\n" : "") + `![${file.name}](${uploaded.url})\n`);
      setMessage("Image uploaded and inserted into your article.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploading(false);
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  }
  async function saveDraft() {
    setBusy(true);
    setMessage("");
    try {
      await persistArticle();
      resetEditor();
      setMessage("Draft saved.");
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save draft.");
    } finally { setBusy(false); }
  }

  async function saveAndSubmit() {
    if (title.trim().length < 3 || !content.trim()) {
      setMessage("Add a title and article content before submitting.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const article = await persistArticle();
      await articleApi.submit(article.id);
      resetEditor();
      setMessage("Article submitted successfully and added to the approval queue.");
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not submit article.");
    } finally { setBusy(false); }
  }

  async function deleteArticle(article: Article) {
    if (!window.confirm(`Delete "${article.title}"? This cannot be undone.`)) return;
    try { await articleApi.remove(article.id); setMessage("Article deleted."); await refresh(); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not delete article."); }
  }
  async function submit(id: string) {
    setBusy(true);
    try {
      await articleApi.submit(id);
      setMessage("Article submitted to the shared approval queue.");
      await refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Submission failed."); }
    finally { setBusy(false); }
  }

  async function addCategory() {
    try {
      const category = await articleApi.createCategory(newCategory.trim());
      setCategories(current => [...current, category].sort((a, b) => a.name.localeCompare(b.name)));
      setNewCategory("");
      setMessage("Article category created.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not create category."); }
  }

  async function addTag() {
    try {
      const tag = await articleApi.createTag(newTag.trim());
      setTags(current => [...current, tag].sort((a, b) => a.name.localeCompare(b.name)));
      setTagIds(current => [...current, tag.id]);
      setNewTag("");
      setMessage("Article tag created.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not create tag."); }
  }

  async function toggleFeatured(article: Article) {
    try { await articleApi.setFeatured(article.id, !article.is_featured); setMessage(article.is_featured ? "Article removed from featured stories." : "Article featured on the journal."); await refresh(); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not update featured status."); }
  }

  async function unpublishArticle(article: Article) {
    const reason = window.prompt("Why are you unpublishing this article?");
    if (!reason?.trim()) return;
    try { await articleApi.unpublish(article.id, reason.trim()); setMessage("Article unpublished."); await refresh(); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not unpublish article."); }
  }

  async function loadComments(article: Article) {
    try { const rows = await articleApi.comments(article.id); setCommentsByArticle(current => ({ ...current, [article.id]: rows })); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not load comments."); }
  }

  async function hideComment(article: Article, comment: ArticleComment) {
    try { await articleApi.hideComment(comment.id, true); await loadComments(article); setMessage("Comment hidden from the public article."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not moderate comment."); }
  }
  async function decide(article: Article, decision: "approve" | "reject") {
    try {
      await articleApi.claim(article.id);
      await articleApi.decide(article.id, {
        decision,
        feedback: feedback.trim() || undefined,
        content: reviewContents[article.id]?.trim() || undefined,
        scheduled_at: decision === "approve" && scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
      });
      setFeedback("");
      setReviewContents(current => { const next = { ...current }; delete next[article.id]; return next; });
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
            <h2 className="text-lg font-bold text-slate-900">{editingId ? "Edit your article" : "Start a story"}</h2>
            <label className="mt-5 block text-sm font-semibold text-slate-700">Title</label>
            <input value={title} onChange={event => setTitle(event.target.value)} maxLength={220} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900" placeholder="Give your story a title" />
            <label className="mt-4 block text-sm font-semibold text-slate-700">Short summary</label>
            <textarea value={excerpt} onChange={event => setExcerpt(event.target.value)} maxLength={500} rows={2} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900" placeholder="A short introduction for article cards (optional)" />
            <label className="mt-4 block text-sm font-semibold text-slate-700">Category</label>
            <select value={categoryId} onChange={event => setCategoryId(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900">
              <option value="">No category</option>
              {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
            <label className="mt-4 block text-sm font-semibold text-slate-700">Tags</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {tags.map(tag => <label key={tag.id} className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5 text-xs text-slate-700"><input type="checkbox" checked={tagIds.includes(tag.id)} onChange={event => setTagIds(current => event.target.checked ? [...current, tag.id] : current.filter(id => id !== tag.id))} />{tag.name}</label>)}
              {tags.length === 0 && <span className="text-xs text-slate-500">No tags available yet.</span>}
            </div>
            <label className="mt-4 block text-sm font-semibold text-slate-700">Cover image URL (optional)</label>
            <input value={coverImageUrl} onChange={event => setCoverImageUrl(event.target.value)} type="url" placeholder="Paste a public image URL" className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900" />
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input ref={imageInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={event => void uploadImage(event.target.files?.[0])} className="hidden" />
              <button type="button" disabled={uploading} onClick={() => imageInputRef.current?.click()} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-50">{uploading ? "Uploading..." : "Upload image into article"}</button>
              <span className="text-xs text-slate-500">JPG, PNG, WEBP or GIF · max 5 MB</span>
            </div>
            {coverImageUrl && <img src={coverImageUrl} alt="Article cover preview" className="mt-3 max-h-48 rounded-xl object-cover" />}
            <label className="mt-4 block text-sm font-semibold text-slate-700">Article content</label>
            <p className="mt-1 text-xs text-slate-500">Basic Markdown supported: **bold**, *italic*, ## headings, - bullet lists and [links](https://...). Uploaded images are inserted automatically.</p>
            <textarea value={content} onChange={event => setContent(event.target.value)} rows={16} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-serif text-base leading-7 text-slate-900" placeholder="Start writing your story..." />
            <label className="mt-4 flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={anonymous} onChange={event => setAnonymous(event.target.checked)} /> Publish with the byline “Beacon Contributor”</label>
            <p className="mt-2 text-xs text-slate-500">Draft limit: 3 per member. Existing drafts autosave after a short pause. {autoSaveState}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button disabled={busy || title.trim().length < 3} onClick={saveDraft} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-800 disabled:opacity-40">{busy ? "Saving..." : editingId ? "Update draft" : "Save draft"}</button>
              <button disabled={busy || title.trim().length < 3 || !content.trim()} onClick={saveAndSubmit} className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white disabled:opacity-40">{busy ? "Working..." : "Save & submit for approval"}</button>
              {editingId && <button onClick={resetEditor} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700">Cancel edit</button>}
            </div>
          </div>
          <div className="space-y-3">
            <h2 className="font-bold text-slate-900">My articles</h2>
            {items.length === 0 && <p className="rounded-xl bg-white p-5 text-sm text-slate-500">Your drafts and submissions will appear here.</p>}
            {items.map(article => (
              <div key={article.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex justify-between gap-3"><h3 className="font-semibold text-slate-900">{article.title}</h3><span className="h-fit rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">{article.status}</span></div>
                {article.review_feedback && <p className="mt-2 text-sm text-rose-700">Feedback: {article.review_feedback}</p>}
                {["draft", "rejected"].includes(article.status) && <div className="mt-3 flex gap-4"><button onClick={() => { setEditingId(article.id); setTitle(article.title); setExcerpt(article.excerpt || ""); setContent(article.content); setCoverImageUrl(article.cover_image_url || ""); setCategoryId(article.category_id || ""); setTagIds((article.tags || []).map(tag => tag.id)); setAnonymous(Boolean(article.is_anonymous)); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="text-sm font-bold text-slate-700">Edit article</button><button disabled={busy} onClick={() => submit(article.id)} className="text-sm font-bold text-sky-700 disabled:opacity-40">Submit for approval →</button><button disabled={busy} onClick={() => void deleteArticle(article)} className="text-sm font-bold text-rose-700 disabled:opacity-40">Delete</button></div>}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold text-slate-900">Manage categories and tags</h2>
            <div className="mt-3 flex flex-wrap gap-2"><input value={newCategory} onChange={event => setNewCategory(event.target.value)} maxLength={100} placeholder="New category name" className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"/><button disabled={newCategory.trim().length < 2} onClick={addCategory} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white disabled:opacity-40">Add category</button></div>
            <div className="mt-3 flex flex-wrap gap-2"><input value={newTag} onChange={event => setNewTag(event.target.value)} maxLength={60} placeholder="New tag name" className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"/><button disabled={newTag.trim().length < 2} onClick={addTag} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold text-slate-800 disabled:opacity-40">Add tag</button></div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-bold text-slate-900">Published article management</h2><span className="text-xs text-slate-500">{managedArticles.length} recent articles</span></div>
            <div className="mt-4 space-y-3">
              {managedArticles.map(article => <div key={article.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold text-slate-900">{article.title}</h3><p className="mt-1 text-xs text-slate-500">{article.status} · {article.view_count.toLocaleString()} reads · {article.like_count.toLocaleString()} likes</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">{article.is_featured ? "Featured" : "Standard"}</span></div>
                <div className="mt-3 flex flex-wrap gap-3">
                  {article.status === "published" && <button onClick={() => void toggleFeatured(article)} className="text-xs font-bold text-sky-700">{article.is_featured ? "Remove featured" : "Feature article"}</button>}
                  {article.status === "published" && <button onClick={() => void unpublishArticle(article)} className="text-xs font-bold text-rose-700">Unpublish</button>}
                  {article.status === "published" && <button onClick={() => void loadComments(article)} className="text-xs font-bold text-slate-700">Moderate comments</button>}
                </div>
                {commentsByArticle[article.id] && <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">{commentsByArticle[article.id].length === 0 ? <p className="text-xs text-slate-500">No visible comments.</p> : commentsByArticle[article.id].map(comment => <div key={comment.id} className="flex items-start justify-between gap-3 rounded-lg bg-slate-50 p-3"><div><p className="text-xs font-bold text-slate-700">{comment.author_name || "Member"}</p><p className="mt-1 whitespace-pre-wrap text-xs text-slate-600">{comment.body}</p></div><button onClick={() => void hideComment(article, comment)} className="shrink-0 text-xs font-bold text-rose-700">Hide</button></div>)}</div>}
              </div>)}
              {managedArticles.length === 0 && <p className="text-sm text-slate-500">No articles to manage yet.</p>}
            </div>
          </div>
          <p className="text-sm text-slate-500">{queue.length} articles waiting for review.</p>
          {queue.map(article => (
            <div key={article.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-bold text-slate-900">{article.title}</h2>
              <p className="mt-2 line-clamp-5 whitespace-pre-wrap text-sm text-slate-600">{article.content}</p>
              <details className="mt-4"><summary className="cursor-pointer text-sm font-semibold text-slate-700">Edit article before decision</summary><textarea value={reviewContents[article.id] ?? ""} onChange={event => setReviewContents(current => ({ ...current, [article.id]: event.target.value }))} rows={12} placeholder="Leave blank to keep the author's original content" className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900" /></details>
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

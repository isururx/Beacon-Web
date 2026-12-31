import Link from "next/link";
import ShareArticle from "./ShareArticle";
import ArticleLike from "./ArticleLike";
import ArticleComments from "./ArticleComments";

type Props = { params: Promise<{ slug: string }> };

function renderInline(text: string, keyPrefix: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^)]+\))/g);
  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={key}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*")) return <em key={key}>{part.slice(1, -1)}</em>;
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (link) return <a key={key} href={link[2]} target="_blank" rel="noopener noreferrer" className="text-sky-300 underline">{link[1]}</a>;
    return <span key={key}>{part}</span>;
  });
}

function renderArticleBody(content: string) {
  return content.split(/\n{2,}/).map((block, index) => {
    const key = `block-${index}`;
    const image = block.trim().match(/^!\[([^\]]*)\]\((https?:\/\/[^)]+)\)$/);
    if (image) return <figure key={key} className="my-8"><img src={image[2]} alt={image[1]} className="max-h-[620px] w-full rounded-2xl object-contain" /></figure>;
    if (block.startsWith("## ")) return <h2 key={key} className="mt-10 text-2xl font-semibold text-white">{renderInline(block.slice(3), key)}</h2>;
    if (block.startsWith("# ")) return <h2 key={key} className="mt-10 text-3xl font-bold text-white">{renderInline(block.slice(2), key)}</h2>;
    if (block.split("\n").every(line => line.startsWith("- "))) return <ul key={key} className="my-5 list-disc space-y-2 pl-6">{block.split("\n").map((line, item) => <li key={`${key}-${item}`}>{renderInline(line.slice(2), `${key}-${item}`)}</li>)}</ul>;
    return <p key={key} className="my-5 whitespace-pre-wrap">{renderInline(block, key)}</p>;
  });
}

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1").replace(/\/$/, "");

async function loadArticle(slug: string, trackView = true) {
  const response = await fetch(`${API_BASE}/articles/${encodeURIComponent(slug)}/public?track_view=${trackView}`, { cache: "no-store" });
  if (!response.ok) return null;
  return response.json();
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  try {
    const article = await loadArticle(slug, false);
    if (article) {
      const description = article.excerpt || article.content.slice(0, 160);
      return {
        title: `${article.title} | Colombo Beacon`,
        description,
        openGraph: {
          title: article.title,
          description,
          type: "article",
          images: article.cover_image_url ? [article.cover_image_url] : [],
        },
      };
    }
  } catch {}
  return { title: "Article | Colombo Beacon" };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  let article: { id: string; title: string; content: string; excerpt?: string; cover_image_url?: string; view_count: number; like_count: number; author_name?: string; category_name?: string } | null = null;
  try { article = await loadArticle(slug); } catch {}
  if (!article) return <main className="min-h-screen bg-[#020817] px-6 pt-32 text-white"><div className="mx-auto max-w-3xl"><Link href="/articles" className="text-sm text-sky-300">← All articles</Link><h1 className="mt-10 text-4xl font-semibold">This story is unavailable</h1><p className="mt-4 text-slate-400">It may have been unpublished or the link may be incorrect.</p></div></main>;
  return <main className="min-h-screen bg-[#020817] px-5 pb-24 pt-28 text-white"><article className="mx-auto max-w-3xl"><Link href="/articles" className="text-sm text-sky-300">← All articles</Link><p className="mt-12 text-xs uppercase tracking-[0.3em] text-sky-300">Colombo Beacon Journal</p><h1 className="mt-5 text-4xl font-semibold leading-tight sm:text-6xl">{article.title}</h1><p className="mt-5 text-sm text-slate-400">{article.category_name ? `${article.category_name} · ` : ""}By {article.author_name || "Colombo Beacon"}</p>{article.excerpt && <p className="mt-6 text-xl leading-8 text-slate-400">{article.excerpt}</p>}{article.cover_image_url && <img src={article.cover_image_url} alt="" className="mt-12 max-h-[560px] w-full rounded-3xl object-cover" />}<div className="mt-12 max-w-none text-base leading-8 text-slate-300">{renderArticleBody(article.content)}</div><div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6"><div className="flex flex-wrap items-center gap-3"><p className="text-sm text-slate-500">{article.view_count.toLocaleString()} reads</p><ArticleLike articleId={article.id} initialCount={article.like_count}/></div><ShareArticle /></div><ArticleComments articleId={article.id}/></article></main>;
}

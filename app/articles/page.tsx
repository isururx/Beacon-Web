import Link from "next/link";
import { articleApi, type Article, type ArticleCategory } from "@/lib/articles";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ q?: string; category?: string }> };

export default async function ArticlesPage({ searchParams }: Props) {
  const params = await searchParams;
  const query = params.q?.trim() || "";
  const selectedCategory = params.category || "";
  let articles: Article[] = [];
  let categories: ArticleCategory[] = [];
  let featuredArticles: Article[] = [];
  let unavailable = false;
  try {
    [articles, categories, featuredArticles] = await Promise.all([
      articleApi.publicList({ q: query, category_id: selectedCategory || undefined }),
      articleApi.categories(),
      articleApi.publicList({ featured: true }),
    ]);
  } catch { unavailable = true; }
  const featured = !query && !selectedCategory ? featuredArticles[0] : undefined;
  const remaining = featured ? articles.filter(article => article.id !== featured.id) : articles;
  return (
    <main className="min-h-screen bg-[#020817] px-5 pb-24 pt-28 text-white sm:px-8">
      <section className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-sky-300">Colombo Beacon · Journal</p>
          <Link href="/dashboard/articles" className="rounded-full border border-sky-300/40 px-5 py-2.5 text-sm font-semibold text-sky-200 transition hover:bg-sky-300/10">Write an article ↗</Link>
        </div>
        <div className="mt-8 grid gap-8 border-b border-white/10 pb-12 lg:grid-cols-[1.3fr_.7fr] lg:items-end">
          <div><h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">Stories that<br/><span className="text-sky-300">move us forward.</span></h1><p className="mt-5 max-w-xl text-base leading-7 text-slate-400">Perspectives, people and moments shaping life at the University of Colombo.</p></div>
          <form action="/articles" className="flex gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-2"><input name="q" defaultValue={query} placeholder="Search stories..." className="min-w-0 flex-1 bg-transparent px-3 text-sm text-white outline-none placeholder:text-slate-500"/><button className="rounded-xl bg-sky-300 px-5 py-3 text-sm font-bold text-[#020817]">Search</button></form>
        </div>
        <nav aria-label="Article categories" className="mt-7 flex flex-wrap gap-2">
          <Link href="/articles" className={`rounded-full px-4 py-2 text-xs font-semibold ${!selectedCategory ? "bg-sky-300 text-[#020817]" : "border border-white/10 text-slate-300 hover:border-sky-300/50"}`}>All stories</Link>
          {categories.map(category => <Link key={category.id} href={`/articles?category=${category.id}`} className={`rounded-full px-4 py-2 text-xs font-semibold ${selectedCategory === category.id ? "bg-sky-300 text-[#020817]" : "border border-white/10 text-slate-300 hover:border-sky-300/50"}`}>{category.name}</Link>)}
        </nav>
        {unavailable && <p className="mt-12 rounded-2xl border border-amber-400/20 bg-amber-300/5 p-5 text-sm text-amber-200">Articles are temporarily unavailable. Please try again shortly.</p>}
        {!unavailable && articles.length === 0 && <div className="mt-16 rounded-3xl border border-white/10 bg-white/[0.03] p-12 text-center"><p className="text-xl font-medium">The next story starts here.</p><p className="mt-2 text-sm text-slate-400">No published stories match this view yet.</p></div>}
        {featured && <Link href={`/articles/${featured.slug}`} className="group mt-12 grid overflow-hidden rounded-[2rem] border border-white/10 bg-[#071a33] transition hover:border-sky-300/40 lg:grid-cols-[1.15fr_.85fr]">
          <div className="relative min-h-[280px] overflow-hidden bg-gradient-to-br from-sky-950 via-[#10294a] to-[#020817] sm:min-h-[400px]">{featured.cover_image_url && <img src={featured.cover_image_url} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"/>}<div className="absolute inset-0 bg-gradient-to-t from-[#020817]/70 to-transparent"/></div>
          <div className="flex flex-col justify-center p-7 sm:p-12"><p className="text-xs font-bold uppercase tracking-[0.25em] text-sky-300">Featured story · Colombo Beacon</p><h2 className="mt-5 text-3xl font-semibold leading-tight sm:text-5xl">{featured.title}</h2><p className="mt-5 line-clamp-4 text-sm leading-7 text-slate-400">{featured.excerpt || featured.content.slice(0, 240)}</p><span className="mt-8 text-sm font-semibold text-sky-200">Read the story ↗</span><p className="mt-5 text-xs text-slate-500">{featured.view_count.toLocaleString()} reads</p></div>
        </Link>}
        {remaining.length > 0 && <div className="mt-14"><div className="mb-6 flex items-end justify-between"><h2 className="text-2xl font-semibold">More stories</h2><p className="text-xs text-slate-500">{articles.length} published</p></div><div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">{remaining.map(article => <Link key={article.id} href={`/articles/${article.slug}`} className="group overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] transition hover:-translate-y-1 hover:border-sky-300/40"><div className="aspect-[16/10] overflow-hidden bg-gradient-to-br from-sky-950 via-[#10294a] to-[#020817]">{article.cover_image_url && <img src={article.cover_image_url} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105"/>}</div><div className="p-6"><p className="text-xs uppercase tracking-widest text-sky-300">Colombo Beacon</p><h3 className="mt-3 text-2xl font-semibold leading-tight">{article.title}</h3><p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-400">{article.excerpt || article.content.slice(0, 180)}</p><p className="mt-6 text-xs text-slate-500">{article.view_count.toLocaleString()} reads · {article.like_count.toLocaleString()} likes</p></div></Link>)}</div></div>}
      </section>
    </main>
  );
}

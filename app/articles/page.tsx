import Link from "next/link";
import { articleApi, type Article } from "@/lib/articles";

export const dynamic = "force-dynamic";

export default async function ArticlesPage() {
  let articles: Article[] = [];
  let unavailable = false;
  try { articles = await articleApi.publicList(); } catch { unavailable = true; }
  return <main className="min-h-screen bg-[#020817] px-5 pb-24 pt-28 text-white sm:px-8"><section className="mx-auto max-w-7xl">
    <p className="text-xs font-semibold uppercase tracking-[0.35em] text-sky-300">Colombo Beacon · Journal</p>
    <div className="mt-5 flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">Stories that<br/><span className="text-sky-300">move us forward.</span></h1><p className="mt-5 max-w-xl text-base leading-7 text-slate-400">Perspectives, people and moments shaping life at the University of Colombo.</p></div><Link href="/dashboard/articles" className="w-fit rounded-full border border-sky-300/40 px-6 py-3 text-sm font-semibold text-sky-200 transition hover:bg-sky-300/10">Write an article ↗</Link></div>
    {unavailable && <p className="mt-12 rounded-2xl border border-amber-400/20 bg-amber-300/5 p-5 text-sm text-amber-200">Articles are temporarily unavailable. Please try again shortly.</p>}
    {!unavailable && articles.length === 0 && <div className="mt-16 rounded-3xl border border-white/10 bg-white/[0.03] p-12 text-center"><p className="text-xl font-medium">The next story starts here.</p><p className="mt-2 text-sm text-slate-400">Approved Beacon articles will appear here.</p></div>}
    <div className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">{articles.map(article => <Link key={article.id} href={`/articles/${article.slug}`} className="group overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] transition hover:-translate-y-1 hover:border-sky-300/40"><div className="aspect-[16/10] overflow-hidden bg-gradient-to-br from-sky-950 via-[#10294a] to-[#020817]">{article.cover_image_url && <img src={article.cover_image_url} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105"/>}</div><div className="p-6"><p className="text-xs uppercase tracking-widest text-sky-300">Colombo Beacon</p><h2 className="mt-3 text-2xl font-semibold leading-tight">{article.title}</h2><p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-400">{article.excerpt || article.content.slice(0,180)}</p><p className="mt-6 text-xs text-slate-500">{article.view_count.toLocaleString()} reads · {article.like_count.toLocaleString()} likes</p></div></Link>)}</div>
  </section></main>;
}
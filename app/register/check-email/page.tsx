import Link from "next/link";

export default function CheckEmailPage() {
  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-[#020817] px-5 py-16 text-white">
      <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-center">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-blue-300">Colombo Beacon</p>
        <h1 className="text-2xl font-semibold">Check your inbox</h1>
        <p className="mt-4 text-sm leading-6 text-slate-400">
          Your confirmation request was accepted. Check your inbox and spam folder. Follow the link to verify your email and finish submitting your membership application.
        </p>
        <Link href="/register/recovery" className="mt-6 inline-flex rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-blue-300 hover:bg-white/5">
          Didn&apos;t receive the email? Resend it
        </Link>
        <p className="mt-6"><Link href="/" className="text-sm text-slate-400 hover:text-white">Back to home</Link></p>
      </div>
    </main>
  );
}

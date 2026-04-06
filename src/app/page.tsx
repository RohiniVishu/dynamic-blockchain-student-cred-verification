import Link from "next/link";
import { ArrowRight, Building2, SearchCheck, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { APP_NAME } from "@/utils/constants";

export default function Home() {
  return (
    <div className="surface-glow min-h-screen bg-[linear-gradient(165deg,#020202_0%,#05070b_42%,#0a0f1a_100%)] px-4 py-8">
      <main className="mx-auto max-w-6xl space-y-10">
        <header className="animate-fade-up rounded-3xl border border-slate-700 bg-slate-900/85 p-8 shadow-[0_24px_46px_rgba(0,0,0,0.45)] backdrop-blur">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-teal-300">Trusted Academic Verification</p>
          <h1 className="mt-4 max-w-3xl text-4xl leading-tight text-slate-100 md:text-5xl">
            {APP_NAME}: A secure way to issue and verify university certificates.
          </h1>
          <p className="mt-4 max-w-2xl text-sm text-slate-300 md:text-base">
            Designed for universities and employers, this platform provides instant document verification with a clear,
            user-friendly experience.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/verify"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-teal-500 px-5 text-sm font-semibold text-slate-950 hover:bg-teal-400"
            >
              Verify Certificate <ArrowRight size={16} />
            </Link>
            <Link
              href="/admin"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-amber-700/50 bg-amber-950/20 px-5 text-sm font-semibold text-amber-100 hover:bg-amber-900/30"
            >
              University Admin Dashboard
            </Link>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          <Card className="animate-fade-up border-teal-800/70 bg-gradient-to-b from-teal-950/20 to-slate-900/80 [animation-delay:0.08s]">
            <ShieldCheck className="text-teal-300" />
            <h2 className="mt-4 text-xl text-slate-100">Tamper-Resistant Records</h2>
            <p className="mt-2 text-sm text-slate-300">Issued certificates remain reliable and independently verifiable.</p>
          </Card>

          <Card className="animate-fade-up border-amber-800/60 bg-gradient-to-b from-amber-950/15 to-slate-900/80 [animation-delay:0.16s]">
            <Building2 className="text-amber-300" />
            <h2 className="mt-4 text-xl text-slate-100">University-Friendly Admin</h2>
            <p className="mt-2 text-sm text-slate-300">Simple workflows for issuance, management, and revocation.</p>
          </Card>

          <Card className="animate-fade-up border-indigo-800/60 bg-gradient-to-b from-indigo-950/15 to-slate-900/80 [animation-delay:0.24s]">
            <SearchCheck className="text-indigo-300" />
            <h2 className="mt-4 text-xl text-slate-100">No Wallet for Verifiers</h2>
            <p className="mt-2 text-sm text-slate-300">Employers can confirm documents instantly with certificate ID only.</p>
          </Card>
        </section>
      </main>
    </div>
  );
}

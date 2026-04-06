import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-8 text-center shadow-xl">
        <h1 className="text-2xl font-semibold text-slate-100">Certificate Not Found</h1>
        <p className="mt-2 text-sm text-slate-300">
          We could not locate a matching record. Please check the certificate ID and try again.
        </p>
        <Link
          href="/verify"
          className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-teal-500 px-4 text-sm font-semibold text-slate-950 hover:bg-teal-400"
        >
          Back to Verification
        </Link>
      </div>
    </div>
  );
}

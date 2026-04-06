"use client";

import { FormEvent, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { VerifyResultCard } from "@/components/verifier/verify-result";
import { verifyCertificate } from "@/services/api";
import { VerifyCertificateResult } from "@/types/certificate";
import { toFriendlyError } from "@/utils/messages";

export default function VerifyPage() {
  const [certificateId, setCertificateId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<VerifyCertificateResult | null>(null);

  const onVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!certificateId.trim()) {
      setError("Please enter a certificate ID.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await verifyCertificate(certificateId.trim());
      setResult(response);
    } catch (err) {
      setError(toFriendlyError(err, "Unable to verify right now. Please try again shortly."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(160deg,#020202_0%,#05070b_35%,#0b1220_100%)] px-4 py-10">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <header className="text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-100">Verify Academic Certificate</h1>
          <p className="mt-2 text-sm text-slate-300">
            Enter certificate ID or paste a QR value to validate the record instantly.
          </p>
        </header>

        <Card>
          <form onSubmit={onVerify} className="space-y-3">
            <label className="text-sm font-medium text-slate-200">Certificate ID / QR value</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search size={16} className="pointer-events-none absolute left-3 top-3 text-slate-500" />
                <Input
                  value={certificateId}
                  onChange={(e) => setCertificateId(e.target.value)}
                  className="pl-9"
                  placeholder="e.g. CERT-2026-001"
                />
              </div>
              <Button type="submit" disabled={loading}>
                {loading ? "Checking..." : "Verify"}
              </Button>
            </div>
          </form>
        </Card>

        {error ? <p className="text-sm text-rose-300">{error}</p> : null}

        {loading ? (
          <Card className="space-y-3">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-3/4" />
          </Card>
        ) : null}

        {result ? <VerifyResultCard result={result} /> : null}
      </div>
    </div>
  );
}

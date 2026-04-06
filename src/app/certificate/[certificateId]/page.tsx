"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { getCertificateById } from "@/services/api";
import { Certificate } from "@/types/certificate";

export default function CertificatePage() {
  const params = useParams<{ certificateId: string }>();
  const certificateId = params?.certificateId ?? "";
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadCertificate = async () => {
      setLoading(true);
      const nextCertificate = await getCertificateById(certificateId);

      if (active) {
        setCertificate(nextCertificate);
        setLoading(false);
      }
    };

    void loadCertificate();

    return () => {
      active = false;
    };
  }, [certificateId]);

  return (
    <div className="min-h-screen bg-[#020202] px-4 py-8">
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold text-slate-100">Certificate Record</h1>
          {certificate ? <StatusBadge status={certificate.status} /> : null}
        </div>

        {loading ? (
          <Card className="space-y-3">
            <div className="h-6 w-56 rounded bg-slate-800/80" />
            <div className="h-5 w-full rounded bg-slate-800/70" />
            <div className="h-5 w-3/4 rounded bg-slate-800/70" />
          </Card>
        ) : certificate ? (
          <>
            <Card className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <p className="text-slate-400">Student Name</p>
                <p className="font-medium text-slate-100">{certificate.studentName}</p>
              </div>
              <div>
                <p className="text-slate-400">Certificate ID</p>
                <p className="font-medium text-slate-100">{certificate.id}</p>
              </div>
              <div>
                <p className="text-slate-400">Issuer</p>
                <p className="font-medium text-slate-100">{certificate.issuerName}</p>
              </div>
              <div>
                <p className="text-slate-400">Issue Date</p>
                <p className="font-medium text-slate-100">{new Date(certificate.issueDate).toLocaleDateString()}</p>
              </div>
            </Card>

            <Card className="space-y-3">
              <h2 className="text-base font-semibold text-slate-100">Certificate Document</h2>
              {certificate.fileUrl ? (
                <>
                  <iframe
                    src={certificate.fileUrl}
                    title="Certificate Preview"
                    className="h-[65vh] w-full rounded-xl border border-slate-700"
                  />
                  <a
                    href={certificate.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-700 px-4 text-sm font-semibold text-slate-200 hover:bg-slate-800"
                  >
                    Download PDF
                  </a>
                </>
              ) : (
                <p className="text-sm text-slate-300">No file preview is available for this certificate.</p>
              )}
            </Card>
          </>
        ) : (
          <Card className="space-y-3">
            <h2 className="text-base font-semibold text-slate-100">Certificate not found</h2>
            <p className="text-sm text-slate-300">
              We could not locate a matching certificate record in the mock backend.
            </p>
          </Card>
        )}

        <Link href="/verify" className="text-sm font-medium text-teal-300 underline-offset-4 hover:underline">
          Back to verification
        </Link>
      </div>
    </div>
  );
}
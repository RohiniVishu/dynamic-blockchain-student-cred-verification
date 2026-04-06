import Link from "next/link";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { VerifyCertificateResult } from "@/types/certificate";
import { Button } from "@/components/ui/button";

export function VerifyResultCard({ result }: { result: VerifyCertificateResult }) {
  if (result.status === "not_found") {
    return (
      <Card>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-100">Verification Result</h3>
          <StatusBadge status="not_found" />
        </div>
        <p className="mt-3 text-sm text-slate-300">No certificate was found with the provided ID.</p>
      </Card>
    );
  }

  const certificate = result.certificate;
  if (!certificate) {
    return null;
  }

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-slate-100">Verification Result</h3>
        <StatusBadge status={result.status} />
      </div>

      <dl className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-slate-400">Student Name</dt>
          <dd className="font-medium text-slate-100">{certificate.studentName}</dd>
        </div>
        <div>
          <dt className="text-slate-400">Certificate ID</dt>
          <dd className="font-medium text-slate-100">{certificate.id}</dd>
        </div>
        <div>
          <dt className="text-slate-400">Issuer</dt>
          <dd className="font-medium text-slate-100">{certificate.issuerName}</dd>
        </div>
        <div>
          <dt className="text-slate-400">Issue Date</dt>
          <dd className="font-medium text-slate-100">{new Date(certificate.issueDate).toLocaleDateString()}</dd>
        </div>
      </dl>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link href={`/certificate/${encodeURIComponent(certificate.id)}`}>
          <Button>View Certificate</Button>
        </Link>
        {certificate.fileUrl ? (
          <a href={certificate.fileUrl} target="_blank" rel="noreferrer">
            <Button variant="secondary">Download PDF</Button>
          </a>
        ) : null}
      </div>
    </Card>
  );
}

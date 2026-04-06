import { CheckCircle2, ShieldAlert, ShieldQuestion } from "lucide-react";
import { CertificateStatus } from "@/types/certificate";
import { Badge } from "@/components/ui/badge";

export function StatusBadge({ status }: { status: CertificateStatus }) {
  if (status === "valid") {
    return (
      <Badge tone="valid" className="gap-1.5">
        <CheckCircle2 size={14} />
        Verified
      </Badge>
    );
  }

  if (status === "revoked") {
    return (
      <Badge tone="revoked" className="gap-1.5">
        <ShieldAlert size={14} />
        Revoked
      </Badge>
    );
  }

  return (
    <Badge tone="neutral" className="gap-1.5">
      <ShieldQuestion size={14} />
      Not Found
    </Badge>
  );
}

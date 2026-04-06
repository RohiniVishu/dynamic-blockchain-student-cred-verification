"use client";

import { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { IssueCertificatePayload } from "@/types/certificate";

interface Props {
  value: IssueCertificatePayload;
  loading: boolean;
  stageMessage: string;
  onChange: (next: IssueCertificatePayload) => void;
  onSubmit: () => Promise<void>;
}

export function IssueCertificateForm({ value, loading, stageMessage, onChange, onSubmit }: Props) {
  const submitForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSubmit();
  };

  return (
    <Card>
      <div className="mb-4">
        <h3 className="text-base font-semibold text-slate-100">Issue New Certificate</h3>
        <p className="text-sm text-slate-300">Enter student details and publish the certificate record.</p>
      </div>
      <form className="grid gap-3 md:grid-cols-2" onSubmit={submitForm}>
        <div className="space-y-1 md:col-span-2">
          <label className="text-xs font-medium text-slate-300">Student Name</label>
          <Input
            value={value.studentName}
            onChange={(e) => onChange({ ...value, studentName: e.target.value })}
            placeholder="e.g. Ayesha Sharma"
            required
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-300">Registration Number</label>
          <Input
            value={value.registrationNumber}
            onChange={(e) => onChange({ ...value, registrationNumber: e.target.value })}
            placeholder="e.g. CSE2022-104"
            required
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-300">Certificate ID</label>
          <Input
            value={value.certificateId}
            onChange={(e) => onChange({ ...value, certificateId: e.target.value })}
            placeholder="e.g. CERT-2026-001"
            required
          />
        </div>

        <div className="space-y-1 md:col-span-2">
          <label className="text-xs font-medium text-slate-300">Issue Date</label>
          <Input
            type="date"
            value={value.issueDate}
            onChange={(e) => onChange({ ...value, issueDate: e.target.value })}
            required
          />
        </div>

        <div className="mt-1 flex items-center gap-3 md:col-span-2">
          <Button type="submit" disabled={loading}>
            {loading ? "Please wait..." : "Issue Certificate"}
          </Button>
          {loading ? <p className="text-sm text-slate-300">{stageMessage}</p> : null}
        </div>
      </form>
    </Card>
  );
}

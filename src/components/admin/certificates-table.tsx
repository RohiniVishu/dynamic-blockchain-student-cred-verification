"use client";

import { Search } from "lucide-react";
import { Certificate } from "@/types/certificate";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/status-badge";
import { Skeleton } from "@/components/ui/skeleton";

interface Props {
  loading: boolean;
  certificates: Certificate[];
  search: string;
  onSearch: (value: string) => void;
  onRevokeClick: (certificate: Certificate) => void;
}

export function CertificatesTable({
  loading,
  certificates,
  search,
  onSearch,
  onRevokeClick,
}: Props) {
  return (
    <Card>
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h3 className="text-base font-semibold text-slate-100">Issued Certificates</h3>
        <div className="relative w-full md:w-72">
          <Search size={16} className="pointer-events-none absolute left-3 top-3 text-slate-500" />
          <Input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search by student or ID"
            className="pl-9"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400">
                <th className="px-2 py-3 font-medium">Certificate ID</th>
                <th className="px-2 py-3 font-medium">Student</th>
                <th className="px-2 py-3 font-medium">Date</th>
                <th className="px-2 py-3 font-medium">Status</th>
                <th className="px-2 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {certificates.length === 0 ? (
                <tr>
                  <td className="px-2 py-6 text-slate-400" colSpan={5}>
                    No certificates found for your search.
                  </td>
                </tr>
              ) : (
                certificates.map((certificate) => (
                  <tr key={certificate.id} className="border-b border-slate-800 text-slate-300">
                    <td className="px-2 py-3 font-medium text-slate-100">{certificate.id}</td>
                    <td className="px-2 py-3">{certificate.studentName}</td>
                    <td className="px-2 py-3">{new Date(certificate.issueDate).toLocaleDateString()}</td>
                    <td className="px-2 py-3">
                      <StatusBadge status={certificate.status} />
                    </td>
                    <td className="px-2 py-3">
                      {certificate.status === "revoked" ? (
                        <span className="text-slate-500">Already revoked</span>
                      ) : (
                        <Button variant="ghost" onClick={() => onRevokeClick(certificate)}>
                          Revoke
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

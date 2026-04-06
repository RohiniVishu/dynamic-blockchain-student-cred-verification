"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, AlertCircle, BarChart3, FileCheck2, ShieldBan, University } from "lucide-react";
import { CertificatesTable } from "@/components/admin/certificates-table";
import { IssueCertificateForm } from "@/components/admin/issue-certificate-form";
import { WalletPanel } from "@/components/admin/wallet-panel";
import { ConfirmModal } from "@/components/ui/modal";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { useWallet } from "@/hooks/useWallet";
import { issueCertificate, listCertificates, revokeCertificateApi } from "@/services/api";
import { issueCertificateOnChain, revokeCertificateOnChain } from "@/services/blockchain";
import { Certificate, IssueCertificatePayload } from "@/types/certificate";
import { toFriendlyError } from "@/utils/messages";

const defaultForm: IssueCertificatePayload = {
  studentName: "",
  registrationNumber: "",
  certificateId: "",
  issueDate: "",
};

export default function AdminDashboardPage() {
  const { pushToast } = useToast();
  const wallet = useWallet();
  const [form, setForm] = useState<IssueCertificatePayload>(defaultForm);
  const [issueLoading, setIssueLoading] = useState(false);
  const [stageMessage, setStageMessage] = useState("");
  const [actionError, setActionError] = useState(""); // For API/blockchain errors only
  const [tableLoading, setTableLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [revokeTarget, setRevokeTarget] = useState<Certificate | null>(null);
  const [revokeLoading, setRevokeLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Derive network error from wallet state (never stale)
  const networkError =
    wallet.isConnected && !wallet.networkReady
      ? "Please switch MetaMask to Polygon network"
      : "";

  // Show network error if present, otherwise action error
  const displayError = networkError || actionError;

  const refreshCertificates = async () => {
    setTableLoading(true);
    try {
      const list = await listCertificates();
      setCertificates(list);
    } catch (err) {
      setActionError(toFriendlyError(err, "Unable to load certificates."));
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    void refreshCertificates();
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return certificates;
    }

    return certificates.filter(
      (item) =>
        item.studentName.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query) ||
        item.registrationNumber.toLowerCase().includes(query),
    );
  }, [certificates, search]);

  const totalIssued = certificates.length;
  const totalRevoked = certificates.filter((item) => item.status === "revoked").length;
  const totalValid = certificates.filter((item) => item.status === "valid").length;

  const submitIssue = async () => {
    setIssueLoading(true);
    setActionError("");

    try {
      setStageMessage("Processing student details...");

      setStageMessage("Recording on secure network...");
      await issueCertificateOnChain(form.certificateId, form.registrationNumber, form.certificateId);

      setStageMessage("Saving certificate record...");
      await issueCertificate(form);

      setStageMessage("Success");
      setForm(defaultForm);
      await refreshCertificates();
      pushToast("Certificate issued successfully.", "valid");
    } catch (err) {
      setActionError(toFriendlyError(err, "Unable to issue certificate."));
      pushToast("Issue request failed. Please try again.", "revoked");
    } finally {
      setIssueLoading(false);
      setTimeout(() => setStageMessage(""), 500);
    }
  };

  const confirmRevoke = async () => {
    if (!revokeTarget) {
      return;
    }

    setRevokeLoading(true);
    setActionError("");

    try {
      await revokeCertificateOnChain(revokeTarget.id);
      await revokeCertificateApi(revokeTarget.id);
      pushToast("Certificate revoked successfully.", "valid");
      setRevokeTarget(null);
      await refreshCertificates();
    } catch (err) {
      setActionError(toFriendlyError(err, "Unable to revoke certificate."));
      pushToast("Revoke request failed.", "revoked");
    } finally {
      setRevokeLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[radial-gradient(circle_at_10%_10%,#0b1220_0%,#020202_45%,#020202_100%)]">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[240px_1fr]">
        <aside className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-xl">
          <div className="mb-4 flex items-center justify-between gap-3 text-slate-100">
            <Link
              href="/"
              aria-label="Back to home"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-950/60 text-slate-200 transition hover:border-teal-500 hover:text-teal-300"
            >
              <ArrowLeft size={16} />
            </Link>
            <div className="flex items-center gap-2">
              <University size={18} />
              <h1 className="font-semibold">University Panel</h1>
            </div>
          </div>
          <nav className="mt-6 space-y-2 text-sm">
            <a href="#dashboard" className="block rounded-xl bg-teal-500/20 px-3 py-2 text-teal-200 transition hover:bg-teal-500/30">
              Dashboard
            </a>
            <a href="#issue-certificate" className="block rounded-xl px-3 py-2 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100">
              Issue Certificate
            </a>
            <a href="#manage-records" className="block rounded-xl px-3 py-2 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100">
              Manage Records
            </a>
          </nav>
        </aside>

        <main className="space-y-6">
          <header id="dashboard" className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-100">Certificate Operations</h2>
              <p className="text-sm text-slate-300">Issue, review, and manage student certificates.</p>
            </div>
            {isMounted ? (
              <WalletPanel
                address={wallet.address}
                connected={wallet.isConnected}
                chainId={wallet.chainId}
                targetChainId={wallet.targetChainId}
                networkReady={wallet.networkReady}
                isCorrectNetwork={wallet.isCorrectNetwork}
                loading={wallet.loading}
                switchLoading={wallet.switchingNetwork}
                error={wallet.error}
                onConnect={wallet.connect}
                onSwitchNetwork={wallet.switchNetwork}
              />
            ) : (
              <Card className="min-h-[180px] space-y-4">
                <div className="h-5 w-40 rounded bg-slate-800/80" />
                <div className="h-4 w-24 rounded bg-slate-800/70" />
                <div className="h-4 w-28 rounded bg-slate-800/70" />
                <div className="h-4 w-52 rounded bg-slate-800/60" />
              </Card>
            )}
          </header>

          <section className="grid gap-4 sm:grid-cols-3">
            <Card className="flex items-center gap-3">
              <FileCheck2 className="text-teal-300" />
              <div>
                <p className="text-xs text-slate-400">Total Issued</p>
                <p className="text-xl font-semibold text-slate-100">{totalIssued}</p>
              </div>
            </Card>
            <Card className="flex items-center gap-3">
              <ShieldBan className="text-rose-600" />
              <div>
                <p className="text-xs text-slate-400">Revoked</p>
                <p className="text-xl font-semibold text-slate-100">{totalRevoked}</p>
              </div>
            </Card>
            <Card className="flex items-center gap-3">
              <BarChart3 className="text-emerald-400" />
              <div>
                <p className="text-xs text-slate-400">Currently Valid</p>
                <p className="text-xl font-semibold text-slate-100">{totalValid}</p>
              </div>
            </Card>
          </section>

          {displayError ? (
            <Card className="flex items-start gap-2 border-rose-700/40 bg-rose-900/25 text-rose-200">
              <AlertCircle size={16} className="mt-0.5" />
              <p className="text-sm">{displayError}</p>
            </Card>
          ) : null}

          {isMounted ? (
            <div id="issue-certificate">
            <IssueCertificateForm
              value={form}
              loading={issueLoading}
              stageMessage={stageMessage}
              onChange={setForm}
              onSubmit={submitIssue}
            />
            </div>
          ) : (
            <Card className="min-h-[320px]" />
          )}

          {isMounted ? (
            <div id="manage-records">
            <CertificatesTable
              loading={tableLoading}
              certificates={filtered}
              search={search}
              onSearch={setSearch}
              onRevokeClick={setRevokeTarget}
            />
            </div>
          ) : (
            <Card className="min-h-[320px]" />
          )}
        </main>
      </div>

      <ConfirmModal
        open={Boolean(revokeTarget)}
        title="Revoke certificate?"
        description={
          revokeTarget
            ? `This will mark certificate ${revokeTarget.id} as revoked and verifiers will be notified.`
            : ""
        }
        confirmText="Revoke"
        loading={revokeLoading}
        onCancel={() => setRevokeTarget(null)}
        onConfirm={confirmRevoke}
      />
    </div>
  );
}

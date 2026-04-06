export type CertificateStatus = "valid" | "revoked" | "not_found";

export interface Certificate {
  id: string;
  studentName: string;
  registrationNumber: string;
  issuerName: string;
  issueDate: string;
  status: Exclude<CertificateStatus, "not_found">;
  fileUrl?: string;
  transactionId?: string;
}

export interface VerifyCertificateResult {
  status: CertificateStatus;
  certificate?: Certificate;
  message: string;
}

export interface IssueCertificatePayload {
  studentName: string;
  registrationNumber: string;
  certificateId: string;
  issueDate: string;
}

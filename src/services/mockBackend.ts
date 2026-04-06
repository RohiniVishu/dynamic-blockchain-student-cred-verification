import { Certificate, IssueCertificatePayload, VerifyCertificateResult } from "@/types/certificate";

const STORAGE_KEY = "certificates";
const DEFAULT_ISSUER_NAME = "University Administration";

// Removed all seeded certificates
// const seedCertificates: Certificate[] = [];

let inMemoryCertificates: Certificate[] = [];

function isBrowser() {
  return typeof window !== "undefined";
}

function normalizeCertificate(certificate: Certificate): Certificate {
  return {
    ...certificate,
    issuerName: certificate.issuerName || DEFAULT_ISSUER_NAME,
    status: certificate.status === "revoked" ? "revoked" : "valid",
  };
}

function readCertificates(): Certificate[] {
  if (!isBrowser()) {
    return inMemoryCertificates.map(normalizeCertificate);
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
      inMemoryCertificates = [];
      return [];
    }

    const parsed = JSON.parse(stored) as Certificate[];
    if (!Array.isArray(parsed)) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
      inMemoryCertificates = [];
      return [];
    }

    inMemoryCertificates = parsed.map(normalizeCertificate);
    return [...inMemoryCertificates];
  } catch {
    inMemoryCertificates = [];
    return [];
  }
}

function writeCertificates(certificates: Certificate[]) {
  const nextCertificates = certificates.map(normalizeCertificate);
  inMemoryCertificates = nextCertificates;

  if (isBrowser()) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCertificates));
  }
}

function createMockTransactionId(certificateId: string) {
  return `mock-tx-${certificateId}-${Date.now()}`;
}

export async function mockListCertificates(): Promise<Certificate[]> {
  return readCertificates();
}

export async function mockIssueCertificate(payload: IssueCertificatePayload): Promise<Certificate> {
  const certificates = readCertificates();
  const existing = certificates.find((certificate) => certificate.id === payload.certificateId);

  if (existing) {
    throw new Error(`Certificate ${payload.certificateId} already exists.`);
  }

  const nextCertificate: Certificate = {
    id: payload.certificateId,
    studentName: payload.studentName,
    registrationNumber: payload.registrationNumber,
    issuerName: DEFAULT_ISSUER_NAME,
    issueDate: payload.issueDate,
    status: "valid",
    transactionId: createMockTransactionId(payload.certificateId),
  };

  writeCertificates([nextCertificate, ...certificates]);
  return nextCertificate;
}

export async function clearAllCertificates(): Promise<void> {
  inMemoryCertificates = [];

  if (isBrowser()) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
  }
}

export async function mockRevokeCertificate(certificateId: string): Promise<void> {
  const certificates = readCertificates();
  const index = certificates.findIndex((certificate) => certificate.id === certificateId);

  if (index === -1) {
    throw new Error(`Certificate ${certificateId} was not found.`);
  }

  const currentCertificate = certificates[index];
  const nextCertificates = [...certificates];
  nextCertificates[index] = {
    ...currentCertificate,
    status: "revoked",
  };

  writeCertificates(nextCertificates);
}

export async function mockGetCertificateById(certificateId: string): Promise<Certificate | null> {
  const certificate = readCertificates().find((item) => item.id === certificateId);
  return certificate ? { ...certificate } : null;
}

export async function mockVerifyCertificate(certificateId: string): Promise<VerifyCertificateResult> {
  const certificate = await mockGetCertificateById(certificateId);

  if (!certificate) {
    return {
      status: "not_found",
      message: "Certificate not found.",
    };
  }

  return {
    status: certificate.status,
    certificate,
    message:
      certificate.status === "revoked"
        ? "Certificate has been revoked."
        : "Certificate is valid.",
  };
}
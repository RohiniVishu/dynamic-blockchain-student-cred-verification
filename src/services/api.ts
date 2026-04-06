import axios from "axios";
import {
  Certificate,
  IssueCertificatePayload,
  VerifyCertificateResult,
} from "@/types/certificate";
import {
  mockGetCertificateById,
  mockIssueCertificate,
  mockListCertificates,
  mockRevokeCertificate,
  mockVerifyCertificate,
} from "@/services/mockBackend";

const USE_MOCK = true;

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000/api",
  timeout: 15000,
});

export async function issueCertificate(data: IssueCertificatePayload): Promise<Certificate> {
  if (USE_MOCK) {
    return mockIssueCertificate(data);
  }

  const response = await api.post("/certificates/issue", data);
  return response.data.certificate;
}

export async function listCertificates(): Promise<Certificate[]> {
  if (USE_MOCK) {
    return mockListCertificates();
  }

  const response = await api.get("/certificates");
  return response.data.certificates ?? [];
}

export async function verifyCertificate(certificateId: string): Promise<VerifyCertificateResult> {
  if (USE_MOCK) {
    return mockVerifyCertificate(certificateId);
  }

  const response = await api.get(`/certificates/verify/${encodeURIComponent(certificateId)}`);
  return response.data;
}

export async function getCertificateById(certificateId: string): Promise<Certificate | null> {
  if (USE_MOCK) {
    return mockGetCertificateById(certificateId);
  }

  try {
    const response = await api.get(`/certificates/${encodeURIComponent(certificateId)}`);
    return response.data.certificate ?? null;
  } catch {
    return null;
  }
}

export async function revokeCertificateApi(certificateId: string): Promise<void> {
  if (USE_MOCK) {
    await mockRevokeCertificate(certificateId);
    return;
  }

  await api.post(`/certificates/${encodeURIComponent(certificateId)}/revoke`);
}

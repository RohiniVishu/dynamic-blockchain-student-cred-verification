const { ethers } = require("ethers");
const crypto     = require("crypto");
require("dotenv").config();

// ─────────────────────────────────────────────
// CONFIG
// ─────────────────────────────────────────────

const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;

// ✅ FORCE LOCAL NETWORK (fixes your error)
const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");

// ─────────────────────────────────────────────
// ABI
// ─────────────────────────────────────────────

const CONTRACT_ABI = [
  "function issueCertificate(bytes32 certHash, string ipfsCID, string studentId)",
  "function batchIssueCertificates(bytes32[] certHashes, string[] ipfsCIDs, string[] studentIds)",
  "function revokeCertificate(bytes32 certHash, string reason)",
  "function verifyCertificate(bytes32 certHash) view returns (bool, bool, string, string, address, uint256, string)",
  "function isValid(bytes32 certHash) view returns (bool)",
  "function getCertificatesByStudent(string studentId) view returns (bytes32[])",
  "function totalIssued() view returns (uint256)"
];

// ─────────────────────────────────────────────
// CONTRACT HELPERS
// ─────────────────────────────────────────────

function getReadOnlyContract() {
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
}

// ✅ FIXED (async + correct signer)
async function getSignedContract() {
  const signer = await provider.getSigner(0);
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
}

// ─────────────────────────────────────────────
// HASH FUNCTION
// ─────────────────────────────────────────────

function computeCertHash(buffer) {
  const hash = crypto.createHash("sha256").update(buffer).digest("hex");
  return "0x" + hash;
}

// ─────────────────────────────────────────────
// ISSUE CERTIFICATE
// ─────────────────────────────────────────────

async function issueCertificate(certHashHex, ipfsCID, studentId) {
  const contract = await getSignedContract();

  const tx = await contract.issueCertificate(certHashHex, ipfsCID, studentId);
  const receipt = await tx.wait();

  return {
    txHash: tx.hash,
    blockNumber: receipt.blockNumber,
  };
}

// ─────────────────────────────────────────────
// BATCH ISSUE
// ─────────────────────────────────────────────

async function batchIssueCertificates(certs) {
  const contract = await getSignedContract();

  const certHashes = certs.map(c => c.certHashHex);
  const ipfsCIDs   = certs.map(c => c.ipfsCID);
  const studentIds = certs.map(c => c.studentId);

  const tx = await contract.batchIssueCertificates(certHashes, ipfsCIDs, studentIds);
  const receipt = await tx.wait();

  return {
    txHash: tx.hash,
    blockNumber: receipt.blockNumber,
  };
}

// ─────────────────────────────────────────────
// VERIFY
// ─────────────────────────────────────────────

async function verifyCertificate(certHashHex) {
  const contract = getReadOnlyContract();

  const result = await contract.verifyCertificate(certHashHex);

  return {
    exists: result[0],
    isRevoked: result[1],
    ipfsCID: result[2],
    studentId: result[3],
    issuer: result[4],
    issuedAt: Number(result[5]),
    revokeReason: result[6],
  };
}

// ─────────────────────────────────────────────
// QUICK CHECK
// ─────────────────────────────────────────────

async function isValid(certHashHex) {
  const contract = getReadOnlyContract();
  return await contract.isValid(certHashHex);
}

// ─────────────────────────────────────────────
// REVOKE
// ─────────────────────────────────────────────

async function revokeCertificate(certHashHex, reason) {
  const contract = await getSignedContract();

  const tx = await contract.revokeCertificate(certHashHex, reason);
  const receipt = await tx.wait();

  return {
    txHash: tx.hash,
    blockNumber: receipt.blockNumber,
  };
}

// ─────────────────────────────────────────────
// GET STUDENT CERTS
// ─────────────────────────────────────────────

async function getCertificatesByStudent(studentId) {
  const contract = getReadOnlyContract();
  return await contract.getCertificatesByStudent(studentId);
}

// ─────────────────────────────────────────────
// EXPORTS
// ─────────────────────────────────────────────

module.exports = {
  computeCertHash,
  issueCertificate,
  batchIssueCertificates,
  verifyCertificate,
  isValid,
  revokeCertificate,
  getCertificatesByStudent,
};

// ─────────────────────────────────────────────
// DEMO (FIXED)
// ─────────────────────────────────────────────

if (require.main === module) {
  (async () => {
    console.log("\n=== CertificateRegistry Demo ===\n");

    const dummyPDF = Buffer.from("Test PDF");
    const hash = computeCertHash(dummyPDF);

    console.log("Hash:", hash);

    // ✅ ISSUE FIRST (THIS WAS MISSING)
    await issueCertificate(hash, "QmDummyCID", "PES1UG22CS001");

    // ✅ THEN VERIFY
    const result = await verifyCertificate(hash);

    console.log("\nVerification Result:");
    console.log(result);

  })().catch(console.error);
}
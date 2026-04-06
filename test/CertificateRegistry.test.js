/**
 * test/CertificateRegistry.test.js
 *
 * Full test suite for CertificateRegistry smart contract.
 * Run with: npx hardhat test
 * With gas report: REPORT_GAS=true npx hardhat test
 * With coverage: npx hardhat coverage
 */

const { expect }       = require("chai");
const { ethers }       = require("hardhat");
const { anyValue }     = require("@nomicfoundation/hardhat-chai-matchers/withArgs");
const crypto           = require("crypto");

// ─────────────────────────────────────────────────────────────────────────────
//  HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/** Computes SHA-256 of a string and returns it as bytes32 hex */
function sha256(data) {
  return "0x" + crypto.createHash("sha256").update(data).digest("hex");
}

/** Generates a unique cert hash using a seed string */
function certHash(seed) {
  return sha256("certificate-" + seed);
}

const SAMPLE_CID        = "QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco";
const SAMPLE_STUDENT_ID = "PES1UG22CS001";

// ─────────────────────────────────────────────────────────────────────────────
//  TEST SUITE
// ─────────────────────────────────────────────────────────────────────────────

describe("CertificateRegistry", function () {
  let contract;
  let admin, issuer, revoker, stranger, employer;

  // Roles (computed from contract)
  let ISSUER_ROLE, REVOKER_ROLE, DEFAULT_ADMIN_ROLE;

  // ── Deploy a fresh contract before each test ─────────────────────────
  beforeEach(async function () {
    [admin, issuer, revoker, stranger, employer] = await ethers.getSigners();

    const CertificateRegistry = await ethers.getContractFactory("CertificateRegistry");
    contract = await CertificateRegistry.deploy(admin.address);
    await contract.waitForDeployment();

    // Cache role constants
    ISSUER_ROLE       = await contract.ISSUER_ROLE();
    REVOKER_ROLE      = await contract.REVOKER_ROLE();
    DEFAULT_ADMIN_ROLE = await contract.DEFAULT_ADMIN_ROLE();

    // Grant issuer and revoker roles to separate accounts
    await contract.connect(admin).grantRole(ISSUER_ROLE, issuer.address);
    await contract.connect(admin).grantRole(REVOKER_ROLE, revoker.address);
  });

  // ═══════════════════════════════════════════════════════════════════════════
  //  DEPLOYMENT
  // ═══════════════════════════════════════════════════════════════════════════

  describe("Deployment", function () {
    it("should set the admin correctly", async function () {
      expect(await contract.hasRole(DEFAULT_ADMIN_ROLE, admin.address)).to.be.true;
    });

    it("should grant admin ISSUER_ROLE and REVOKER_ROLE", async function () {
      expect(await contract.hasRole(ISSUER_ROLE,  admin.address)).to.be.true;
      expect(await contract.hasRole(REVOKER_ROLE, admin.address)).to.be.true;
    });

    it("should start with totalIssued = 0", async function () {
      expect(await contract.totalIssued()).to.equal(0);
    });

    it("should revert if admin address is zero address", async function () {
      const Factory = await ethers.getContractFactory("CertificateRegistry");
      await expect(Factory.deploy(ethers.ZeroAddress))
        .to.be.revertedWith("Admin cannot be zero address");
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  //  ISSUE CERTIFICATE
  // ═══════════════════════════════════════════════════════════════════════════

  describe("issueCertificate", function () {
    it("should allow an issuer to issue a certificate", async function () {
      const hash = certHash("student1-cert1");

      await expect(
        contract.connect(issuer).issueCertificate(hash, SAMPLE_CID, SAMPLE_STUDENT_ID)
      ).to.emit(contract, "CertificateIssued")
        .withArgs(hash, SAMPLE_STUDENT_ID, SAMPLE_CID, issuer.address, anyValue);

      expect(await contract.totalIssued()).to.equal(1);
    });

    it("should store the certificate data correctly", async function () {
      const hash = certHash("student1-cert2");
      await contract.connect(issuer).issueCertificate(hash, SAMPLE_CID, SAMPLE_STUDENT_ID);

      const result = await contract.verifyCertificate(hash);
      expect(result.exists).to.be.true;
      expect(result.isRevoked).to.be.false;
      expect(result.ipfsCID).to.equal(SAMPLE_CID);
      expect(result.studentId).to.equal(SAMPLE_STUDENT_ID);
      expect(result.issuer).to.equal(issuer.address);
      expect(result.revokeReason).to.equal("");
    });

    it("should revert if called by an account without ISSUER_ROLE", async function () {
      const hash = certHash("stranger-attempt");
      await expect(
        contract.connect(stranger).issueCertificate(hash, SAMPLE_CID, SAMPLE_STUDENT_ID)
      ).to.be.reverted;
    });

    it("should revert if certHash is zero (empty)", async function () {
      await expect(
        contract.connect(issuer).issueCertificate(ethers.ZeroHash, SAMPLE_CID, SAMPLE_STUDENT_ID)
      ).to.be.revertedWithCustomError(contract, "EmptyHash");
    });

    it("should revert if IPFS CID is empty string", async function () {
      const hash = certHash("empty-cid");
      await expect(
        contract.connect(issuer).issueCertificate(hash, "", SAMPLE_STUDENT_ID)
      ).to.be.revertedWithCustomError(contract, "EmptyCID");
    });

    it("should revert if studentId is empty string", async function () {
      const hash = certHash("empty-student");
      await expect(
        contract.connect(issuer).issueCertificate(hash, SAMPLE_CID, "")
      ).to.be.revertedWithCustomError(contract, "EmptyStudentId");
    });

    it("should revert if the same certHash is issued twice", async function () {
      const hash = certHash("duplicate");
      await contract.connect(issuer).issueCertificate(hash, SAMPLE_CID, SAMPLE_STUDENT_ID);

      await expect(
        contract.connect(issuer).issueCertificate(hash, SAMPLE_CID, SAMPLE_STUDENT_ID)
      ).to.be.revertedWithCustomError(contract, "CertAlreadyExists").withArgs(hash);
    });

    it("should track multiple certificates per student", async function () {
      const hash1 = certHash("student-multi-1");
      const hash2 = certHash("student-multi-2");

      await contract.connect(issuer).issueCertificate(hash1, SAMPLE_CID, SAMPLE_STUDENT_ID);
      await contract.connect(issuer).issueCertificate(hash2, SAMPLE_CID, SAMPLE_STUDENT_ID);

      const hashes = await contract.getCertificatesByStudent(SAMPLE_STUDENT_ID);
      expect(hashes.length).to.equal(2);
      expect(hashes[0]).to.equal(hash1);
      expect(hashes[1]).to.equal(hash2);
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  //  BATCH ISSUE
  // ═══════════════════════════════════════════════════════════════════════════

  describe("batchIssueCertificates", function () {
    it("should issue multiple certificates in one call", async function () {
      const hashes     = [certHash("batch-1"), certHash("batch-2"), certHash("batch-3")];
      const cids       = [SAMPLE_CID, SAMPLE_CID, SAMPLE_CID];
      const studentIds = ["PES001", "PES002", "PES003"];

      await contract.connect(issuer).batchIssueCertificates(hashes, cids, studentIds);

      expect(await contract.totalIssued()).to.equal(3);

      for (let i = 0; i < hashes.length; i++) {
        const result = await contract.verifyCertificate(hashes[i]);
        expect(result.exists).to.be.true;
        expect(result.studentId).to.equal(studentIds[i]);
      }
    });

    it("should revert if arrays have different lengths", async function () {
      const hashes = [certHash("mismatch-1"), certHash("mismatch-2")];
      const cids   = [SAMPLE_CID]; // wrong length

      await expect(
        contract.connect(issuer).batchIssueCertificates(hashes, cids, ["S001", "S002"])
      ).to.be.revertedWith("Array length mismatch: CIDs");
    });

    it("should revert if batch size > 100", async function () {
      const hashes     = Array.from({ length: 101 }, (_, i) => certHash(`big-${i}`));
      const cids       = Array(101).fill(SAMPLE_CID);
      const studentIds = Array.from({ length: 101 }, (_, i) => `S${i}`);

      await expect(
        contract.connect(issuer).batchIssueCertificates(hashes, cids, studentIds)
      ).to.be.revertedWith("Batch too large (max 100)");
    });

    it("should revert if called by non-issuer", async function () {
      await expect(
        contract.connect(stranger).batchIssueCertificates(
          [certHash("unauth")], [SAMPLE_CID], ["S001"]
        )
      ).to.be.reverted;
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  //  VERIFY CERTIFICATE
  // ═══════════════════════════════════════════════════════════════════════════

  describe("verifyCertificate", function () {
    it("should return exists=false for an unknown hash", async function () {
      const unknownHash = certHash("never-issued");
      const result = await contract.verifyCertificate(unknownHash);
      expect(result.exists).to.be.false;
      expect(result.ipfsCID).to.equal("");
    });

    it("should return correct data for a valid certificate", async function () {
      const hash = certHash("verify-valid");
      await contract.connect(issuer).issueCertificate(hash, SAMPLE_CID, SAMPLE_STUDENT_ID);

      const result = await contract.verifyCertificate(hash);
      expect(result.exists).to.be.true;
      expect(result.isRevoked).to.be.false;
      expect(result.ipfsCID).to.equal(SAMPLE_CID);
    });

    it("should be callable by anyone (employer, stranger, etc.)", async function () {
      const hash = certHash("public-verify");
      await contract.connect(issuer).issueCertificate(hash, SAMPLE_CID, SAMPLE_STUDENT_ID);

      // Employer (no role) can still call verify
      const result = await contract.connect(employer).verifyCertificate(hash);
      expect(result.exists).to.be.true;
    });

    it("isValid() should return true for a valid cert", async function () {
      const hash = certHash("is-valid-test");
      await contract.connect(issuer).issueCertificate(hash, SAMPLE_CID, SAMPLE_STUDENT_ID);
      expect(await contract.isValid(hash)).to.be.true;
    });

    it("isValid() should return false for unknown hash", async function () {
      expect(await contract.isValid(certHash("unknown"))).to.be.false;
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  //  REVOKE CERTIFICATE
  // ═══════════════════════════════════════════════════════════════════════════

  describe("revokeCertificate", function () {
    let hash;

    beforeEach(async function () {
      hash = certHash("to-revoke");
      await contract.connect(issuer).issueCertificate(hash, SAMPLE_CID, SAMPLE_STUDENT_ID);
    });

    it("should allow revoker to revoke a certificate", async function () {
      await expect(
        contract.connect(revoker).revokeCertificate(hash, "Fraudulent certificate")
      ).to.emit(contract, "CertificateRevoked")
        .withArgs(hash, SAMPLE_STUDENT_ID, revoker.address, anyValue, "Fraudulent certificate");

      const result = await contract.verifyCertificate(hash);
      expect(result.isRevoked).to.be.true;
      expect(result.revokeReason).to.equal("Fraudulent certificate");
    });

    it("should set isValid() to false after revocation", async function () {
      await contract.connect(revoker).revokeCertificate(hash, "Revoked");
      expect(await contract.isValid(hash)).to.be.false;
    });

    it("should revert if trying to revoke non-existent certificate", async function () {
      const unknownHash = certHash("does-not-exist");
      await expect(
        contract.connect(revoker).revokeCertificate(unknownHash, "reason")
      ).to.be.revertedWithCustomError(contract, "CertNotFound");
    });

    it("should revert if trying to revoke an already revoked certificate", async function () {
      await contract.connect(revoker).revokeCertificate(hash, "First revoke");
      await expect(
        contract.connect(revoker).revokeCertificate(hash, "Second revoke")
      ).to.be.revertedWithCustomError(contract, "CertAlreadyRevoked");
    });

    it("should revert if called by an account without REVOKER_ROLE", async function () {
      await expect(
        contract.connect(stranger).revokeCertificate(hash, "Unauthorized")
      ).to.be.reverted;
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  //  PAUSE / UNPAUSE
  // ═══════════════════════════════════════════════════════════════════════════

  describe("Pause functionality", function () {
    it("should allow admin to pause the contract", async function () {
      await contract.connect(admin).pause();
      expect(await contract.paused()).to.be.true;
    });

    it("should prevent issuing when paused", async function () {
      await contract.connect(admin).pause();
      const hash = certHash("paused-issue");
      await expect(
        contract.connect(issuer).issueCertificate(hash, SAMPLE_CID, SAMPLE_STUDENT_ID)
      ).to.be.reverted;
    });

    it("should prevent revoking when paused", async function () {
      const hash = certHash("pre-pause");
      await contract.connect(issuer).issueCertificate(hash, SAMPLE_CID, SAMPLE_STUDENT_ID);

      await contract.connect(admin).pause();
      await expect(
        contract.connect(revoker).revokeCertificate(hash, "while paused")
      ).to.be.reverted;
    });

    it("should allow unpausing and resuming operations", async function () {
      await contract.connect(admin).pause();
      await contract.connect(admin).unpause();

      const hash = certHash("after-unpause");
      await expect(
        contract.connect(issuer).issueCertificate(hash, SAMPLE_CID, SAMPLE_STUDENT_ID)
      ).to.not.be.reverted;
    });

    it("should revert if non-admin tries to pause", async function () {
      await expect(contract.connect(stranger).pause()).to.be.reverted;
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  //  ROLE MANAGEMENT
  // ═══════════════════════════════════════════════════════════════════════════

  describe("Role management", function () {
    it("should allow admin to grant ISSUER_ROLE to a new account", async function () {
      await contract.connect(admin).grantRole(ISSUER_ROLE, stranger.address);
      expect(await contract.hasRole(ISSUER_ROLE, stranger.address)).to.be.true;
    });

    it("should allow admin to revoke ISSUER_ROLE", async function () {
      await contract.connect(admin).revokeRole(ISSUER_ROLE, issuer.address);
      expect(await contract.hasRole(ISSUER_ROLE, issuer.address)).to.be.false;

      const hash = certHash("after-role-revoke");
      await expect(
        contract.connect(issuer).issueCertificate(hash, SAMPLE_CID, SAMPLE_STUDENT_ID)
      ).to.be.reverted;
    });

    it("should not allow stranger to grant roles", async function () {
      await expect(
        contract.connect(stranger).grantRole(ISSUER_ROLE, stranger.address)
      ).to.be.reverted;
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
//  Helper: get the next block's timestamp (approximately)
// ─────────────────────────────────────────────────────────────────────────────
async function getBlockTimestamp() {
  const block = await ethers.provider.getBlock("latest");
  return block.timestamp;
}
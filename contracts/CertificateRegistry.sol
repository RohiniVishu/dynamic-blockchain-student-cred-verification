// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title CertificateRegistry
 * @notice Tamper-proof academic certificate registry on Polygon PoS
 * @dev Uses role-based access control. Only authorized issuers can add certificates.
 *      Anyone can verify. Admins can revoke and pause the contract.
 *
 * Roles:
 *   DEFAULT_ADMIN_ROLE → University super-admin (can grant/revoke roles)
 *   ISSUER_ROLE        → University staff who can issue certificates
 *   REVOKER_ROLE       → Staff who can revoke certificates (e.g., in case of fraud)
 */
contract CertificateRegistry is AccessControl, Pausable, ReentrancyGuard {

    // ─────────────────────────────────────────────
    //  ROLES
    // ─────────────────────────────────────────────
    bytes32 public constant ISSUER_ROLE  = keccak256("ISSUER_ROLE");
    bytes32 public constant REVOKER_ROLE = keccak256("REVOKER_ROLE");

    // ─────────────────────────────────────────────
    //  DATA STRUCTURES
    // ─────────────────────────────────────────────

    /**
     * @dev Represents one issued certificate.
     * @param certHash   SHA-256 hash of the certificate PDF (bytes32)
     * @param ipfsCID    IPFS Content Identifier where the PDF is stored
     * @param studentId  University student ID (off-chain reference)
     * @param issuer     Ethereum address of the issuer
     * @param issuedAt   Block timestamp when the certificate was issued
     * @param isRevoked  True if the certificate has been revoked
     * @param revokedAt  Timestamp of revocation (0 if not revoked)
     * @param revokeReason Human-readable reason for revocation
     */
    struct Certificate {
        bytes32 certHash;
        string  ipfsCID;
        string  studentId;
        address issuer;
        uint256 issuedAt;
        bool    isRevoked;
        uint256 revokedAt;
        string  revokeReason;
    }

    // ─────────────────────────────────────────────
    //  STORAGE
    // ─────────────────────────────────────────────

    /// @dev certHash → Certificate struct
    mapping(bytes32 => Certificate) private certificates;

    /// @dev studentId → list of certHashes issued to that student
    mapping(string => bytes32[]) private studentCertificates;

    /// @dev total number of certificates ever issued (never decremented on revoke)
    uint256 public totalIssued;

    // ─────────────────────────────────────────────
    //  EVENTS
    // ─────────────────────────────────────────────

    event CertificateIssued(
        bytes32 indexed certHash,
        string  indexed studentId,
        string          ipfsCID,
        address indexed issuer,
        uint256         issuedAt
    );

    event CertificateRevoked(
        bytes32 indexed certHash,
        string  indexed studentId,
        address indexed revokedBy,
        uint256         revokedAt,
        string          reason
    );

    event ContractPaused(address by);
    event ContractUnpaused(address by);

    // ─────────────────────────────────────────────
    //  ERRORS  (gas-efficient custom errors)
    // ─────────────────────────────────────────────

    error CertAlreadyExists(bytes32 certHash);
    error CertNotFound(bytes32 certHash);
    error CertAlreadyRevoked(bytes32 certHash);
    error EmptyHash();
    error EmptyCID();
    error EmptyStudentId();

    // ─────────────────────────────────────────────
    //  CONSTRUCTOR
    // ─────────────────────────────────────────────

    /**
     * @param adminAddress The university super-admin wallet address.
     *                     This address gets DEFAULT_ADMIN_ROLE, ISSUER_ROLE, and REVOKER_ROLE.
     */
    constructor(address adminAddress) {
        require(adminAddress != address(0), "Admin cannot be zero address");

        _grantRole(DEFAULT_ADMIN_ROLE, adminAddress);
        _grantRole(ISSUER_ROLE,        adminAddress);
        _grantRole(REVOKER_ROLE,       adminAddress);
    }

    // ─────────────────────────────────────────────
    //  ISSUER FUNCTIONS
    // ─────────────────────────────────────────────

    /**
     * @notice Issue a new certificate on-chain.
     * @dev Only callable by accounts with ISSUER_ROLE. Contract must not be paused.
     *
     * @param certHash  SHA-256 hash of the certificate PDF, computed off-chain.
     *                  Pass as bytes32 (prefix with 0x).
     * @param ipfsCID   IPFS CID string (e.g. "QmXyz..." or "bafybei...")
     * @param studentId University student ID string (e.g. "PES1UG22CS001")
     *
     * Emits {CertificateIssued}.
     */
    function issueCertificate(
        bytes32 certHash,
        string calldata ipfsCID,
        string calldata studentId
    )
        external
        onlyRole(ISSUER_ROLE)
        whenNotPaused
        nonReentrant
    {
        // ── Input validation ──
        if (certHash == bytes32(0))                  revert EmptyHash();
        if (bytes(ipfsCID).length == 0)              revert EmptyCID();
        if (bytes(studentId).length == 0)            revert EmptyStudentId();
        if (certificates[certHash].issuedAt != 0)    revert CertAlreadyExists(certHash);

        // ── Store ──
        certificates[certHash] = Certificate({
            certHash:     certHash,
            ipfsCID:      ipfsCID,
            studentId:    studentId,
            issuer:       msg.sender,
            issuedAt:     block.timestamp,
            isRevoked:    false,
            revokedAt:    0,
            revokeReason: ""
        });

        studentCertificates[studentId].push(certHash);
        totalIssued++;

        emit CertificateIssued(certHash, studentId, ipfsCID, msg.sender, block.timestamp);
    }

    /**
     * @notice Batch-issue multiple certificates in one transaction (saves gas).
     * @dev All arrays must have the same length.
     */
    function batchIssueCertificates(
        bytes32[] calldata certHashes,
        string[]  calldata ipfsCIDs,
        string[]  calldata studentIds
    )
        external
        onlyRole(ISSUER_ROLE)
        whenNotPaused
        nonReentrant
    {
        uint256 len = certHashes.length;
        require(len > 0,                        "Empty batch");
        require(len == ipfsCIDs.length,         "Array length mismatch: CIDs");
        require(len == studentIds.length,       "Array length mismatch: studentIds");
        require(len <= 100,                     "Batch too large (max 100)");

        for (uint256 i = 0; i < len; i++) {
            bytes32 h = certHashes[i];

            if (h == bytes32(0))                         revert EmptyHash();
            if (bytes(ipfsCIDs[i]).length == 0)          revert EmptyCID();
            if (bytes(studentIds[i]).length == 0)        revert EmptyStudentId();
            if (certificates[h].issuedAt != 0)           revert CertAlreadyExists(h);

            certificates[h] = Certificate({
                certHash:     h,
                ipfsCID:      ipfsCIDs[i],
                studentId:    studentIds[i],
                issuer:       msg.sender,
                issuedAt:     block.timestamp,
                isRevoked:    false,
                revokedAt:    0,
                revokeReason: ""
            });

            studentCertificates[studentIds[i]].push(h);
            totalIssued++;

            emit CertificateIssued(h, studentIds[i], ipfsCIDs[i], msg.sender, block.timestamp);
        }
    }

    // ─────────────────────────────────────────────
    //  REVOKER FUNCTIONS
    // ─────────────────────────────────────────────

    /**
     * @notice Revoke a certificate (e.g. issued by mistake or fraud detected).
     * @dev Only callable by REVOKER_ROLE. Revoked certs still exist on-chain for audit trail.
     *
     * @param certHash SHA-256 hash of the certificate to revoke.
     * @param reason   Human-readable reason for revocation.
     *
     * Emits {CertificateRevoked}.
     */
    function revokeCertificate(bytes32 certHash, string calldata reason)
        external
        onlyRole(REVOKER_ROLE)
        whenNotPaused
    {
        Certificate storage cert = certificates[certHash];

        if (cert.issuedAt == 0)    revert CertNotFound(certHash);
        if (cert.isRevoked)        revert CertAlreadyRevoked(certHash);

        cert.isRevoked    = true;
        cert.revokedAt    = block.timestamp;
        cert.revokeReason = reason;

        emit CertificateRevoked(certHash, cert.studentId, msg.sender, block.timestamp, reason);
    }

    // ─────────────────────────────────────────────
    //  PUBLIC VERIFICATION FUNCTIONS
    // ─────────────────────────────────────────────

    /**
     * @notice Verify a certificate by its hash.
     * @dev This is the primary function called by the employer-facing verifier portal.
     *      Returns all certificate data so the frontend can display full details.
     *
     * @param certHash SHA-256 hash of the certificate PDF.
     * @return exists     True if the certificate was ever issued.
     * @return isRevoked  True if the certificate has been revoked.
     * @return ipfsCID    IPFS CID to retrieve the PDF.
     * @return studentId  Student ID the certificate belongs to.
     * @return issuer     Address of the issuing wallet.
     * @return issuedAt   Unix timestamp of issuance.
     * @return revokeReason Reason for revocation (empty if not revoked).
     */
    function verifyCertificate(bytes32 certHash)
        external
        view
        returns (
            bool    exists,
            bool    isRevoked,
            string  memory ipfsCID,
            string  memory studentId,
            address issuer,
            uint256 issuedAt,
            string  memory revokeReason
        )
    {
        Certificate storage cert = certificates[certHash];

        if (cert.issuedAt == 0) {
            // Certificate does not exist
            return (false, false, "", "", address(0), 0, "");
        }

        return (
            true,
            cert.isRevoked,
            cert.ipfsCID,
            cert.studentId,
            cert.issuer,
            cert.issuedAt,
            cert.revokeReason
        );
    }

    /**
     * @notice Get all certificate hashes ever issued to a student.
     * @param studentId University student ID.
     * @return Array of certHashes.
     */
    function getCertificatesByStudent(string calldata studentId)
        external
        view
        returns (bytes32[] memory)
    {
        return studentCertificates[studentId];
    }

    /**
     * @notice Check if a certificate hash exists and is NOT revoked.
     * @dev Lightweight check — just returns a bool. Good for QR code quick scan.
     */
    function isValid(bytes32 certHash) external view returns (bool) {
        Certificate storage cert = certificates[certHash];
        return (cert.issuedAt != 0 && !cert.isRevoked);
    }

    // ─────────────────────────────────────────────
    //  ADMIN FUNCTIONS
    // ─────────────────────────────────────────────

    /// @notice Pause all state-changing operations. Emergency use only.
    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
        emit ContractPaused(msg.sender);
    }

    /// @notice Unpause the contract.
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
        emit ContractUnpaused(msg.sender);
    }
}

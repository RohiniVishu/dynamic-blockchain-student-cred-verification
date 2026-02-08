# dynamic-blockchain-student-cred-verification
---

# Dynamic Blockchain-Based Student Credential Verification

This project is a decentralized system for issuing, storing, and verifying academic certificates using Blockchain and IPFS. This project eliminates certificate forgery and removes the need for manual verification. This is done through enabling instant, tamper-proof validation of credentials through cryptographic proof and public verification.

---

## Problem Statement

Fake academic certificates and manual verification processes are common issues faced by universities and employers. Current verification typically requires contacting the issuing institution, which is time-consuming, unreliable, and prone to human error.

This project replaces trust in institutions with trust in cryptography and decentralized systems by creating a permanent, verifiable, and tamper-proof certificate registry.

---

## Solution Overview

The system allows universities to issue digitally signed certificates that are stored on IPFS and referenced on a blockchain via smart contracts. Each certificate is minted as an NFT and linked to metadata stored on IPFS. Students receive a QR-coded certificate that can be verified instantly by employers without contacting the university.

---

## Key Features in it:

* Tamper-proof certificate issuance using blockchain
* IPFS-based decentralized storage for certificates and metadata
* NFT-based unique identity for each certificate
* QR code verification for instant validation
* Version control for certificate updates- if the document is updated or deleted, noted here.
* Revocation capability for invalid certificates
* Role-based access for universities, students, and verifiers. admin perms will be issued to authorized uni staff only.
* Public verification portal (dashboard)

Practical integration of:

* Blockchain development
* Decentralized storage (IPFS)
* Cryptographic verification
* Full-stack web dev
* Real-world problem solving using current tech


---

## System Architecture

The system consists of the following components:

* **University Portal** – Issues and updates certificates
* **Smart Contract (Blockchain)** – Stores certificate references and issuer details
* **IPFS Storage** – Stores certificate PDF and metadata in the form of hash codes, immutable.
* **Student Certificate** – QR-coded certificate linked to blockchain record
* **Public Verifier Portal** – Used by employers or users to verify authenticity and take note of all certificates.

---

## Technical Workflow

### Certificate Issuance Flow

University Portal → Generate Certificate PDF → Upload to IPFS → Create Metadata → Upload Metadata to IPFS → Smart Contract Call → NFT Minted → QR Code Generated → Student Receives Certificate

### Certificate Update Flow

University Portal → Fetch Existing Metadata → Modify Certificate → Upload New Version to IPFS → Update Smart Contract → Blockchain Records Version Change

### Verification Flow

Employer Scans QR Code → Extract Token ID → Query Smart Contract → Fetch Metadata from IPFS → Validate Issuer and Hash → Display Verification Result

---

## Technologies Used (tbd)

* **Frontend:** React / HTML / CSS / JavaScript (?)
* **Backend:** 
* **Blockchain:** 
* **Storage:** IPFS 
* **Wallet Integration:** 
* **QR Generation:**
* **PDF Handling:** 

---

## Smart Contract Responsibilities

* Mint certificate NFTs
* Store metadata URI (IPFS CID)
* Whitelist authorized universities
* Update certificate metadata (versioning)
* Revoke certificates when necessary

---
## Repository Structure (tbd)

```
/smart-contract      Solidity contracts
/backend             Node.js server and IPFS integration
/frontend            University portal and verifier UI
/docs                Project documentation
```

---

## Security Considerations

* Only whitelisted university wallet addresses can issue certificates
* Certificate integrity verified through IPFS content hash
* No sensitive data stored directly on blockchain, only metadata
* Immutable audit trail of all certificate updates

---

## Advantages Over Traditional Systems

Traditional Verification  

Manual email verification 
Easy to forge PDFs        
Centralized records      
Time-consuming            
No history of changes     

This project:
* Instant QR-based verification/Cryptographically tamper-proof/Decentralized storage
* Real-time validation/Full version history on blockchain

---

## Future Enhancements (tbd?)

* Bulk certificate minting via CSV upload
* Analytics dashboard for universities
* API integration for HR systems
* DAO-based university approval system
* Offline verification using digital signatures
* Support for non-academic certifications

---

## How to Run the Project

### Prerequisites

### Setup

1. Clone the repository
2. Install dependencies for frontend and backend
3. Configure `.env` with wallet keys and IPFS API keys
4. Deploy smart contract to test network 
5. Start backend server
6. Run frontend

---
## License

This project is licensed under the MIT License.


# CertiSure Verify Frontend

Production-ready frontend for a blockchain-based academic certificate system.

## Stack

- Next.js (App Router, TypeScript)
- Tailwind CSS
- ethers.js (MetaMask + contract interactions)
- Axios (backend communication)

## Features

- Public certificate verification page with no wallet required
- Certificate detail page with status and PDF preview/download
- Admin dashboard for:
	- MetaMask connection
	- Network checks (Polygon)
	- Certificate issuing flow with step-by-step progress states
	- Certificate list with search/filter
	- Revocation with confirmation modal
- User-friendly success/error/loading states and toasts

## Environment Variables

Create a `.env.local` file from `.env.example`:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api
NEXT_PUBLIC_CONTRACT_ADDRESS=0xYourContractAddress
NEXT_PUBLIC_POLYGON_CHAIN_ID=80002
```

`NEXT_PUBLIC_POLYGON_CHAIN_ID` options:
- `80002` for Polygon Amoy testnet
- `137` for Polygon mainnet

## Install & Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build for Production

```bash
npm run build
npm run start
```

## API Endpoints Expected

The frontend expects these backend routes:

- `POST /certificates/issue`
- `GET /certificates`
- `GET /certificates/:id`
- `GET /certificates/verify/:id`
- `POST /certificates/:id/revoke`

## Smart Contract Functions Used

- `issueCertificate(string certificateId, string registrationNumber, string documentReference)`
- `revokeCertificate(string certificateId)`
- `getCertificate(string certificateId)`

## Route Map

- `/` Landing page
- `/verify` Public verifier flow
- `/certificate/[certificateId]` Certificate viewer
- `/admin` University admin dashboard

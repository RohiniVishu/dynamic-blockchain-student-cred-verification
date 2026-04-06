/**
 * Blockchain Service Layer
 *
 * This file handles all interactions with the smart contract.
 *
 * Current state:
 * - Wallet connection is handled via MetaMask
 * - Network is Polygon (Amoy testnet by default)
 * - Contract integration is ready but depends on deployed contract
 *
 * TODO (Blockchain Integration):
 * - Replace mock/placeholder contract address with deployed contract
 * - Ensure ABI matches deployed contract
 *
 * Frontend expectation:
 * - All functions return only AFTER transaction is confirmed
 * - Throw error if transaction fails
 */

import { BrowserProvider, Contract, Eip1193Provider } from "ethers";
import { POLYGON_CHAIN_IDS } from "@/utils/constants";
/**
 * ABI for certificate smart contract
 *
 * NOTE:
 * - This must match the deployed contract exactly
 * - If contract changes, update ABI accordingly
 */
const CONTRACT_ABI = [
  "function issueCertificate(string certificateId, string registrationNumber, string documentReference) external",
  "function revokeCertificate(string certificateId) external",
  "function getCertificate(string certificateId) external view returns (string certificateIdOut, string registrationNumber, string documentReference, bool revoked, uint256 issuedAt)",
];

export function hasMetaMask() {
  return typeof window !== "undefined" && typeof window.ethereum !== "undefined";
}

function toHexChainId(chainId: number) {
  return `0x${chainId.toString(16)}`;
}

export function getTargetPolygonChainId() {
  const envValue = Number(process.env.NEXT_PUBLIC_POLYGON_CHAIN_ID ?? 80002);
  if (POLYGON_CHAIN_IDS.includes(envValue)) {
    return envValue;
  }
  return 80002;
}

function getPolygonNetworkParams(chainId: number) {
  if (chainId === 137) {
    return {
      chainId: toHexChainId(137),
      chainName: "Polygon Mainnet",
      nativeCurrency: { name: "POL", symbol: "POL", decimals: 18 },
      rpcUrls: ["https://polygon-rpc.com"],
      blockExplorerUrls: ["https://polygonscan.com"],
    };
  }

  return {
    chainId: toHexChainId(80002),
    chainName: "Polygon Amoy Testnet",
    nativeCurrency: { name: "POL", symbol: "POL", decimals: 18 },
    rpcUrls: ["https://rpc-amoy.polygon.technology"],
    blockExplorerUrls: ["https://amoy.polygonscan.com"],
  };
}

function getEthereumProvider() {
  if (!hasMetaMask()) {
    throw new Error("MetaMask is not available in this browser.");
  }

  return window.ethereum as Eip1193Provider;
}

export async function getBrowserProvider() {
  const provider = new BrowserProvider(getEthereumProvider());
  return provider;
}

export async function connectWallet() {
  const provider = await getBrowserProvider();
  const accounts = await provider.send("eth_requestAccounts", []);
  return accounts[0] as string | undefined;
}

export async function getChainId() {
  const provider = await getBrowserProvider();
  const network = await provider.getNetwork();
  return Number(network.chainId);
}

export async function isOnPolygonNetwork() {
  const chainId = await getChainId();
  return POLYGON_CHAIN_IDS.includes(chainId);
}

export async function switchToPolygonNetwork(targetChainId = getTargetPolygonChainId()) {
  const ethereum = getEthereumProvider();

  try {
    await ethereum.request?.({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: toHexChainId(targetChainId) }],
    });
  } catch (error) {
    const code = (error as { code?: number })?.code;
    if (code === 4902) {
      await ethereum.request?.({
        method: "wallet_addEthereumChain",
        params: [getPolygonNetworkParams(targetChainId)],
      });
      return;
    }
    throw error;
  }
}
/**
 * Returns deployed contract address
 *
 * IMPORTANT:
 * - Must be provided via .env:
 *   NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
 *
 * If missing:
 * - Blockchain calls will fail
 * - Frontend will not trigger valid transactions
 */
function getContractAddress() {
  const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
  if (!contractAddress) {
    throw new Error("Contract address is missing. Please set NEXT_PUBLIC_CONTRACT_ADDRESS.");
  }
  return contractAddress;
}
/**
 * Returns deployed contract address
 *
 * IMPORTANT:
 * - Must be provided via .env:
 *   NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
 *
 * If missing:
 * - Blockchain calls will fail
 * - Frontend will not trigger valid transactions
 */
export async function getCertificateContract() {
  const provider = await getBrowserProvider();
  const signer = await provider.getSigner();
  return new Contract(getContractAddress(), CONTRACT_ABI, signer);
}

/**
 * Issues a certificate on blockchain
 *
 * Called when user clicks "Issue Certificate" in UI
 *
 * Inputs:
 * - certificateId: unique certificate identifier
 * - registrationNumber: student registration number
 * - documentReference: IPFS hash or placeholder reference
 *
 * EXPECTATION FOR BLOCKCHAIN DEV:
 * - This should call smart contract function
 * - Transaction must be signed via MetaMask
 * - Return only after transaction is confirmed (tx.wait())
 *
 * FRONTEND DEPENDENCY:
 * - Certificate will be saved ONLY after this succeeds
 * - If this fails → certificate is NOT stored
 */
// TODO: Replace with actual deployed contract once available
export async function issueCertificateOnChain(
  certificateId: string,
  registrationNumber: string,
  documentReference: string,
) {
  const contract = await getCertificateContract();
  const tx = await contract.issueCertificate(certificateId, registrationNumber, documentReference);
  return tx.wait();
}

/**
 * Revokes a certificate on blockchain
 *
 * Called when admin clicks "Revoke"
 *
 * Must:
 * - Mark certificate as revoked in contract
 * - Return after confirmation
 */
export async function revokeCertificateOnChain(certificateId: string) {
  const contract = await getCertificateContract();
  const tx = await contract.revokeCertificate(certificateId);
  return tx.wait();
}

/**
 * Fetch certificate data from blockchain
 *
 * Used for verification flow
 *
 * Should return:
 * - certificateId
 * - registrationNumber
 * - documentReference
 * - revoked status
 * - timestamp
 */
export async function getCertificateOnChain(certificateId: string) {
  const contract = await getCertificateContract();
  return contract.getCertificate(certificateId);
}

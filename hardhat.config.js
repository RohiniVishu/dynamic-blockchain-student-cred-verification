require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

/**
 * hardhat.config.js
 *
 * Networks configured:
 *   - localhost        → for local testing (npx hardhat node)
 *   - polygonAmoy      → Polygon testnet (free test MATIC from faucet)
 *   - polygon          → Polygon PoS mainnet (real MATIC needed)
 *
 * Environment variables needed in .env:
 *   PRIVATE_KEY         → Your deployer wallet private key (no 0x prefix)
 *   POLYGONSCAN_API_KEY → For contract verification on Polygonscan
 *   POLYGON_RPC_URL     → Alchemy/Infura RPC URL for mainnet
 *   AMOY_RPC_URL        → Alchemy/Infura RPC URL for Amoy testnet
 */

const PRIVATE_KEY        = process.env.PRIVATE_KEY        || "0x" + "0".repeat(64);
const POLYGONSCAN_API    = process.env.POLYGONSCAN_API_KEY || "";
const POLYGON_RPC_URL    = process.env.POLYGON_RPC_URL    || "https://polygon-rpc.com";
const AMOY_RPC_URL       = process.env.AMOY_RPC_URL       || "https://rpc-amoy.polygon.technology";

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  // ── Solidity compiler ──────────────────────────────────────────────────
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,     // 200 is a good balance between deploy cost and call cost
      },
    },
  },

  // ── Networks ───────────────────────────────────────────────────────────
  networks: {
    // Local Hardhat node — use for development and unit tests
    localhost: {
      url: "http://127.0.0.1:8545",
    },

    // Polygon Amoy Testnet — deploy here first to test with free MATIC
    // Get free MATIC: https://faucet.polygon.technology/
    polygonAmoy: {
      url: AMOY_RPC_URL,
      accounts: [PRIVATE_KEY],
      chainId: 80002,
      gasPrice: 35000000000, // 35 gwei — adjust if txns get stuck
    },

    // Polygon PoS Mainnet — production deployment
    polygon: {
      url: POLYGON_RPC_URL,
      accounts: [PRIVATE_KEY],
      chainId: 137,
      gasPrice: 50000000000, // 50 gwei — check https://polygonscan.com/gastracker
    },
  },

  // ── Etherscan / Polygonscan verification ──────────────────────────────
  // After deploying, run: npx hardhat verify --network polygonAmoy <CONTRACT_ADDRESS> <ADMIN_ADDRESS>
  etherscan: {
    apiKey: {
      polygon:     POLYGONSCAN_API,
      polygonAmoy: POLYGONSCAN_API,
    },
    customChains: [
      {
        network: "polygonAmoy",
        chainId: 80002,
        urls: {
          apiURL:     "https://api-amoy.polygonscan.com/api",
          browserURL: "https://amoy.polygonscan.com",
        },
      },
    ],
  },

  // ── Gas reporter (optional — shows gas cost per function after tests) ──
  gasReporter: {
    enabled: process.env.REPORT_GAS === "true",
    currency: "USD",
    token: "MATIC",
  },

  // ── Test coverage ──────────────────────────────────────────────────────
  // Run: npx hardhat coverage
  paths: {
    sources:   "./contracts",
    tests:     "./test",
    cache:     "./cache",
    artifacts: "./artifacts",
  },
};
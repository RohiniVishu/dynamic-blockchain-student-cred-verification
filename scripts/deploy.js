/**
 * scripts/deploy.js
 */

const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("─".repeat(60));
  console.log("  CertificateRegistry Deployment");
  console.log("─".repeat(60));

  // ── Get deployer account ──────────────────────────────────────────────
  const [deployer] = await ethers.getSigners();
  console.log(`\n Deployer address : ${deployer.address}`);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(` Deployer balance : ${ethers.formatEther(balance)} ETH/MATIC`);

  if (balance <= 0n) {
    throw new Error(" Deployer has 0 balance. Fund your wallet.");
  }

  // ── Admin setup ───────────────────────────────────────────────────────
  const adminAddress = deployer.address;
  console.log(` Admin address    : ${adminAddress}`);

  // ── Deploy contract ───────────────────────────────────────────────────
  console.log("\n Deploying contract...");

  const CertificateRegistry = await ethers.getContractFactory("CertificateRegistry");

  // 🔥 IMPORTANT: pass admin address
  const contract = await CertificateRegistry.deploy(adminAddress);

  await contract.waitForDeployment();
  const contractAddress = await contract.getAddress();

  console.log(`\n Contract deployed at : ${contractAddress}`);

  const deployTx = contract.deploymentTransaction();
  if (deployTx) {
    console.log(` Transaction hash     : ${deployTx.hash}`);
  }

  // ── Verify roles ──────────────────────────────────────────────────────
  console.log("\n Verifying roles...");

  const ISSUER_ROLE = await contract.ISSUER_ROLE();
  const REVOKER_ROLE = await contract.REVOKER_ROLE();
  const DEFAULT_ADMIN_ROLE = await contract.DEFAULT_ADMIN_ROLE();

  console.log(` Admin has DEFAULT_ADMIN_ROLE : ${await contract.hasRole(DEFAULT_ADMIN_ROLE, adminAddress)}`);
  console.log(` Admin has ISSUER_ROLE        : ${await contract.hasRole(ISSUER_ROLE, adminAddress)}`);
  console.log(` Admin has REVOKER_ROLE       : ${await contract.hasRole(REVOKER_ROLE, adminAddress)}`);

  // ── Network info ──────────────────────────────────────────────────────
  const network = await ethers.provider.getNetwork();

  const deploymentInfo = {
    network: network.name,
    chainId: network.chainId.toString(),
    contractAddress: contractAddress,
    adminAddress: adminAddress,
    deployedAt: new Date().toISOString(),
    deployerAddress: deployer.address,
    txHash: deployTx ? deployTx.hash : "N/A",
  };

  // ── Save deployment info ──────────────────────────────────────────────
  const outputDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir);

  const outputPath = path.join(outputDir, `${network.name}.json`);
  fs.writeFileSync(outputPath, JSON.stringify(deploymentInfo, null, 2));

  console.log(`\n Deployment info saved → ${outputPath}`);

  // ── Save ABI ──────────────────────────────────────────────────────────
  const artifactPath = path.join(
    __dirname,
    "../artifacts/contracts/CertificateRegistry.sol/CertificateRegistry.json"
  );

  const abiOutputPath = path.join(outputDir, "CertificateRegistry.abi.json");

  if (fs.existsSync(artifactPath)) {
    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
    fs.writeFileSync(abiOutputPath, JSON.stringify(artifact.abi, null, 2));
    console.log(` ABI saved → ${abiOutputPath}`);
  } else {
    console.log("⚠️ ABI file not found. Compile first using: npx hardhat compile");
  }

  console.log("\n" + "─".repeat(60));
  console.log(" Deployment complete!");
  console.log("─".repeat(60));

  console.log(`\n Add this to your .env file:`);
  console.log(` CONTRACT_ADDRESS=${contractAddress}`);

  // ── Polygonscan verification hint ─────────────────────────────────────
  if (network.name !== "hardhat" && network.name !== "localhost") {
    console.log(`\n To verify on Polygonscan:`);
    console.log(` npx hardhat verify --network ${network.name} ${contractAddress} "${adminAddress}"`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("\n Deployment failed:");
    console.error(err);
    process.exit(1);
  });
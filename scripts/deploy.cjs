const hre = require("hardhat");

async function main() {
  console.log("Deploying QueryMintNFT to Avalanche Fuji...");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "AVAX");

  const QueryMintNFT = await hre.ethers.getContractFactory("QueryMintNFT");
  const queryMintNFT = await QueryMintNFT.deploy();

  await queryMintNFT.waitForDeployment();

  const contractAddress = await queryMintNFT.getAddress();
  console.log("QueryMintNFT deployed to:", contractAddress);
  console.log("");
  console.log("Update your .env.local with:");
  console.log(`NEXT_PUBLIC_CONTRACT_ADDRESS=${contractAddress}`);
  console.log("");
  console.log("View on explorer:");
  console.log(`https://subnets-test.avax.network/c-chain/address/${contractAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

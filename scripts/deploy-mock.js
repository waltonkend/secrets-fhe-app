import pkg from 'hardhat';
const { ethers } = pkg;

async function main() {
  console.log("Deploying SecretsMock contract to Sepolia...");

  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "ETH");

  const SecretsMock = await ethers.getContractFactory("SecretsMock");
  const secrets = await SecretsMock.deploy();

  await secrets.waitForDeployment();

  const address = await secrets.getAddress();
  console.log("SecretsMock deployed to:", address);

  // Wait for a few block confirmations
  console.log("Waiting for block confirmations...");
  await secrets.deploymentTransaction().wait(5);

  console.log("Deployment complete!");
  console.log("\nContract details:");
  console.log("- Address:", address);
  console.log("- MIN_AGE:", await secrets.MIN_AGE());
  console.log("- MIN_LOYALTY_SCORE:", await secrets.MIN_LOYALTY_SCORE());
  
  console.log("\n⚠️  Save this address for frontend integration!");
  console.log("\nAdd to .env file:");
  console.log(`NEXT_PUBLIC_CONTRACT_ADDRESS=${address}`);
  console.log("\nVerify contract with:");
  console.log(`bunx hardhat verify --network sepolia ${address}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });


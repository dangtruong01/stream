const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());

  // Get admin signer address (for signature verification)
  const adminSigner = deployer.address; // In production, use a different admin address

  // Configuration for UMA Oracle
  const optimisticOracleAddress = "0x880d041D67aaB3B062995d11d4aD9c1018A3b02f"; // Update for target network
  const bondCurrencyAddress = "0x9b4A302A548c7e313c2b74C461db7b84d3074A84"; // Update for target network
  const liveness = 1800; // 30 minutes
  const reward = ethers.parseEther("0");
  const bond = ethers.parseEther("0");
  const marketCreationFee = ethers.parseEther("0.01"); // 0.01 ETH

  // Deploy MockERC20 for testing (remove in production)
  console.log("\nDeploying MockERC20 for testing...");
  const MockERC20 = await ethers.getContractFactory("MockERC20");
  const mockToken = await MockERC20.deploy("Mock USDC", "mUSDC", ethers.parseEther("1000000"));
  await mockToken.waitForDeployment();
  const mockTokenAddress = await mockToken.getAddress();
  console.log("MockERC20 deployed to:", mockTokenAddress);

  // Deploy StreamTreasury
  console.log("\nDeploying StreamTreasury...");
  const StreamTreasury = await ethers.getContractFactory("StreamTreasury");
  const treasury = await StreamTreasury.deploy(adminSigner);
  await treasury.waitForDeployment();
  const treasuryAddress = await treasury.getAddress();
  console.log("StreamTreasury deployed to:", treasuryAddress);

  // Deploy StreamConditionalMarket
  console.log("\nDeploying StreamConditionalMarket...");
  const StreamConditionalMarket = await ethers.getContractFactory("StreamConditionalMarket");
  const market = await StreamConditionalMarket.deploy(adminSigner);
  await market.waitForDeployment();
  const marketAddress = await market.getAddress();
  console.log("StreamConditionalMarket deployed to:", marketAddress);

  // Deploy StreamUma
  console.log("\nDeploying StreamUma...");
  const StreamUma = await ethers.getContractFactory("StreamUma");
  const oracle = await StreamUma.deploy(
    optimisticOracleAddress,
    marketAddress,
    bondCurrencyAddress,
    liveness,
    reward,
    bond
  );
  await oracle.waitForDeployment();
  const oracleAddress = await oracle.getAddress();
  console.log("StreamUma deployed to:", oracleAddress);

  // Deploy StreamFactory
  console.log("\nDeploying StreamFactory...");
  const StreamFactory = await ethers.getContractFactory("StreamFactory");
  const factory = await StreamFactory.deploy(
    treasuryAddress,
    marketAddress,
    oracleAddress,
    marketCreationFee,
    deployer.address // Fee recipient
  );
  await factory.waitForDeployment();
  const factoryAddress = await factory.getAddress();
  console.log("StreamFactory deployed to:", factoryAddress);

  // Setup initial treasury tokens
  console.log("\nSetting up initial treasury tokens...");
  await treasury.newTreasury(mockTokenAddress, "mUSDC");
  console.log("Added mUSDC to treasury");

  // Save deployment addresses
  const deploymentInfo = {
    network: hre.network.name,
    deployer: deployer.address,
    contracts: {
      MockERC20: mockTokenAddress,
      StreamTreasury: treasuryAddress,
      StreamConditionalMarket: marketAddress,
      StreamUma: oracleAddress,
      StreamFactory: factoryAddress
    },
    configuration: {
      adminSigner: adminSigner,
      optimisticOracle: optimisticOracleAddress,
      bondCurrency: bondCurrencyAddress,
      liveness: liveness,
      reward: reward.toString(),
      bond: bond.toString(),
      marketCreationFee: marketCreationFee.toString()
    },
    deployedAt: new Date().toISOString()
  };

  const fs = require("fs");
  const path = require("path");

  const deploymentsDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }

  fs.writeFileSync(
    path.join(deploymentsDir, `${hre.network.name}.json`),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("\n=== Deployment Summary ===");
  console.log("Network:", hre.network.name);
  console.log("MockERC20:", mockTokenAddress);
  console.log("StreamTreasury:", treasuryAddress);
  console.log("StreamConditionalMarket:", marketAddress);
  console.log("StreamUma:", oracleAddress);
  console.log("StreamFactory:", factoryAddress);
  console.log("Admin Signer:", adminSigner);
  console.log("Market Creation Fee:", ethers.formatEther(marketCreationFee), "ETH");
  console.log("Deployment info saved to:", `deployments/${hre.network.name}.json`);

  // Verify contracts on block explorer (if not local network)
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("\n=== Contract Verification ===");
    console.log("Waiting for blocks confirmations...");
    await treasury.deploymentTransaction().wait(6);
    await market.deploymentTransaction().wait(6);

    try {
      console.log("Verifying StreamTreasury...");
      await hre.run("verify:verify", {
        address: treasuryAddress,
        constructorArguments: [adminSigner],
      });
    } catch (error) {
      console.log("StreamTreasury verification error:", error.message);
    }

    try {
      console.log("Verifying StreamConditionalMarket...");
      await hre.run("verify:verify", {
        address: marketAddress,
        constructorArguments: [adminSigner],
      });
    } catch (error) {
      console.log("StreamConditionalMarket verification error:", error.message);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("StreamTreasury", function () {
  let streamTreasury;
  let mockToken;
  let owner;
  let adminSigner;
  let user1;
  let user2;
  let addrs;

  beforeEach(async function () {
    [owner, adminSigner, user1, user2, ...addrs] = await ethers.getSigners();

    // Deploy mock ERC20 token
    const MockToken = await ethers.getContractFactory("MockERC20");
    mockToken = await MockToken.deploy("Mock Token", "MOCK", ethers.parseEther("1000000"));
    await mockToken.waitForDeployment();

    // Deploy StreamTreasury
    const StreamTreasury = await ethers.getContractFactory("StreamTreasury");
    streamTreasury = await StreamTreasury.deploy(adminSigner.address);
    await streamTreasury.waitForDeployment();

    // Setup treasury for mock token
    await streamTreasury.newTreasury(await mockToken.getAddress(), "MOCK");

    // Transfer tokens to users for testing
    await mockToken.transfer(user1.address, ethers.parseEther("1000"));
    await mockToken.transfer(user2.address, ethers.parseEther("1000"));
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await streamTreasury.owner()).to.equal(owner.address);
    });

    it("Should set the right admin signer", async function () {
      expect(await streamTreasury.adminSigner()).to.equal(adminSigner.address);
    });
  });

  describe("Treasury Management", function () {
    it("Should create new treasury", async function () {
      const tokenAddress = await mockToken.getAddress();
      const treasuryInfo = await streamTreasury.getTreasuryInfo(tokenAddress);

      expect(treasuryInfo.coinName).to.equal("MOCK");
      expect(treasuryInfo.isSupported).to.be.true;
      expect(treasuryInfo.totalBalance).to.equal(0);
    });

    it("Should not allow non-owner to create treasury", async function () {
      await expect(
        streamTreasury.connect(user1).newTreasury(await mockToken.getAddress(), "MOCK2")
      ).to.be.revertedWithCustomError(streamTreasury, "OwnableUnauthorizedAccount");
    });
  });

  describe("Deposits", function () {
    it("Should allow users to deposit tokens", async function () {
      const tokenAddress = await mockToken.getAddress();
      const depositAmount = ethers.parseEther("100");

      // Approve and deposit
      await mockToken.connect(user1).approve(await streamTreasury.getAddress(), depositAmount);
      await streamTreasury.connect(user1).deposit(tokenAddress, depositAmount);

      // Check balances
      const userBalance = await streamTreasury.getBalance(tokenAddress, user1.address);
      const treasuryInfo = await streamTreasury.getTreasuryInfo(tokenAddress);

      expect(userBalance).to.equal(depositAmount);
      expect(treasuryInfo.totalBalance).to.equal(depositAmount);
    });

    it("Should emit DepositEvent", async function () {
      const tokenAddress = await mockToken.getAddress();
      const depositAmount = ethers.parseEther("100");

      await mockToken.connect(user1).approve(await streamTreasury.getAddress(), depositAmount);

      await expect(streamTreasury.connect(user1).deposit(tokenAddress, depositAmount))
        .to.emit(streamTreasury, "DepositEvent")
        .withArgs(user1.address, tokenAddress, "MOCK", depositAmount);
    });

    it("Should not allow deposit of unsupported token", async function () {
      const MockToken2 = await ethers.getContractFactory("MockERC20");
      const mockToken2 = await MockToken2.deploy("Mock Token 2", "MOCK2", ethers.parseEther("1000"));
      await mockToken2.waitForDeployment();

      const depositAmount = ethers.parseEther("100");
      await expect(
        streamTreasury.connect(user1).deposit(await mockToken2.getAddress(), depositAmount)
      ).to.be.revertedWithCustomError(streamTreasury, "TokenNotSupported");
    });
  });

  describe("Withdrawals", function () {
    beforeEach(async function () {
      // Setup: User1 deposits 100 tokens
      const tokenAddress = await mockToken.getAddress();
      const depositAmount = ethers.parseEther("100");

      await mockToken.connect(user1).approve(await streamTreasury.getAddress(), depositAmount);
      await streamTreasury.connect(user1).deposit(tokenAddress, depositAmount);
    });

    it("Should allow withdrawal with valid admin signature", async function () {
      const tokenAddress = await mockToken.getAddress();
      const withdrawAmount = ethers.parseEther("50");
      const withdrawId = "withdraw_123";
      const deadline = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now

      // Create signature
      const domain = {
        name: "StreamTreasury",
        version: "1",
        chainId: 31337, // Hardhat default chain ID
        verifyingContract: await streamTreasury.getAddress()
      };

      const types = {
        WithdrawData: [
          { name: "withdrawId", type: "string" },
          { name: "from", type: "address" },
          { name: "amount", type: "uint256" },
          { name: "to", type: "address" },
          { name: "deadline", type: "uint256" },
          { name: "tokenAddress", type: "address" }
        ]
      };

      const value = {
        withdrawId: withdrawId,
        from: user1.address,
        amount: withdrawAmount,
        to: user2.address,
        deadline: deadline,
        tokenAddress: tokenAddress
      };

      const signature = await adminSigner.signTypedData(domain, types, value);

      // Perform withdrawal
      await streamTreasury.connect(user1).withdraw(
        withdrawId,
        withdrawAmount,
        user2.address,
        deadline,
        tokenAddress,
        signature
      );

      // Check balances
      const userBalance = await streamTreasury.getBalance(tokenAddress, user1.address);
      const user2TokenBalance = await mockToken.balanceOf(user2.address);

      expect(userBalance).to.equal(ethers.parseEther("50"));
      expect(user2TokenBalance).to.equal(ethers.parseEther("1050")); // 1000 initial + 50 withdrawn
    });

    it("Should not allow withdrawal with invalid signature", async function () {
      const tokenAddress = await mockToken.getAddress();
      const withdrawAmount = ethers.parseEther("50");
      const withdrawId = "withdraw_123";
      const deadline = Math.floor(Date.now() / 1000) + 3600;

      // Use wrong signer (user1 instead of adminSigner)
      const domain = {
        name: "StreamTreasury",
        version: "1",
        chainId: 31337,
        verifyingContract: await streamTreasury.getAddress()
      };

      const types = {
        WithdrawData: [
          { name: "withdrawId", type: "string" },
          { name: "from", type: "address" },
          { name: "amount", type: "uint256" },
          { name: "to", type: "address" },
          { name: "deadline", type: "uint256" },
          { name: "tokenAddress", type: "address" }
        ]
      };

      const value = {
        withdrawId: withdrawId,
        from: user1.address,
        amount: withdrawAmount,
        to: user2.address,
        deadline: deadline,
        tokenAddress: tokenAddress
      };

      const invalidSignature = await user1.signTypedData(domain, types, value);

      await expect(
        streamTreasury.connect(user1).withdraw(
          withdrawId,
          withdrawAmount,
          user2.address,
          deadline,
          tokenAddress,
          invalidSignature
        )
      ).to.be.revertedWithCustomError(streamTreasury, "InvalidAdminSignature");
    });

    it("Should not allow withdrawal with expired deadline", async function () {
      const tokenAddress = await mockToken.getAddress();
      const withdrawAmount = ethers.parseEther("50");
      const withdrawId = "withdraw_123";
      const deadline = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago (expired)

      const domain = {
        name: "StreamTreasury",
        version: "1",
        chainId: 31337,
        verifyingContract: await streamTreasury.getAddress()
      };

      const types = {
        WithdrawData: [
          { name: "withdrawId", type: "string" },
          { name: "from", type: "address" },
          { name: "amount", type: "uint256" },
          { name: "to", type: "address" },
          { name: "deadline", type: "uint256" },
          { name: "tokenAddress", type: "address" }
        ]
      };

      const value = {
        withdrawId: withdrawId,
        from: user1.address,
        amount: withdrawAmount,
        to: user2.address,
        deadline: deadline,
        tokenAddress: tokenAddress
      };

      const signature = await adminSigner.signTypedData(domain, types, value);

      await expect(
        streamTreasury.connect(user1).withdraw(
          withdrawId,
          withdrawAmount,
          user2.address,
          deadline,
          tokenAddress,
          signature
        )
      ).to.be.revertedWithCustomError(streamTreasury, "DeadlineExpired");
    });
  });
});

// Mock ERC20 Token Contract for testing
const MockERC20 = {
  contractName: "MockERC20",
  abi: [
    "constructor(string memory name, string memory symbol, uint256 totalSupply)",
    "function name() public view returns (string)",
    "function symbol() public view returns (string)",
    "function decimals() public view returns (uint8)",
    "function totalSupply() public view returns (uint256)",
    "function balanceOf(address owner) public view returns (uint256)",
    "function transfer(address to, uint256 value) public returns (bool)",
    "function approve(address spender, uint256 value) public returns (bool)",
    "function allowance(address owner, address spender) public view returns (uint256)",
    "function transferFrom(address from, address to, uint256 value) public returns (bool)"
  ],
  bytecode: "0x608060405234801561001057600080fd5b50604051610c38380380610c388339818101604052810190610032919061028b565b8260039081610041919061053e565b50816004908161005191906105" // truncated for brevity
};
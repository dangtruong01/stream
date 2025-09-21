const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("StreamConditionalMarket", function () {
  let streamMarket;
  let owner;
  let adminSigner;
  let creator;
  let user1;
  let user2;
  let addrs;

  beforeEach(async function () {
    [owner, adminSigner, creator, user1, user2, ...addrs] = await ethers.getSigners();

    // Deploy StreamConditionalMarket
    const StreamConditionalMarket = await ethers.getContractFactory("StreamConditionalMarket");
    streamMarket = await StreamConditionalMarket.deploy(adminSigner.address);
    await streamMarket.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await streamMarket.owner()).to.equal(owner.address);
    });

    it("Should set the right admin signer", async function () {
      expect(await streamMarket.adminSigner()).to.equal(adminSigner.address);
    });
  });

  describe("Market Creation", function () {
    it("Should create a new market", async function () {
      const marketId = "market_001";
      const name = "Bitcoin Price Prediction";
      const conditions = "Will Bitcoin reach $100,000 by end of 2024?";
      const startTime = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
      const endTime = startTime + 86400; // 24 hours later

      await streamMarket.createMarket(
        marketId,
        creator.address,
        name,
        conditions,
        startTime,
        endTime
      );

      const marketInfo = await streamMarket.getMarketInfo(marketId);
      expect(marketInfo.name).to.equal(name);
      expect(marketInfo.conditions).to.equal(conditions);
      expect(marketInfo.startTime).to.equal(startTime);
      expect(marketInfo.endTime).to.equal(endTime);

      expect(await streamMarket.marketExists(marketId)).to.be.true;
    });

    it("Should emit NewMarketEvent", async function () {
      const marketId = "market_002";
      const name = "Test Market";
      const conditions = "Test conditions";
      const startTime = Math.floor(Date.now() / 1000) + 3600;
      const endTime = startTime + 86400;

      await expect(
        streamMarket.createMarket(
          marketId,
          creator.address,
          name,
          conditions,
          startTime,
          endTime
        )
      ).to.emit(streamMarket, "NewMarketEvent")
        .withArgs(marketId, creator.address);
    });

    it("Should not allow invalid time arguments", async function () {
      const marketId = "market_003";
      const name = "Invalid Market";
      const conditions = "Invalid time range";
      const startTime = Math.floor(Date.now() / 1000) + 3600;
      const endTime = startTime - 1800; // End time before start time

      await expect(
        streamMarket.createMarket(
          marketId,
          creator.address,
          name,
          conditions,
          startTime,
          endTime
        )
      ).to.be.revertedWithCustomError(streamMarket, "InvalidTimeArg");
    });

    it("Should not allow non-owner to create market", async function () {
      const marketId = "market_004";
      const name = "Unauthorized Market";
      const conditions = "Should fail";
      const startTime = Math.floor(Date.now() / 1000) + 3600;
      const endTime = startTime + 86400;

      await expect(
        streamMarket.connect(user1).createMarket(
          marketId,
          creator.address,
          name,
          conditions,
          startTime,
          endTime
        )
      ).to.be.revertedWithCustomError(streamMarket, "OwnableUnauthorizedAccount");
    });
  });

  describe("Order Execution", function () {
    let marketId;

    beforeEach(async function () {
      // Create a test market
      marketId = "test_market";
      const name = "Test Market";
      const conditions = "Test conditions";
      const startTime = Math.floor(Date.now() / 1000) + 3600;
      const endTime = startTime + 86400;

      await streamMarket.createMarket(
        marketId,
        creator.address,
        name,
        conditions,
        startTime,
        endTime
      );
    });

    it("Should execute mint order", async function () {
      const orderIdYes = "order_yes_001";
      const orderIdNo = "order_no_001";
      const amountYes = ethers.parseEther("100");
      const amountNo = ethers.parseEther("100");

      await streamMarket.executeOrder(
        marketId,
        orderIdYes,
        user1.address,
        amountYes,
        orderIdNo,
        user2.address,
        amountNo,
        true, // typeCoin (not used in mint)
        0 // OrderType.Mint
      );

      // Check balances
      const yesBalance = await streamMarket.checkYesBalance(marketId, user1.address);
      const noBalance = await streamMarket.checkNoBalance(marketId, user2.address);

      expect(yesBalance).to.equal(amountYes);
      expect(noBalance).to.equal(amountNo);
    });

    it("Should emit MintEvent on mint order", async function () {
      const orderIdYes = "order_yes_002";
      const orderIdNo = "order_no_002";
      const amountYes = ethers.parseEther("50");
      const amountNo = ethers.parseEther("50");

      await expect(
        streamMarket.executeOrder(
          marketId,
          orderIdYes,
          user1.address,
          amountYes,
          orderIdNo,
          user2.address,
          amountNo,
          true,
          0
        )
      ).to.emit(streamMarket, "MintEvent")
        .withArgs(orderIdYes, user1.address, amountYes, orderIdNo, user2.address, amountNo);
    });

    it("Should execute transfer order", async function () {
      // First mint some tokens
      await streamMarket.executeOrder(
        marketId,
        "mint_yes",
        user1.address,
        ethers.parseEther("100"),
        "mint_no",
        user2.address,
        ethers.parseEther("100"),
        true,
        0 // Mint
      );

      // Then transfer
      const transferAmount = ethers.parseEther("30");
      await streamMarket.executeOrder(
        marketId,
        "transfer_yes",
        user1.address,
        0, // amountMaker not used in transfer
        "transfer_to_user2",
        user2.address,
        transferAmount,
        true, // transferring YES tokens
        1 // OrderType.Transfer
      );

      // Check balances after transfer
      const user1YesBalance = await streamMarket.checkYesBalance(marketId, user1.address);
      const user2YesBalance = await streamMarket.checkYesBalance(marketId, user2.address);

      expect(user1YesBalance).to.equal(ethers.parseEther("70")); // 100 - 30
      expect(user2YesBalance).to.equal(transferAmount); // 0 + 30
    });

    it("Should execute merge/burn order", async function () {
      // First mint some tokens
      await streamMarket.executeOrder(
        marketId,
        "mint_yes",
        user1.address,
        ethers.parseEther("100"),
        "mint_no",
        user2.address,
        ethers.parseEther("100"),
        true,
        0 // Mint
      );

      // Then burn/merge
      const burnYesAmount = ethers.parseEther("40");
      const burnNoAmount = ethers.parseEther("40");

      await streamMarket.executeOrder(
        marketId,
        "burn_yes",
        user1.address,
        burnYesAmount,
        "burn_no",
        user2.address,
        burnNoAmount,
        true,
        2 // OrderType.Merge
      );

      // Check balances after merge
      const user1YesBalance = await streamMarket.checkYesBalance(marketId, user1.address);
      const user2NoBalance = await streamMarket.checkNoBalance(marketId, user2.address);

      expect(user1YesBalance).to.equal(ethers.parseEther("60")); // 100 - 40
      expect(user2NoBalance).to.equal(ethers.parseEther("60")); // 100 - 40
    });

    it("Should not allow transfer with insufficient balance", async function () {
      // Try to transfer without having tokens
      await expect(
        streamMarket.executeOrder(
          marketId,
          "transfer_fail",
          user1.address,
          0,
          "transfer_to_user2",
          user2.address,
          ethers.parseEther("50"),
          true,
          1 // Transfer
        )
      ).to.be.revertedWithCustomError(streamMarket, "NotEnoughBalance");
    });
  });

  describe("Market Resolution", function () {
    let marketId;

    beforeEach(async function () {
      // Create market and add some positions
      marketId = "resolve_market";
      const name = "Resolve Test Market";
      const conditions = "Test resolution";
      const startTime = Math.floor(Date.now() / 1000) + 3600;
      const endTime = startTime + 86400;

      await streamMarket.createMarket(
        marketId,
        creator.address,
        name,
        conditions,
        startTime,
        endTime
      );

      // Add some positions
      await streamMarket.executeOrder(
        marketId,
        "yes_1",
        user1.address,
        ethers.parseEther("100"),
        "no_1",
        user2.address,
        ethers.parseEther("100"),
        true,
        0 // Mint
      );
    });

    it("Should resolve market with YES winner", async function () {
      await streamMarket.claimReward(marketId, true); // YES wins

      const [isClaimed, winner] = await streamMarket.getMarketStatus(marketId);
      expect(isClaimed).to.be.true;
      expect(winner).to.be.true;
    });

    it("Should resolve market with NO winner", async function () {
      await streamMarket.claimReward(marketId, false); // NO wins

      const [isClaimed, winner] = await streamMarket.getMarketStatus(marketId);
      expect(isClaimed).to.be.true;
      expect(winner).to.be.false;
    });

    it("Should emit ClaimEvent on resolution", async function () {
      await expect(streamMarket.claimReward(marketId, true))
        .to.emit(streamMarket, "ClaimEvent");
    });

    it("Should not allow double resolution", async function () {
      await streamMarket.claimReward(marketId, true);

      await expect(
        streamMarket.claimReward(marketId, false)
      ).to.be.revertedWithCustomError(streamMarket, "AlreadyClaimed");
    });

    it("Should not allow non-owner to resolve market", async function () {
      await expect(
        streamMarket.connect(user1).claimReward(marketId, true)
      ).to.be.revertedWithCustomError(streamMarket, "OwnableUnauthorizedAccount");
    });
  });

  describe("View Functions", function () {
    let marketId;

    beforeEach(async function () {
      marketId = "view_market";
      const name = "View Test Market";
      const conditions = "Test view functions";
      const startTime = Math.floor(Date.now() / 1000) + 3600;
      const endTime = startTime + 86400;

      await streamMarket.createMarket(
        marketId,
        creator.address,
        name,
        conditions,
        startTime,
        endTime
      );

      // Add some positions
      await streamMarket.executeOrder(
        marketId,
        "yes_1",
        user1.address,
        ethers.parseEther("100"),
        "no_1",
        user2.address,
        ethers.parseEther("100"),
        true,
        0
      );
    });

    it("Should return correct user balances", async function () {
      const yesBalance = await streamMarket.checkYesBalance(marketId, user1.address);
      const noBalance = await streamMarket.checkNoBalance(marketId, user2.address);

      expect(yesBalance).to.equal(ethers.parseEther("100"));
      expect(noBalance).to.equal(ethers.parseEther("100"));
    });

    it("Should return YES users list", async function () {
      const [users, balances] = await streamMarket.getYesUsers(marketId);

      expect(users.length).to.equal(1);
      expect(users[0]).to.equal(user1.address);
      expect(balances[0]).to.equal(ethers.parseEther("100"));
    });

    it("Should return NO users list", async function () {
      const [users, balances] = await streamMarket.getNoUsers(marketId);

      expect(users.length).to.equal(1);
      expect(users[0]).to.equal(user2.address);
      expect(balances[0]).to.equal(ethers.parseEther("100"));
    });

    it("Should return all markets", async function () {
      const markets = await streamMarket.getAllMarkets();
      expect(markets.length).to.be.greaterThan(0);
      expect(markets).to.include(marketId);
    });
  });
});
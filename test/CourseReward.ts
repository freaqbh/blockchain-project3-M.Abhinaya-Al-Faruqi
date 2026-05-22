import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("CourseReward", function () {
  const INITIAL_REWARD = 100n;

  async function deployFixture() {
    const [owner, student1, student2, other] = await ethers.getSigners();
    const contract = await ethers.deployContract("CourseReward", [INITIAL_REWARD]);
    return { contract, owner, student1, student2, other };
  }

  // ─────────────────────────────────────────────
  // Deployment
  // ─────────────────────────────────────────────

  describe("Deployment", function () {
    it("Should set the correct owner", async function () {
      const { contract, owner } = await deployFixture();
      expect(await contract.owner()).to.equal(owner.address);
    });

    it("Should set the correct initial reward amount", async function () {
      const { contract } = await deployFixture();
      expect(await contract.rewardAmount()).to.equal(INITIAL_REWARD);
    });

    it("Should initialize totalClaimed to 0", async function () {
      const { contract } = await deployFixture();
      expect(await contract.totalClaimed()).to.equal(0n);
    });

    it("Should initialize whitelist as disabled", async function () {
      const { contract } = await deployFixture();
      expect(await contract.whitelistEnabled()).to.equal(false);
    });

    it("Should initialize claimDeadline to 0 (no deadline)", async function () {
      const { contract } = await deployFixture();
      expect(await contract.claimDeadline()).to.equal(0n);
    });
  });

  // ─────────────────────────────────────────────
  // Claim Reward — Positive
  // ─────────────────────────────────────────────

  describe("Claim Reward", function () {
    it("Should allow a student to claim reward", async function () {
      const { contract, student1 } = await deployFixture();

      await contract.connect(student1).claimReward();

      expect(await contract.rewards(student1.address)).to.equal(INITIAL_REWARD);
      expect(await contract.hasClaimed(student1.address)).to.equal(true);
    });

    it("Should increment totalClaimed after each claim", async function () {
      const { contract, student1, student2 } = await deployFixture();

      await contract.connect(student1).claimReward();
      expect(await contract.totalClaimed()).to.equal(1n);

      await contract.connect(student2).claimReward();
      expect(await contract.totalClaimed()).to.equal(2n);
    });

    it("Should allow different students to claim", async function () {
      const { contract, student1, student2 } = await deployFixture();

      await contract.connect(student1).claimReward();
      await contract.connect(student2).claimReward();

      expect(await contract.rewards(student1.address)).to.equal(INITIAL_REWARD);
      expect(await contract.rewards(student2.address)).to.equal(INITIAL_REWARD);
    });

    it("Should use the current reward amount at time of claim", async function () {
      const { contract, owner, student1, student2 } = await deployFixture();

      // Student1 claims at initial amount (100)
      await contract.connect(student1).claimReward();
      expect(await contract.rewards(student1.address)).to.equal(100n);

      // Owner changes reward to 200 (different tier)
      await contract.connect(owner).setRewardAmount(200);

      // Student2 claims at new amount (200)
      await contract.connect(student2).claimReward();
      expect(await contract.rewards(student2.address)).to.equal(200n);
    });
  });

  // ─────────────────────────────────────────────
  // Claim Reward — Negative
  // ─────────────────────────────────────────────

  describe("Claim Reward - Negative", function () {
    it("Should not allow student to claim twice", async function () {
      const { contract, student1 } = await deployFixture();

      await contract.connect(student1).claimReward();

      await expect(
        contract.connect(student1).claimReward()
      ).to.be.revertedWith("Reward already claimed");
    });

    it("Should reject claim after deadline has passed", async function () {
      const { contract, student1 } = await deployFixture();

      // Set deadline to 1 (a timestamp in the past)
      await contract.setClaimDeadline(1);

      await expect(
        contract.connect(student1).claimReward()
      ).to.be.revertedWith("Claim deadline has passed");
    });

    it("Should reject non-whitelisted student when whitelist is enabled", async function () {
      const { contract, student1 } = await deployFixture();

      await contract.setWhitelistEnabled(true);

      await expect(
        contract.connect(student1).claimReward()
      ).to.be.revertedWith("Not whitelisted");
    });
  });

  // ─────────────────────────────────────────────
  // Access Control
  // ─────────────────────────────────────────────

  describe("Access Control", function () {
    it("Should allow owner to change reward amount", async function () {
      const { contract } = await deployFixture();

      await contract.setRewardAmount(200);
      expect(await contract.rewardAmount()).to.equal(200n);
    });

    it("Should reject non-owner changing reward amount", async function () {
      const { contract, student1 } = await deployFixture();

      await expect(
        contract.connect(student1).setRewardAmount(200)
      ).to.be.revertedWith("Only owner can call this function");
    });

    it("Should allow owner to set claim deadline", async function () {
      const { contract } = await deployFixture();
      const deadline = BigInt(Math.floor(Date.now() / 1000) + 86400); // 24h from now

      await contract.setClaimDeadline(deadline);
      expect(await contract.claimDeadline()).to.equal(deadline);
    });

    it("Should reject non-owner setting claim deadline", async function () {
      const { contract, student1 } = await deployFixture();

      await expect(
        contract.connect(student1).setClaimDeadline(9999999999)
      ).to.be.revertedWith("Only owner can call this function");
    });

    it("Should reject non-owner toggling whitelist", async function () {
      const { contract, student1 } = await deployFixture();

      await expect(
        contract.connect(student1).setWhitelistEnabled(true)
      ).to.be.revertedWith("Only owner can call this function");
    });

    it("Should reject non-owner adding to whitelist", async function () {
      const { contract, student1, student2 } = await deployFixture();

      await expect(
        contract.connect(student1).addToWhitelist(student2.address)
      ).to.be.revertedWith("Only owner can call this function");
    });
  });

  // ─────────────────────────────────────────────
  // Events
  // ─────────────────────────────────────────────

  describe("Events", function () {
    it("Should emit RewardClaimed event", async function () {
      const { contract, student1 } = await deployFixture();

      await expect(contract.connect(student1).claimReward())
        .to.emit(contract, "RewardClaimed")
        .withArgs(student1.address, INITIAL_REWARD);
    });

    it("Should emit RewardAmountChanged event", async function () {
      const { contract } = await deployFixture();

      await expect(contract.setRewardAmount(200))
        .to.emit(contract, "RewardAmountChanged")
        .withArgs(INITIAL_REWARD, 200n);
    });

    it("Should emit StudentWhitelisted event when adding", async function () {
      const { contract, student1 } = await deployFixture();

      await expect(contract.addToWhitelist(student1.address))
        .to.emit(contract, "StudentWhitelisted")
        .withArgs(student1.address, true);
    });

    it("Should emit StudentWhitelisted event when removing", async function () {
      const { contract, student1 } = await deployFixture();

      await contract.addToWhitelist(student1.address);

      await expect(contract.removeFromWhitelist(student1.address))
        .to.emit(contract, "StudentWhitelisted")
        .withArgs(student1.address, false);
    });

    it("Should emit DeadlineChanged event", async function () {
      const { contract } = await deployFixture();
      const deadline = 9999999999n;

      await expect(contract.setClaimDeadline(deadline))
        .to.emit(contract, "DeadlineChanged")
        .withArgs(deadline);
    });
  });

  // ─────────────────────────────────────────────
  // Whitelist (Bonus Feature)
  // ─────────────────────────────────────────────

  describe("Whitelist", function () {
    it("Should add student to whitelist", async function () {
      const { contract, student1 } = await deployFixture();

      await contract.addToWhitelist(student1.address);
      expect(await contract.whitelist(student1.address)).to.equal(true);
    });

    it("Should remove student from whitelist", async function () {
      const { contract, student1 } = await deployFixture();

      await contract.addToWhitelist(student1.address);
      await contract.removeFromWhitelist(student1.address);
      expect(await contract.whitelist(student1.address)).to.equal(false);
    });

    it("Should allow whitelisted student to claim when whitelist is enabled", async function () {
      const { contract, student1 } = await deployFixture();

      await contract.setWhitelistEnabled(true);
      await contract.addToWhitelist(student1.address);

      await contract.connect(student1).claimReward();
      expect(await contract.rewards(student1.address)).to.equal(INITIAL_REWARD);
    });

    it("Should reject adding zero address to whitelist", async function () {
      const { contract } = await deployFixture();

      await expect(
        contract.addToWhitelist(ethers.ZeroAddress)
      ).to.be.revertedWith("Invalid address");
    });

    it("Should reject removing zero address from whitelist", async function () {
      const { contract } = await deployFixture();

      await expect(
        contract.removeFromWhitelist(ethers.ZeroAddress)
      ).to.be.revertedWith("Invalid address");
    });
  });

  // ─────────────────────────────────────────────
  // Edge Cases
  // ─────────────────────────────────────────────

  describe("Edge Cases", function () {
    it("Should allow claim when deadline is 0 (no deadline)", async function () {
      const { contract, student1 } = await deployFixture();

      // deadline defaults to 0
      await contract.connect(student1).claimReward();
      expect(await contract.hasClaimed(student1.address)).to.equal(true);
    });

    it("Should allow claim when whitelist is disabled even if not listed", async function () {
      const { contract, student1 } = await deployFixture();

      // whitelistEnabled defaults to false
      await contract.connect(student1).claimReward();
      expect(await contract.rewards(student1.address)).to.equal(INITIAL_REWARD);
    });

    it("Should reject setting reward amount to 0", async function () {
      const { contract } = await deployFixture();

      await expect(
        contract.setRewardAmount(0)
      ).to.be.revertedWith("Reward amount must be greater than 0");
    });

    it("Should return 0 reward for student who has not claimed", async function () {
      const { contract, student1 } = await deployFixture();
      expect(await contract.getStudentReward(student1.address)).to.equal(0n);
    });
  });

  // ─────────────────────────────────────────────
  // Creative: Full Lifecycle Integration Test
  // ─────────────────────────────────────────────

  describe("Creative: Full Lifecycle", function () {
    it("Should handle a complete course reward workflow", async function () {
      const { contract, owner, student1, student2, other } = await deployFixture();

      // Step 1: Owner enables whitelist and adds student1 & student2
      await contract.setWhitelistEnabled(true);
      await contract.addToWhitelist(student1.address);
      await contract.addToWhitelist(student2.address);

      // Step 2: Set a future deadline
      const futureDeadline = BigInt(Math.floor(Date.now() / 1000) + 86400);
      await contract.setClaimDeadline(futureDeadline);

      // Step 3: Non-whitelisted student cannot claim
      await expect(
        contract.connect(other).claimReward()
      ).to.be.revertedWith("Not whitelisted");

      // Step 4: Whitelisted student1 claims at tier 1 (100)
      await contract.connect(student1).claimReward();
      expect(await contract.rewards(student1.address)).to.equal(100n);

      // Step 5: Owner changes reward amount (tier 2)
      await contract.setRewardAmount(250);

      // Step 6: Whitelisted student2 claims at tier 2 (250)
      await contract.connect(student2).claimReward();
      expect(await contract.rewards(student2.address)).to.equal(250n);

      // Step 7: Verify final state
      expect(await contract.totalClaimed()).to.equal(2n);
      expect(await contract.hasClaimed(student1.address)).to.equal(true);
      expect(await contract.hasClaimed(student2.address)).to.equal(true);
      expect(await contract.hasClaimed(other.address)).to.equal(false);
      expect(await contract.rewardAmount()).to.equal(250n);
    });
  });
});

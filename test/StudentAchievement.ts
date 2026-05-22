import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("StudentAchievement", function () {
  async function deployFixture() {
    const [admin, student1, student2, other] = await ethers.getSigners();
    const contract = await ethers.deployContract("StudentAchievement");
    return { contract, admin, student1, student2, other };
  }

  describe("Deployment", function () {
    it("Should set the deployer as admin", async function () {
      const { contract, admin } = await deployFixture();
      expect(await contract.admin()).to.equal(admin.address);
    });

    it("Should initialize totalAchievements to 0", async function () {
      const { contract } = await deployFixture();
      expect(await contract.totalAchievements()).to.equal(0n);
    });

    it("Should initialize nextCertificateId to 0", async function () {
      const { contract } = await deployFixture();
      expect(await contract.nextCertificateId()).to.equal(0n);
    });
  });

  describe("issueAchievement", function () {
    it("Should issue an achievement and emit AchievementIssued event", async function () {
      const { contract, student1 } = await deployFixture();

      await expect(
        contract.issueAchievement(student1.address, "Blockchain Technology", 85)
      )
        .to.emit(contract, "AchievementIssued")
        .withArgs(student1.address, 0n, "Blockchain Technology", 85);
    });

    it("Should increment totalAchievements and nextCertificateId", async function () {
      const { contract, student1 } = await deployFixture();

      await contract.issueAchievement(student1.address, "Blockchain Technology", 85);
      await contract.issueAchievement(student1.address, "Smart Contracts", 90);

      expect(await contract.totalAchievements()).to.equal(2n);
      expect(await contract.nextCertificateId()).to.equal(2n);
    });

    it("Should revert if caller is not admin", async function () {
      const { contract, student1, other } = await deployFixture();

      await expect(
        contract
          .connect(other)
          .issueAchievement(student1.address, "Blockchain Technology", 85)
      ).to.be.revertedWith("StudentAchievement: caller is not admin");
    });

    it("Should revert if student address is zero", async function () {
      const { contract } = await deployFixture();

      await expect(
        contract.issueAchievement(ethers.ZeroAddress, "Blockchain Technology", 85)
      ).to.be.revertedWith("StudentAchievement: invalid student address");
    });

    it("Should revert if grade exceeds 100", async function () {
      const { contract, student1 } = await deployFixture();

      await expect(
        contract.issueAchievement(student1.address, "Blockchain Technology", 101)
      ).to.be.revertedWith("StudentAchievement: grade must be 0-100");
    });

    it("Should revert if course name is empty", async function () {
      const { contract, student1 } = await deployFixture();

      await expect(
        contract.issueAchievement(student1.address, "", 85)
      ).to.be.revertedWith("StudentAchievement: course name cannot be empty");
    });
  });

  describe("getAchievements", function () {
    it("Should return all achievements for a student", async function () {
      const { contract, student1 } = await deployFixture();

      await contract.issueAchievement(student1.address, "Blockchain Technology", 85);
      await contract.issueAchievement(student1.address, "Smart Contracts", 92);

      const achievements = await contract.getAchievements(student1.address);

      expect(achievements.length).to.equal(2);
      expect(achievements[0].courseName).to.equal("Blockchain Technology");
      expect(achievements[0].grade).to.equal(85);
      expect(achievements[0].certificateId).to.equal(0n);
      expect(achievements[1].courseName).to.equal("Smart Contracts");
      expect(achievements[1].grade).to.equal(92);
      expect(achievements[1].certificateId).to.equal(1n);
    });

    it("Should return empty array for student with no achievements", async function () {
      const { contract, student1 } = await deployFixture();
      const achievements = await contract.getAchievements(student1.address);
      expect(achievements.length).to.equal(0);
    });
  });

  describe("getAchievementCount", function () {
    it("Should return the correct count", async function () {
      const { contract, student1, student2 } = await deployFixture();

      await contract.issueAchievement(student1.address, "Blockchain Technology", 85);
      await contract.issueAchievement(student1.address, "Smart Contracts", 90);
      await contract.issueAchievement(student2.address, "Cryptography", 78);

      expect(await contract.getAchievementCount(student1.address)).to.equal(2n);
      expect(await contract.getAchievementCount(student2.address)).to.equal(1n);
    });
  });

  describe("getAchievementById", function () {
    it("Should return the correct achievement by index", async function () {
      const { contract, student1 } = await deployFixture();

      await contract.issueAchievement(student1.address, "Blockchain Technology", 85);
      await contract.issueAchievement(student1.address, "Smart Contracts", 92);

      const achievement = await contract.getAchievementById(student1.address, 1n);
      expect(achievement.courseName).to.equal("Smart Contracts");
      expect(achievement.grade).to.equal(92);
      expect(achievement.certificateId).to.equal(1n);
    });

    it("Should revert if index is out of bounds", async function () {
      const { contract, student1 } = await deployFixture();

      await expect(
        contract.getAchievementById(student1.address, 0n)
      ).to.be.revertedWith("StudentAchievement: index out of bounds");
    });
  });

  describe("transferAdmin", function () {
    it("Should transfer admin and emit AdminTransferred event", async function () {
      const { contract, admin, other } = await deployFixture();

      await expect(contract.transferAdmin(other.address))
        .to.emit(contract, "AdminTransferred")
        .withArgs(admin.address, other.address);

      expect(await contract.admin()).to.equal(other.address);
    });

    it("Should allow new admin to issue achievements after transfer", async function () {
      const { contract, student1, other } = await deployFixture();

      await contract.transferAdmin(other.address);

      await expect(
        contract
          .connect(other)
          .issueAchievement(student1.address, "Blockchain Technology", 85)
      )
        .to.emit(contract, "AchievementIssued")
        .withArgs(student1.address, 0n, "Blockchain Technology", 85);
    });

    it("Should revert if caller is not admin", async function () {
      const { contract, other } = await deployFixture();

      await expect(
        contract.connect(other).transferAdmin(other.address)
      ).to.be.revertedWith("StudentAchievement: caller is not admin");
    });

    it("Should revert if new admin is zero address", async function () {
      const { contract } = await deployFixture();

      await expect(
        contract.transferAdmin(ethers.ZeroAddress)
      ).to.be.revertedWith("StudentAchievement: invalid new admin address");
    });

    it("Should revoke old admin access after transfer", async function () {
      const { contract, admin, student1, other } = await deployFixture();

      await contract.transferAdmin(other.address);

      // Old admin should no longer be able to issue achievements
      await expect(
        contract
          .connect(admin)
          .issueAchievement(student1.address, "Blockchain Technology", 85)
      ).to.be.revertedWith("StudentAchievement: caller is not admin");

      // Old admin should no longer be able to transfer admin
      await expect(
        contract.connect(admin).transferAdmin(admin.address)
      ).to.be.revertedWith("StudentAchievement: caller is not admin");
    });
  });

  describe("Edge Cases", function () {
    it("Should accept grade boundary value 0 (minimum)", async function () {
      const { contract, student1 } = await deployFixture();

      await expect(
        contract.issueAchievement(student1.address, "Blockchain Technology", 0)
      )
        .to.emit(contract, "AchievementIssued")
        .withArgs(student1.address, 0n, "Blockchain Technology", 0);
    });

    it("Should accept grade boundary value 100 (maximum)", async function () {
      const { contract, student1 } = await deployFixture();

      await expect(
        contract.issueAchievement(student1.address, "Blockchain Technology", 100)
      )
        .to.emit(contract, "AchievementIssued")
        .withArgs(student1.address, 0n, "Blockchain Technology", 100);
    });

    it("Should record the issuedAt timestamp correctly", async function () {
      const { contract, student1 } = await deployFixture();

      await contract.issueAchievement(student1.address, "Blockchain Technology", 85);

      const achievement = await contract.getAchievementById(student1.address, 0n);
      // issuedAt should be a non-zero block timestamp
      expect(achievement.issuedAt).to.be.greaterThan(0n);
    });

    it("Should assign unique certificate IDs across different students", async function () {
      const { contract, student1, student2 } = await deployFixture();

      await contract.issueAchievement(student1.address, "Blockchain Technology", 85);
      await contract.issueAchievement(student2.address, "Smart Contracts", 90);
      await contract.issueAchievement(student1.address, "Cryptography", 78);

      const s1Achievements = await contract.getAchievements(student1.address);
      const s2Achievements = await contract.getAchievements(student2.address);

      // Certificate IDs should be globally unique: 0, 1, 2
      expect(s1Achievements[0].certificateId).to.equal(0n);
      expect(s2Achievements[0].certificateId).to.equal(1n);
      expect(s1Achievements[1].certificateId).to.equal(2n);
    });
  });

  describe("Data Isolation", function () {
    it("Should isolate achievements between different students", async function () {
      const { contract, student1, student2 } = await deployFixture();

      await contract.issueAchievement(student1.address, "Blockchain Technology", 85);
      await contract.issueAchievement(student2.address, "Smart Contracts", 90);

      const s1Achievements = await contract.getAchievements(student1.address);
      const s2Achievements = await contract.getAchievements(student2.address);

      // Each student should only see their own achievements
      expect(s1Achievements.length).to.equal(1);
      expect(s2Achievements.length).to.equal(1);
      expect(s1Achievements[0].courseName).to.equal("Blockchain Technology");
      expect(s2Achievements[0].courseName).to.equal("Smart Contracts");
    });

    it("Should not affect other students when issuing to one", async function () {
      const { contract, student1, student2 } = await deployFixture();

      // Issue 3 achievements to student1
      await contract.issueAchievement(student1.address, "Course A", 70);
      await contract.issueAchievement(student1.address, "Course B", 80);
      await contract.issueAchievement(student1.address, "Course C", 90);

      // student2 should still have 0
      expect(await contract.getAchievementCount(student2.address)).to.equal(0n);
    });
  });

  // Tugas 3: Creative test case — stress test for batch issuance
  // This test is important because it verifies the contract handles
  // a realistic workload (e.g., a university issuing certificates to
  // an entire class) without running into gas issues or data corruption.
  describe("Creative: Batch Issuance Stress Test", function () {
    it("Should handle issuing many achievements to many students without data corruption", async function () {
      const { contract, student1, student2, other } = await deployFixture();
      const students = [student1, student2, other];
      const coursesPerStudent = 5;

      // Issue multiple achievements to each student
      for (let s = 0; s < students.length; s++) {
        for (let c = 0; c < coursesPerStudent; c++) {
          const grade = (s * 10 + c * 5 + 60); // produces grades 60-90
          await contract.issueAchievement(
            students[s].address,
            `Course-${s}-${c}`,
            grade
          );
        }
      }

      const totalExpected = students.length * coursesPerStudent;

      // Verify global counters
      expect(await contract.totalAchievements()).to.equal(BigInt(totalExpected));
      expect(await contract.nextCertificateId()).to.equal(BigInt(totalExpected));

      // Verify per-student counts and data integrity
      for (let s = 0; s < students.length; s++) {
        const count = await contract.getAchievementCount(students[s].address);
        expect(count).to.equal(BigInt(coursesPerStudent));

        const achievements = await contract.getAchievements(students[s].address);
        for (let c = 0; c < coursesPerStudent; c++) {
          expect(achievements[c].courseName).to.equal(`Course-${s}-${c}`);
          expect(achievements[c].grade).to.equal(s * 10 + c * 5 + 60);
        }
      }
    });
  });
});

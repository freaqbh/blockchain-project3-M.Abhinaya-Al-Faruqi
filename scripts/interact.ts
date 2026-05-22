import { network } from "hardhat";

const { ethers } = await network.create();

console.log("=== CourseReward Interaction ===\n");

// Deploy the contract with initial reward of 100
const INITIAL_REWARD = 100;
const contract = await ethers.deployContract("CourseReward", [INITIAL_REWARD]);
const contractAddress = await contract.getAddress();
const [owner, student1, student2] = await ethers.getSigners();

console.log("Contract deployed to:", contractAddress);
console.log("Owner:", owner.address);
console.log("Student1:", student1.address);
console.log("Student2:", student2.address);

// --- Read initial state ---
console.log("\n--- Initial State ---");
console.log("Reward Amount:", await contract.rewardAmount());
console.log("Total Claimed:", await contract.totalClaimed());
console.log("Student1 hasClaimed:", await contract.hasClaimed(student1.address));
console.log("Student2 hasClaimed:", await contract.hasClaimed(student2.address));

// --- Transaction 1: Student1 claims reward ---
console.log("\n--- Student1 claiming reward ---");
const tx1 = await contract.connect(student1).claimReward();
await tx1.wait();
console.log("Transaction hash:", tx1.hash);
console.log("Student1 hasClaimed:", await contract.hasClaimed(student1.address));
console.log("Student1 rewards:", await contract.rewards(student1.address));

// --- Transaction 2: Owner changes reward amount ---
console.log("\n--- Owner changing reward amount to 200 ---");
const tx2 = await contract.setRewardAmount(200);
await tx2.wait();
console.log("Transaction hash:", tx2.hash);
console.log("New reward amount:", await contract.rewardAmount());

// --- Transaction 3: Student2 claims at new reward tier ---
console.log("\n--- Student2 claiming reward (at new amount) ---");
const tx3 = await contract.connect(student2).claimReward();
await tx3.wait();
console.log("Transaction hash:", tx3.hash);
console.log("Student2 hasClaimed:", await contract.hasClaimed(student2.address));
console.log("Student2 rewards:", await contract.rewards(student2.address));

// --- Read final state ---
console.log("\n--- Final State ---");
console.log("Reward Amount:", await contract.rewardAmount());
console.log("Total Claimed:", await contract.totalClaimed());
console.log("Student1 rewards:", await contract.getStudentReward(student1.address));
console.log("Student2 rewards:", await contract.getStudentReward(student2.address));

console.log("\n=== Done ===");

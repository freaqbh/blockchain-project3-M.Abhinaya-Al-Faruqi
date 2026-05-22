import { network } from "hardhat";

const { ethers } = await network.create();

console.log("Deploying CourseReward contract...\n");

const INITIAL_REWARD = 100;
const contract = await ethers.deployContract("CourseReward", [INITIAL_REWARD]);
const address = await contract.getAddress();

console.log(`CourseReward deployed to: ${address}`);
console.log(`Owner: ${await contract.owner()}`);
console.log(`Reward Amount: ${await contract.rewardAmount()}`);
console.log(`Total Claimed: ${await contract.totalClaimed()}`);

console.log("\n=== Deployment Complete ===");

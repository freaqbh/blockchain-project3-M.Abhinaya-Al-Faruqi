import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("CourseRewardModule", (m) => {
  const initialReward = m.getParameter("initialReward", 100n);
  const courseReward = m.contract("CourseReward", [initialReward]);

  return { courseReward };
});

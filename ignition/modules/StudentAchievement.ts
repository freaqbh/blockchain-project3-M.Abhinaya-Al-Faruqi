import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("StudentAchievementModule", (m) => {
  const studentAchievement = m.contract("StudentAchievement");

  return { studentAchievement };
});

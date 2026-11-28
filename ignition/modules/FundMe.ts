import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const FundMeModule = buildModule("FundMeModule", (m) => {
  // 声明一个参数 priceFeedAddress，并设置默认值
  // 这个默认值用于本地开发环境
  const priceFeedAddress = m.getParameter(
    "priceFeedAddress", 
    "0x0000000000000000000000000000000000000000" // 本地默认值（通常不会是真实地址）
  );

  // 直接使用这个参数，无论什么网络都一样
  const fundMe = m.contract("FundMe", [priceFeedAddress]);

  return { fundMe };
});

export default FundMeModule;
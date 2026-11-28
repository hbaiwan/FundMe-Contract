FundMe Smart Contract (去中心化众筹合约)
这是一个基于以太坊和 Chainlink 预言机实现的去中心化众筹（FundMe）智能合约项目。该项目使用 Hardhat 3 构建，并采用了 AI 辅助开发模式，包含完整的单元测试、安全防御机制与时间旅行（Time Travel）测试。

📖 项目简介
本项目允许用户向合约捐赠 ETH。合约通过 Chainlink 预言机实时获取 ETH/USD 价格，确保用户捐赠的金额达到最低门槛（5 USD）。
合约内置了 30 天的时间锁机制：

30 天内：用户可以随时撤销（提取）自己的捐款。

30 天后：用户无法自行退款，只有合约所有者（Owner）可以通过专属函数提取合约内的所有资金。

🌟 核心亮点：AI 联动与安全审计
🤖 AI 辅助开发 (AI-Assisted Development)
本项目在开发与排错过程中深度整合了 AI 技术：

架构迁移：借助 AI 辅助，成功将项目从 Hardhat 2 迁移至最新的 Hardhat 3 架构，并解决了 Ethers v6 的底层 API 语法变更问题（如 waitForDeployment 等）。

自动化测试生成：利用 AI 快速构建了基于 Mocha 和 Chai 的全面测试用例。

结对编程：通过与 AI 的实时对话，快速定位了语法错误、依赖冲突（Dependency Hell）以及网络代理问题。

🛡️ 安全审计与防御 (Security Audit & Defense)
在合约设计与测试阶段，严格遵循了智能合约安全最佳实践：

防重入攻击 (Reentrancy Defense)：在 withdrawFunds 函数中严格执行 CEI（检查-生效-交互） 模式。先将用户余额状态清零，最后再进行底层 call 转账，阻断恶意合约的重入路径。

越权访问拦截 (Access Control)：使用 immutable 关键字锁定 Owner 地址，并通过 onlyOwner 修饰符严格限制 WithdrawAllFunds 函数的权限。

Gas 优化与安全报错：摒弃传统的 require 字符串，全面采用自定义错误 (Custom Errors)（如 FundMe_NeedMoreETH），既节省 Gas 又提升了报错的精准度。

极端边界测试 (Edge Cases Testing)：使用 RPC evm_increaseTime 进行“时间旅行”，模拟 30 天前后的极端状态，验证时间锁逻辑；并模拟“黑客”账户进行越权提款测试，确保合约拦截。

🛠️ 技术栈
Solidity (^0.8.34)

Hardhat 3 (开发、编译与测试框架)

Ethers.js (v6)

Chainlink (AggregatorV3Interface 价格预言机)

Mocha & Chai (自动化测试框架)

🚀 快速开始
1. 克隆项目
bash
git clone 你的仓库地址
cd FundMe_bySelf
2. 安装依赖
bash
npm install
3. 编译合约
bash
npx hardhat build
4. 运行安全测试
bash
npx hardhat test
📍 已部署合约地址 (Sepolia 测试网)
FundMe: 0x9a341c30e106D8db1bEA9C7a75b9A7594fb8c5c2

<br> <br> <br>
FundMe Smart Contract (English Version)
A decentralized crowdfunding (FundMe) smart contract implemented on Ethereum using Chainlink Oracles. Built with Hardhat 3 and developed via AI-assisted pairing, featuring comprehensive unit tests, robust security mechanisms, and Time Travel testing.

📖 Introduction
This project allows users to donate ETH to the contract. It integrates with Chainlink Oracles to fetch real-time ETH/USD prices, ensuring that the donation value meets a minimum threshold (5 USD).
The contract features a 30-day time-lock mechanism:

Within 30 days: Users can withdraw (refund) their donations at any time.

After 30 days: Users can no longer refund, and only the contract Owner can withdraw all funds via a privileged function.

🌟 Key Features: AI-Assisted & Security Audit
🤖 AI-Assisted Development
AI tools were used for debugging, dependency resolution, and test generation. All contract logic and security behaviors were manually reviewed and verified through automated tests.

Architecture Migration: Successfully migrated the project from Hardhat 2 to the latest Hardhat 3, resolving Ethers v6 API breaking changes (e.g., waitForDeployment).

Automated Test Generation: Rapidly constructed comprehensive test cases using Mocha and Chai.

Pair Programming: Utilized AI to instantly locate syntax errors, dependency conflicts (Dependency Hell), and network proxy issues.

🛡️ Security Audit & Defense
Strictly followed smart contract security best practices during design and testing:

Reentrancy Defense: Strictly implemented the CEI (Checks-Effects-Interactions) pattern in the withdrawFunds function. User balances are zeroed out before executing the low-level call transfer, completely blocking reentrancy attacks.

Access Control: Used the immutable keyword to lock the Owner address, restricting WithdrawAllFunds via the onlyOwner modifier.

Gas Optimization & Safe Errors: Replaced traditional require strings with Custom Errors (e.g., FundMe_NeedMoreETH), saving Gas and improving error precision.

Edge Cases Testing: Used RPC evm_increaseTime for "Time Travel" to simulate states before and after the 30-day lock, verifying the time-lock logic. Simulated "hacker" accounts attempting unauthorized withdrawals to ensure the contract intercepts them.

🛠️ Tech Stack
Solidity (^0.8.34)

Hardhat 3 (Development & Testing Framework)

Ethers.js (v6)

Chainlink (AggregatorV3Interface Price Feed)

Mocha & Chai (Automated Testing Framework)

🚀 Quick Start
1. Clone the repository
bash
git clone YOUR_REPO_URL
cd FundMe_bySelf
2. Install dependencies
bash
npm install
3. Compile contracts
bash
npx hardhat build
4. Run security tests
bash
npx hardhat test
📍 Deployed Contract Address (Sepolia Testnet)
FundMe: 0x9a341c30e106D8db1bEA9C7a75b9A7594fb8c5c2
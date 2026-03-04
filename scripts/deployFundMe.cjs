const { ethers } = require("hardhat");
const hre = require("hardhat");

//部署脚本
async function main() {
    const funMefactroy = await ethers.getContractFactory("FundMe");//获取合约工厂
    const fundMe = await funMefactroy.deploy(300);//部署
    console.log("Deploying FundMe...");
    await fundMe.waitForDeployment();//等待部署
    console.log("FundMe deployed to:", fundMe.target);

    if (hre.network.config.chainId === 11155111 && process.env.ETHERSCAN_API_KEY) {
      console.log("Waiting for 5 confirmations...");
      await fundMe.deploymentTransaction().wait(5);
      await verifyFunMe(fundMe.target, [300]);
    }
    else {
      console.log("verification skipped: Not on Sepolia network or Etherscan API key not provided.");
    }
  //给与账号权限
  const [firstAccount, secondAccount] = await ethers.getSigners();
  console.log("First account:", firstAccount.address);
  console.log("Second account:", secondAccount.address);
  //第一个账号,调用合约的fund函数
  const fundTxFirst = await fundMe.connect(firstAccount).fund({ value: ethers.parseEther("0.1") });
  await fundTxFirst.wait();
  //查询合约余额
  const balanceOfContract = await ethers.provider.getBalance(fundMe.target);
  console.log("firstAccount Balance of contract:", balanceOfContract);

  //第二个账号,调用合约的withdraw函数
  const fundTxSecond = await fundMe.connect(secondAccount).fund({ value: ethers.parseEther("0.1") });
  await fundTxSecond.wait();
  //查询合约余额
  const balanceOfContractAfterWithdraw = await ethers.provider.getBalance(fundMe.target);
  console.log("secondAccount Balance of contract :", balanceOfContractAfterWithdraw);
  //查看账号在合约中的余额
  const firstAccountBalanceFundMe = await fundMe.fundersToAmount(firstAccount.address);
  const secondAccountBalanceFundMe = await fundMe.fundersToAmount(secondAccount.address);
  console.log("firstAccount balance in FundMe:", firstAccountBalanceFundMe);
  console.log("secondAccount balance in FundMe:", secondAccountBalanceFundMe);

}

//合约验证
async function verifyFunMe(contractAddress, args) {
  await hre.run("verify:verify",
    {
      address: contractAddress,
      constructorArguments: args,
    }
  );
}

//函数异常处理
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
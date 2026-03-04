const { task } = require("hardhat/config");

task("deployde-fundme","deployde and verify fundme contract").setAction(async function (taskArgs, hre) {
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
});

//合约验证
async function verifyFunMe(contractAddress, args) {
  await hre.run("verify:verify",
    {
      address: contractAddress,
      constructorArguments: args,
    }
  );
}

//导出
module.exports = {};
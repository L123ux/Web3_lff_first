const { task } = require("hardhat/config");

task("intercat-fundme","intercat with funme contract").addParam("addrss", "The address of the FundMe contract")
.setAction(async function (taskArgs, hre) {

    const funMefactroy = await ethers.getContractFactory("FundMe");//获取合约工厂
    const fundMe = await funMefactroy.attach(taskArgs.address);//连接到已部署的合约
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

});

//导出
module.exports = {};
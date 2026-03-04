//SPDX-License-Identifier:MIT
import {AggregatorV3Interface} from "@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";
//投资众筹

pragma solidity 0.8.20;

contract FundMe {
    //键值对投资者变量
    mapping(address => uint256) public fundersToAmount;

    uint256 MinFund = 1 * 10 ** 18; //设定最小值

    uint256 constant COUNT = 10 * 10 ** 18; //最大值

    address owner; //提取者

    address erc20Addr;

    uint256 StartTime; //开始时间
    uint256 payTime; //设置时间

    bool public getFundSuccess = false;

    AggregatorV3Interface internal dataFeed;

    constructor(uint256 _payTime) {
        dataFeed = AggregatorV3Interface(
            0x694AA1769357215DE4FAC081bf1f309aDC325306
        ); //测试网
        owner = msg.sender;
        StartTime = block.timestamp;
        payTime = _payTime;
    }

    function fund() external payable {
        //判断投资资金与投资者进行绑定
        require(EthToUsd(msg.value) >= MinFund, "Send more eth");
        require(block.timestamp < StartTime + payTime, "OutTime");
        fundersToAmount[msg.sender] = msg.value;
    }

    //调用外部函数获取实时价格
    function getChainlinkDataFeedLatestAnswer() public view returns (int256) {
        // prettier-ignore
        (
        /* uint80 roundId */,
        int256 answer,
        /*uint256 startedAt*/,
        /*uint256 updatedAt*/, 
        /*uint80 answeredInRound*/
        ) = dataFeed.latestRoundData();
        return answer;
    }

    //计算总价格
    function EthToUsd(uint256 EthAmount) internal view returns (uint256) {
        uint256 price = uint256(getChainlinkDataFeedLatestAnswer());
        return (EthAmount * price) / (10 ** 8);
    }

    //管理员提现
    function getFund() external windowCloused onlyOwner {
        require(
            EthToUsd(address(this).balance) >= COUNT,
            "CONUNT IS NOT REACHED"
        );
        bool success;
        //提现
        (success, ) = payable(msg.sender).call{value: address(this).balance}(
            ""
        );
        require(success, "FAILED TO SEND ETH");
        fundersToAmount[msg.sender] = 0;
        getFundSuccess = true;
    }

    //判断提现者
    function Shower(address newowner) public onlyOwner {
        owner = newowner;
    }

    //没达到预计值就可以
    function refund() external windowCloused {
        require(EthToUsd(address(this).balance) < COUNT, "CONUNT IS REACHED");
        uint256 amount = fundersToAmount[msg.sender];
        require(amount > 0, "NOTHING TO REFUND");
        bool success;
        (success, ) = payable(msg.sender).call{value: amount}("");
        require(success, "FAILED TO SEND ETH");
        amount = 0; //提现完成之后账户可提现金额变为0,限制多次提现
    }

    function setFunderToAmount(address funder, uint256 amount) public {
        require(msg.sender == erc20Addr, "You can not call");
        fundersToAmount[funder] = amount;
    }

    function getFunderToAmount(address _erc20Addr) public onlyOwner {
        erc20Addr = _erc20Addr;
    }

    modifier windowCloused() {
        require(block.timestamp >= StartTime + payTime, "WINDOW CLOSED");
        _;
    }

    //切面
    modifier onlyOwner() {
        require(msg.sender == owner, "You can't select");
        _;
    }
}

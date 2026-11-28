// SPDX-License-Identifier: MIT
pragma solidity ^0.8.34;
import "@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";


contract FundMe {
    //谁打了多少钱
    mapping(address =>uint256)public addressToAmountFunded;
    mapping(address=>bool) public hasFunded;
    //都有谁打钱了
    address[] public funders;
    //设置截止时间
    uint256 public immutable deadline;
    //设置时间在开启合约的三十天后
     AggregatorV3Interface internal priceFeed;
    //设置出实时价格
    //设置出合约的拥有者
    address public immutable i_owner;


    constructor(address _priceFeedAddress){
        deadline = block.timestamp+30 days;

        priceFeed=AggregatorV3Interface(_priceFeedAddress);

        i_owner=msg.sender;

    }
    

    error FundMe_NeedMoreETH();
    error FundMe_TimeOver(string massage);
    error FundMe_NoFundsToWithdraw(string massage);
    error FundMe_TransferFailed();
    error FundMe_NotTureOwner();
    error FundMe_TimeNotOver();
    error FundMe_NoSuchUser();

    modifier onlyOwner(){
        if(msg.sender !=    i_owner)revert FundMe_NotTureOwner();
        _;
        }

    //通过预言机查看账户一共多少钱
    //获取实时USD
    function getPrice() public view returns(uint256){
        ( ,int256 answer, , , )=priceFeed.latestRoundData();
        return uint256(answer*1e10);
    }
    //将合约中的ETH转化为USD
    function GetConversionRate(uint256 ethAmount) public view returns(uint256){
        uint256 ethPrice=getPrice();
        uint256 ethAmountInUSD=(ethAmount*ethPrice)/1e18;
        return ethAmountInUSD;
    }

    //1.接受转账，并根据转账的地址和数目匹配
    function fund() public payable {
        if (GetConversionRate(msg.value)<5*1e18){
                revert FundMe_NeedMoreETH();
        }
        addressToAmountFunded[msg.sender]+=msg.value;
        if(!hasFunded[msg.sender]){
            funders.push(msg.sender);
            hasFunded[msg.sender]=true;
        }

    }
    //2.设置一个函数，在规定时间内，用户可以提取自己的余额，超出规定时间只有拥有者可以提取余额
    function withdrawFunds() public{
        //先判断时间过了没有
        if (block.timestamp>deadline){
            revert FundMe_TimeOver("time is over");
        }
        //再判断余额是否为0
        uint256 amount = addressToAmountFunded[msg.sender];
        if (amount==0){
            revert FundMe_NoFundsToWithdraw("you have no balance");
        }
        //在时间符合，且有余额的情况下，先对账户进行清零
        
        addressToAmountFunded[msg.sender]=0;
        (bool success,)= msg.sender.call{value:amount}("");
        if (!success){
            revert FundMe_TransferFailed();
        }

    }
    //超出截止时间后只有拥有者可以提取存款
    function WithdrawAllFunds()  public onlyOwner  {
        if (block.timestamp<=deadline){
            revert FundMe_TimeNotOver();

        }
        uint256 totalPrice=address(this).balance;
        (bool success,)=i_owner.call{value:totalPrice}("");
        if(!success){
            revert  FundMe_TransferFailed();
        }

    }
    


}
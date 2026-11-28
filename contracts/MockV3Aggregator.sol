//SPDX-License-Identifier:MIT
pragma solidity ^0.8.34;
import "@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";

contract MockV3Aggregator is AggregatorV3Interface {
    uint8 public override decimals;
    int256 public answer;

    constructor(uint8 _decimals, int256 _answer){
        decimals = _decimals;
        answer = _answer;
    }

        function updateAnswer(int256 _newAnswer) public {
        answer = _newAnswer;
    }

    function latestRoundData() external override view returns(
        uint80 ,int256,uint256,uint256,uint80
    ) {
        return(0,answer,0,block.timestamp,0);
    }
    function getRoundData(uint80) external pure override returns (uint80, int256, uint256, uint256, uint80) {
        return (0, 0, 0, 0, 0);
    }
    function description() external pure override returns (string memory) { return "Mock"; }
    function version() external pure override returns (uint256) { return 1; }

    
}
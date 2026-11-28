import { expect } from "chai";
import { time } from "console";
import type {parseEther } from "ethers";
import hre from "hardhat"; 
import { sensitiveHeaders } from "http2";
import { beforeEach } from "mocha";
import { isAnyArrayBuffer } from "util/types";
//FundMe的功能：别人投款，投款人退款,规定时间前退款，到时间后owner提款
//测试: 1.是否达到规定价值
//      2.查看时间是否到截止日期
//      3.没到时间是否能退款
//      4.时间到达后不是owner是否能退款

describe("FundMe",function(){
    let fundMe: any;
    let mockV3Aggregator: any;
    let owner : any;
    let user1 : any;
    let ethers: any;
    before(async function () {
    // 建立网络连接，并从中获取 ethers 对象
    const connection = await hre.network.create();
    ethers = connection.ethers; 
  });

    beforeEach(async function(){
        [owner,user1]=await ethers.getSigners();

        const MockV3AggregatorFactory = await ethers.getContractFactory("MockV3Aggregator");
        
        
        mockV3Aggregator = await MockV3AggregatorFactory.deploy(8, 3000n * 10n**8n);
        
        
        await mockV3Aggregator.waitForDeployment();

        
        const FundMeFactory = await ethers.getContractFactory("FundMe");
        
        
        fundMe = await FundMeFactory.deploy(await mockV3Aggregator.getAddress());
        await fundMe.waitForDeployment();
    });
    describe("部署",function(){
        it ("you should set the right owner",async function(){
            expect(await fundMe.i_owner()).to.equal(owner.address);
        });
    });

    //判定打钱数值是否足够
    describe("打钱",async function(){
        it ("打钱价值小于5USD,报错", async function(){
            const sendValue = ethers.parseEther("0.001");
            await expect(fundMe.connect(user1).fund({value:sendValue}))
            .to.be.revertedWithCustomError(fundMe,"FundMe_NeedMoreETH");

    });

        it ("打钱价值大于5USD,记录",async function(){
            const sendValue=ethers.parseEther("0.01");

            await (fundMe.connect(user1).fund({value:sendValue}));
            const fundMeAccount=await fundMe.addressToAmountFunded(user1.address);
            expect(fundMeAccount).to.be.equal(sendValue);
            expect(await fundMe.funders(0)).to.equal(user1.address);

        })
        it ("如果一个人重复打款，价值应该累加",async function(){
            const testBalance=ethers.parseEther("0.01");
            await (fundMe.connect(user1).fund({value:testBalance}));
            await (fundMe.connect(user1).fund({value:testBalance}));
            const AccountBalance=await fundMe.addressToAmountFunded(user1.address);
            expect(AccountBalance).to.be.equal(testBalance*2n);
            expect(await fundMe.funders(0)).to.be.equal(user1.address);
            

        })

    })
    //时间，用户，·权限
    describe("withdrawFunds",async function(){
        beforeEach(async function(){
                await fundMe.connect(user1).fund({value:ethers.parseEther("0.01")})
            })
        it ("在时间期限内，用户可以退款",async function(){
            const user1BalanceBEfore=await ethers.provider.getBalance(user1.address);
            const tx=await fundMe.connect(user1).withdrawFunds();
            const receipt=await tx.wait();
            expect(await fundMe.addressToAmountFunded(user1.address)).to.be.equal(0);
            expect(await ethers.provider.getBalance(user1.address)).to.be.greaterThan(user1BalanceBEfore);


        })
        it ("在时间期限后,非owner用户无法提款",async function(){
            await ethers.provider.send("evm_increaseTime", [31 * 24 * 60 * 60]);
            await ethers.provider.send("evm_mine", []);
            await expect(fundMe.connect(user1).withdrawFunds())
            .to.be.revertedWithCustomError(fundMe, "FundMe_TimeOver");;

        })
            it("没有捐款的用户退款会回滚", async function () {
      await expect(fundMe.connect(owner).withdrawFunds())
        .to.be.revertedWithCustomError(fundMe, "FundMe_NoFundsToWithdraw");
    });

        it("两个用户捐款后，owner最终能取走全部余额", async function () {
        await fundMe.connect(user1).fund({ value: ethers.parseEther("0.01") });
        await fundMe.connect(owner).fund({ value: ethers.parseEther("0.02") }); // 假设 owner 也打钱
        
        await ethers.provider.send("evm_increaseTime", [31 * 24 * 60 * 60]);
        await ethers.provider.send("evm_mine", []);

        await fundMe.connect(owner).WithdrawAllFunds();
        expect(await ethers.provider.getBalance(await fundMe.getAddress())).to.equal(0);
        });
    })
    describe("owner只能在截止时间之后进行提款",async function(){

        it ("在规定时间之前，owner也无法提款",async function(){
            await expect(fundMe.connect(owner).WithdrawAllFunds()).to.be.
            revertedWithCustomError(fundMe,"FundMe_TimeNotOver");
        })
        it("在规定时间后,非owner无法提款",async function(){
            await expect(fundMe.connect(user1).WithdrawAllFunds()).to.be.
            revertedWithCustomError(fundMe,"FundMe_NotTureOwner");
        })
        it("在规定时间后,只有owner可以提款",async function(){
            await fundMe.connect(user1).fund({value:ethers.parseEther("0.01")});
            await ethers.provider.send("evm_increaseTime",[31*24*60*60]);
            await ethers.provider.send("evm_mine",[]);
            const TotalBalance=await ethers.provider.getBalance(await fundMe.getAddress());
            await fundMe.connect(owner).WithdrawAllFunds();
            expect (await ethers.provider.getBalance(await fundMe.getAddress())).to.be.equal(0);
        })

    })
})

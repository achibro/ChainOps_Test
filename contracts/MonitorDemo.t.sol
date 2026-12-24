// SPDX-License-Identifier: UNLICENSED
pragma solidity 0.8.31;
import {MonitorDemo} from "./MonitorDemo.sol";

interface Vm {
    function expectEmit(bool, bool, bool, bool) external;
}

contract MonitorDemoTest {
    Vm private constant VM = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));
    event Ping(address indexed sender, uint256 value);

    function test_InitialCountIsZero() public {
        MonitorDemo demo = new MonitorDemo();
        require(demo.count() == 0, "initial count");
    }

    function test_PingEmitsExpectedValue() public {
        MonitorDemo demo = new MonitorDemo();
        VM.expectEmit(true, false, false, true);
        emit Ping(address(this), 1);
        demo.ping();
        require(demo.count() == 1, "first ping count");
    }

    function test_RepeatedPingsIncreaseCount() public {
        MonitorDemo demo = new MonitorDemo();
        demo.ping();
        demo.ping();
        require(demo.count() == 2, "second ping count");
    }
}

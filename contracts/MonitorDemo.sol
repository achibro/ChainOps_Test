// SPDX-License-Identifier: UNLICENSED
//testcode
pragma solidity 0.8.31;

/// @notice Local test contract for the ChainOps deployment and monitoring flow.
/// @dev No payments or private keys are required. Anyone may emit a ping.
contract MonitorDemo {
    uint256 public count;
    event Ping(address indexed sender, uint256 value);

    constructor() {
        emit Ping(msg.sender, 0);
    }

    function ping() external {
        count += 1;
        emit Ping(msg.sender, count);
    }
}

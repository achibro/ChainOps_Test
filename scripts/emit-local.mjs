import { createPublicClient, createWalletClient, http, isAddress, parseAbi } from "viem";
import { hardhat } from "viem/chains";

// Only the laptop's Local Hardhat node, never Sepolia or a remote RPC endpoint.
const rpc = "http://127.0.0.1:8545";
const address = process.argv[2];
const times = Number(process.argv[3] ?? "2");
const abi = parseAbi(["function ping()", "function count() view returns (uint256)"]);
try {
    if (!address || !isAddress(address) || !Number.isInteger(times) || times < 1 || times > 10)
        throw new Error("Usage: npm run emit:local -- <CONTRACT_ADDRESS> [1-10]");
    const client = createPublicClient({ chain: hardhat, transport: http(rpc) });
    if (await client.getChainId() !== 31337) throw new Error("Expected Local Hardhat chain ID 31337.");
    const code = await client.getCode({ address });
    if (!code || code === "0x") throw new Error("No deployed contract at this address.");
    const wallet = createWalletClient({ chain: hardhat, transport: http(rpc) });
    const [account] = await wallet.getAddresses();
    if (!account) throw new Error("No unlocked Local Hardhat account available.");
    for (let i = 0; i < times; i++) {
        const hash = await wallet.writeContract({ account, address, abi, functionName: "ping" });
        const receipt = await client.waitForTransactionReceipt({ hash });
        if (receipt.status !== "success") throw new Error("Ping transaction reverted.");
        console.log(`Ping ${i + 1}: ${hash}`);
    }
    // Let a watcher requiring two confirmations observe the last Ping too.
    await wallet.request({ method: "evm_mine", params: [] });
    const count = await client.readContract({ address, abi, functionName: "count" });
    console.log(`Contract count: ${count.toString()}. Check Monitoring > Events in ChainOps.`);
} catch (error) {
    console.error(error instanceof Error ? error.message.split("\n")[0] : "Local ping failed.");
    process.exitCode = 1;
}

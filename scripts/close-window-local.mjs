import { createPublicClient, http } from "viem";
import { hardhat } from "viem/chains";
try {
    const client = createPublicClient({ chain: hardhat, transport: http("http://127.0.0.1:8545") });
    if (await client.getChainId() !== 31337) throw new Error("Expected Local Hardhat chain ID 31337.");
    const block = await client.getBlock();
    const nextMinute = (block.timestamp / 60n + 1n) * 60n + 2n;
    await client.request({ method: "evm_setNextBlockTimestamp", params: [Number(nextMinute)] });
    await client.request({ method: "evm_mine", params: [] });
    await client.request({ method: "evm_mine", params: [] });
    console.log("Local chain advanced past the next UTC minute. Wait for the watcher poll, then check Alerts.");
} catch (error) {
    console.error(error instanceof Error ? error.message.split("\n")[0] : "Local mining failed.");
    process.exitCode = 1;
}
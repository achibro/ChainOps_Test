# ChainOps Local Hardhat monitoring test

A small contract for a real ChainOps pipeline -> deployment -> watcher -> event -> alert check.
Uses Hardhat 3.24.0 / Solidity 0.8.31, matching the ChainOps runner fixture.

## ChainOps project settings

- Repository root directory: `./`
- Node version: `24`
- Install command: `npm ci`
- Build command: `npm run build`
- Test command: `npm test`
- Release/default branch: `main`

Commit `package-lock.json` together with the source before triggering the pipeline.

## Local checks

```powershell
npm ci
npm run build
npm test
```

## Deploy through ChainOps

1. Connect this GitHub repository to the new project.
2. Wait for Build, Test, Slither and Policy to pass. Resolve any reported failure first.
3. Obtain the approval required by project settings.
4. New deployment: select the approved run and **MonitorDemo** (not MonitorDemoTest).
5. Select Local Hardhat; constructor arguments: none; transaction value: zero.
6. Review and deploy. Wait for Confirmed and the Registry entry.
7. Ensure automatic watching is enabled or add the Registry contract through Monitoring.
8. Enable the `Ping(address,uint256)` event subscription; keep the worker running.

## Produce real events after deployment

Copy the actual deployed contract address from the Registry, then run:

```powershell
npm run emit:local -- <CONTRACT_ADDRESS> 2
```

Replace the placeholder including angle brackets. The helper only uses localhost:8545,
checks chain ID 31337, and uses an unlocked Hardhat test account. No private key is needed.
It calls the contract twice and mines an extra confirmation block. It never deploys a contract.
Open Monitoring > Events and match the printed transaction hashes and decoded `value` fields.
Do not reset the local chain while the deployment is being monitored.

For an alert, create an enabled Event volume rule for this contract/event (e.g. more than
1 event in a 1-minute UTC window). The alert is evaluated after that window closes on chain.
Use Local Hardhat development tooling to advance/mine the chain beyond the boundary; waiting
for wall clock time without a new block may not close the indexed window. Check Alerts and
notifications as a configured current project recipient.

The contract takes no funds, has no constructor parameters and is for local testing.

For the 1-minute alert rule, run `npm run close-window:local` after the pings. It advances only the local test chain past the next UTC minute and mines confirmation blocks; it does not reset the chain.

# Contract page roadmap

The contract page currently includes Functions, Events, Live, Code and Storage. The proposed additions connect these views so users can monitor a contract, investigate changes and prepare transactions.

## Proposed tabs and implementation order

| Order | Tab | Purpose | Priority |
| --- | --- | --- | --- |
| 1 | Overview | Make contract metadata, deployment details, balances, ownership and recent activity the landing page | High |
| 2 | Watch | Build a personal dashboard of read functions and storage variables | High |
| 3 | Changes | Compare contract state at two blocks or dates | High |
| 4 | Permissions | Inspect roles, administrators and ownership chains | High |
| 5 | Transactions | Browse decoded calls, receipts and traces | High |
| 6 | Upgrades | Compare implementations, source code and storage layouts | Medium |
| Later | Assets | Explore native balances, ERC20 holdings and historical balances | Medium |
| Later | ABI | Search and inspect ABI items, encode calls and decode calldata | Medium |
| Later | Dependencies | Explore an interactive graph of related contracts | Medium |

## Watch

Let users pin read functions and storage variables with a star in Functions or Storage. Save the arguments for each pinned call so users can monitor several accounts side by side.

```text
Watch                                      Refresh ↻   Auto: 30s

┌─────────────────────┬─────────────────────┬─────────────────────┐
│ totalSupply         │ totalAssets         │ paused              │
│ 12,450,000          │ 13,820,000          │ false               │
│ ▁▂▃▃▄▅▆▇            │ ▁▃▂▄▅▆▇█            │ ● Active            │
└─────────────────────┴─────────────────────┴─────────────────────┘

balanceOf(0x1234…abcd)                                  1,250 ETH
allowance(0x1234…abcd, 0x5678…ef01)                     Unlimited
```

- Persist dashboard configuration in localStorage by chain and contract address.
- Batch reads at the same block for each refresh.
- Support manual refresh and configurable automatic refresh intervals.
- Highlight values that changed since the previous refresh.
- Offer historical sparklines using the existing timeline readers.
- Later, support calculated expressions such as `totalAssets / totalSupply`.

## Changes

Use two BlockPicker controls to select blocks or dates. Compare storage variables and parameterless read functions using the existing batch readers.

| Variable | Before | After | Change |
| --- | ---: | ---: | ---: |
| totalSupply | 1,000,000 | 1,250,000 | +25% |
| withdrawalFee | 100 | 150 | +50 |
| paused | false | true | Changed |
| owner | 0x123… | 0x456… | Changed |

Offer a view of events emitted between the selected blocks to help explain configuration changes.

## Permissions

Detect common permission patterns such as Ownable, Ownable2Step, AccessControl, AccessControlEnumerable and TimelockController. Include proxy administrators, Safe owners and signing thresholds where available.

Show an expandable ownership tree using names from the Address Book.

```text
StrataCDO
├── DEFAULT_ADMIN_ROLE
│   └── Governance Timelock
│       ├── Delay: 48 hours
│       └── Proposer: Treasury Safe
│           └── Threshold: 3 of 5
├── PAUSER_ROLE
│   └── Emergency Safe
└── UPDATER_ROLE
    └── Keeper
```

Use the event indexer to discover role holders when the contract cannot enumerate them. Verify current membership on-chain and indicate when the available event history is incomplete.

## Transactions

Use an explorer API or transaction indexer to discover transactions. Reuse TxReceipt, TxTraces and the existing ABI decoder for inspection.

- Filter by function, sender, status and date.
- Show decoded arguments, emitted events and execution traces.
- Offer **Open as intent** to recreate a call with editable arguments.
- Simulate the call against the current contract state.

## Upgrades

For proxy contracts, show the current implementation and a timeline of previous implementations. Link each upgrade to its transaction.

- Compare Solidity sources side by side.
- Highlight added, removed and changed ABI functions.
- Compare storage layouts across implementations.

## Improvements to existing views

| View | Improvements |
| --- | --- |
| Functions and Storage | Star functions and variables to pin them to Watch |
| Functions | Copy encoded calldata or paste calldata to populate arguments |
| Functions | Set a custom `from` address for `eth_call` |
| Functions → Code | Jump from a function to its Solidity definition |
| Timeline | Compare multiple series on one chart and export historical values as CSV |
| Storage | Inspect raw slots and visualize how packed variables share a slot |
| Code | Find references across source files |
| Events | Open the emitting transaction with decoded traces and save frequently used filters |
| Watch | Export and import dashboard configurations |

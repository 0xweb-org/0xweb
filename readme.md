# 0xweb

Explore EVM contracts, read historical state, and prepare transactions for a browser wallet. Use the **web UI** for interactive work, the **CLI** for scripts, the **HTTP API** for applications, or **MCP** for AI clients. You can also install a contract as a typed TypeScript or JavaScript package powered by [dequanto](https://github.com/0xweb-org/dequanto).

[![Website Link](https://img.shields.io/badge/%F0%9F%8C%90-website-green.svg)](https://0xweb.org)
[![Documentation Link](https://img.shields.io/badge/%E2%9D%93-documentation-green.svg)](https://docs.0xweb.org)
[![NPM version](https://badge.fury.io/js/0xweb.svg)](http://badge.fury.io/js/0xweb)
[![CircleCI](https://circleci.com/gh/0xweb-org/0xweb.svg?style=svg)](https://circleci.com/gh/0xweb-org/0xweb)

[Quick start](#quick-start) · [Web UI](#web-ui) · [Wallet signing](#wallet-signing) · [HTTP API](#http-api) · [MCP](#mcp) · [CLI](#cli) · [Contract packages](#contract-packages) · [Configuration](#configuration) · [Development](#development) · [Agent skill](skills/0xweb/SKILL.md)

Each 0xweb release triggers the demo test suites. Click a status badge to view the latest run.

| Demo repository | Test status |
| --- | --- |
|[Demo: Backend](https://github.com/0xweb-org/examples-backend) | [![CircleCI](https://dl.circleci.com/status-badge/img/gh/0xweb-org/examples-backend/tree/master.svg?style=svg)](https://dl.circleci.com/status-badge/redirect/gh/0xweb-org/examples-backend/tree/master) |
|[Demo: Storage](https://github.com/0xweb-org/examples-storage) | [![CircleCI](https://dl.circleci.com/status-badge/img/gh/0xweb-org/examples-storage/tree/master.svg?style=svg)](https://dl.circleci.com/status-badge/redirect/gh/0xweb-org/examples-storage/tree/master) |
|[Demo: Hardhat](https://github.com/0xweb-org/examples-hardhat) | [![CircleCI](https://dl.circleci.com/status-badge/img/gh/0xweb-org/examples-hardhat/tree/master.svg?style=svg)](https://dl.circleci.com/status-badge/redirect/gh/0xweb-org/examples-hardhat/tree/master) |
|[Demo: Price Loader](https://github.com/0xweb-org/examples-price) | [![CircleCI](https://dl.circleci.com/status-badge/img/gh/0xweb-org/examples-price/tree/master.svg?style=svg)](https://dl.circleci.com/status-badge/redirect/gh/0xweb-org/examples-price/tree/master) |

## Quick start

Install a local package for Chainlink’s Ethereum mainnet ETH/USD price feed, then query it by name from the CLI. Start in a project directory with Node.js 24 and npm. You’ll need an Ethereum RPC endpoint and access to a [blockchain explorer](#configuration).

```sh
npm install --global 0xweb
0xweb init
0xweb install 0x5f4ec3df9cbd43714fe2740f5e3616155c5b8419 --name ChainlinkOracleEth --chain eth
0xweb contract read ChainlinkOracleEth decimals --chain eth --json
0xweb contract read ChainlinkOracleEth latestAnswer --chain eth --json
```

`0xweb init` sets up dequanto and TypeScript path aliases. `0xweb install` fetches the contract ABI and available sources, generates a TypeScript binding under `./0xc/eth/ChainlinkOracleEth/`, and registers `ChainlinkOracleEth` in `0xweb.json`.

The two reads return the feed’s decimal precision and its latest answer. Divide the answer by `10 ** decimals` to get the USD price of one ETH. For example, an answer of `250000000000` with `8` decimals means **$2,500.00**.

Start the web UI, HTTP API, and MCP endpoint together from your project directory.

```sh
0xweb server start
```

| To do this | Open or connect to |
| --- | --- |
| Browse installed contracts | [Contracts](http://127.0.0.1:3000/contracts) |
| Open the installed oracle | [Chainlink ETH/USD → Functions → latestAnswer](http://127.0.0.1:3000/c/ChainlinkOracleEth/functions?chain=eth&fn=latestAnswer) |
| Check the running server | [GET /api/version](http://127.0.0.1:3000/api/version) |
| Discover HTTP operations | [OpenAPI document](http://127.0.0.1:3000/api/discovery) |
| Connect an MCP client | `http://127.0.0.1:3000/mcp` |

Keep the process running. Use `0xweb server start --port 3100` to change the port.

> **Run on a trusted machine.** The server can expose project files, configured accounts, and operations that modify state or submit transactions. Restrict network access to the server port. Use a dedicated project directory and review which tools an AI client may call.

### Public server

Run `0xweb server start --public --port 3000` in a dedicated project directory. Open `/` or link directly to pages such as `/contracts`. The server serves only the production HTML, bundled scripts and styles, local fonts and their licenses, logos, and favicon. When running from a source checkout, run `npm run build` first.

The UI uses `/api` on its own host by default. To host the UI and API separately, configure both origins.

- **Cloudflare Pages** — Set the build variable `WEB_API=https://api.0xweb.org` and redeploy with `npm run build-web` or `npm run build`. The generated `index.html` points the browser to `https://api.0xweb.org/api`.
- **API server** — Set `WEB_UI=https://0xweb.org` in the public server's environment and restart it. For an existing PM2 process, run `env WEB_UI=https://0xweb.org pm2 restart 0xweb-api --update-env`. Forward `/api/*` on the API host to the server with the path intact, including `OPTIONS` requests.

Public mode grants browser CORS access to one exact origin, including its scheme and port. With `WEB_UI` unset it grants no cross-origin access. CORS does not authenticate callers.

Public mode disables MCP and account session restoration. It does not expose backend accounts, stored intents, signing, transaction submission, or arbitrary RPC calls. Browser accounts and local intents still work.

`GET /api/discovery` lists the enabled routes. They cover contract reads, verified source, storage, timelines, events, ABI lookup, actions, gas, token prices, bytecode checks, simulation, and traces. Installed contract names, addresses, platforms and ABIs are public.

**RPC URLs are public.** `GET /api/config` returns `public: true`, the configured networks and HTTPS/WSS endpoints, including keys in URL paths or queries. Use a dedicated dequanto configuration with limited browser-facing RPC credentials. Transport headers, account data and explorer keys are omitted. For example, override the Ethereum endpoints in the server's dequanto configuration.

```yaml
web3:
  eth:
    endpoints:
      - url: https://eth.drpc.org
      - url: wss://eth.drpc.org
```

Each process accepts up to 300 command requests per minute and 16 concurrent commands. Event queries, timelines, simulations and traces share a smaller budget of 30 per minute and two concurrent jobs. Capacity limits return HTTP 429. JSON bodies are limited to 256 KB, simulation batches to 10 calls, ABI lookups to 20 contracts, and ordinary event queries to 31 days. App event streams can span the full deployment history. Parsed event pages return at most 200 logs across 1,000 blocks. Apply per-client rate limits at the reverse proxy.

## Web UI

Open `/c/<address-or-name>?chain=eth` to inspect a contract. Use an installed package name or a deployed address.

### Explore a contract

| Tab | What you can do |
| --- | --- |
| **Functions** | Search read and write methods. Select a read without arguments to run it automatically. Choose a block or date, inspect typed results, or plot a timeline using the same inputs. |
| **Events** | Filter by date, event signature, and arguments. Use the activity heatmap to find busy periods, then open a time bucket to inspect the matching logs. |
| **Live** | Subscribe to events over WebSocket. Hover to pause the chart, select a dot to inspect that group, and return to all events to follow the stream again. |
| **Code** | Search verified source files by path and browse highlighted Solidity. For a detected proxy, the header identifies the proxy and the Code tab shows the implementation. |
| **Storage** | Inspect state variables, read a value at a block, and chart its history. Layout discovery needs verified Solidity sources or an installed binding with a storage layout. |
| **Actions** | Choose a compatible action, select a sender, inspect the preview and encoded calls, then add them to a new or existing batch. |
| **Apps** | Open a dashboard matched to the contract ABI. Inspect contract state and prepare actions for review. |

To share a selected function, use `/c/<address>/functions?chain=eth&fn=balanceOf`. For historical reads, choose an RPC provider that serves state at the requested blocks. For **Live**, configure a WebSocket endpoint that accepts subscriptions from your browser origin.

### Prepare and review transactions

1. Open a write method in **Functions** or select an action in **Actions**.
2. Enter the arguments. Pick addresses from the address book and check the amount scale. Action amount fields display the token decimals used for conversion.
3. Choose **Add to batch** and open the saved intent in [Intents](http://127.0.0.1:3000/intents).
4. Review the sender, chain, target, value, and decoded arguments. Run a simulation or inspect the call tree, gas usage, events, and reverts before signing.
5. Connect the wallet from the header and verify the transaction in the wallet.

**Simulation** runs on a local fork and can process pending calls in order. **Traces** show nested calls and their results. Simulation results depend on the fork state and can change before execution.

On supported Chrome installations, **Ask AI** opens a local assistant for contract sources or transaction traces. The browser may need to download the model first. This feature works independently of the MCP server.

### Built-in actions

An action combines one or more contract calls. Open `/c/<addressOrName>/actions` to configure an action, then add its calls to an intent for review. Run `0xweb actions --json` to list all bundled actions by standard.

| Standard | Available actions |
| --- | --- |
| ERC‑20 | Transfer and Allowance. Enter zero to revoke a spender’s allowance. |
| ERC‑4626 | Deposit, Mint, Withdraw, and Redeem. |
| ERC‑7540 | Request Deposit, Request Redeem, Claim Deposit, Claim Redeem, Set Operator, and Revoke Operator. |

For example, **Request Deposit** creates an asset approval followed by a vault request. Claim the deposit separately when it becomes claimable. The request ID field filters pending and claimable previews. Use `0` for vaults that aggregate requests by controller.

The UI matches actions against the contract ABI. It checks asynchronous deposits and redemptions independently. Action reads such as `decimals()` and `balanceOf()` use the browser’s configured RPC. See the [action definitions](data/actions.json) to add another workflow.

### Contract apps

Open `/c/<addressOrName>/apps` or run `0xweb apps --json` to inspect the catalog. Each entry in [data/apps.json](data/apps.json) declares required signatures, references actions by `group.id` and defines its views. A read view displays a contract getter. List views reference a pipe through `$streams.<streamId>.<pipeId>`. Each pipe selects event signatures and groups logs by a decoded parameter. Nested pipes can group again. A leaf supports `first`, `last`, `count`, `list` or an app-specific reducer. Filters apply after reduction. A row action can prefill an input by its reference, for example `"operationId": "$row.id"`. The user can review the form before adding it to an intent.

To add a contract app, declare its ID and requirements in the catalog, implement its component under `src/www/apps/`, and register the component in [ContractApp.mask](src/www/apps/ContractApp.mask). The Apps tab opens the first ABI match and shows a picker when multiple apps match.

The **Timelock** app shows the minimum delay and the latest schedule per operation ID since deployment. Expand a row to inspect the ordered calls, calldata and predecessor. The app reads operation status at the same block that ends the scan. **Blocked** means the delay elapsed but the predecessor has not executed. **Ready** does not check executor permissions or guarantee successful execution.

**Active roles** groups grants and revocations by role and account. Only accounts whose latest event is a grant appear. The app loads all five event signatures together and displays progress until the stream completes. It then processes the full history in the browser and batches the configured `enrich` reads at the final indexed block before showing either list. Browser memory usage scales with the number of matching logs.

App streams resolve the contract deployment via `/api/c/creation/<address>?chain=eth` and stream parsed logs with `from` set to the decimal deployment block and `to` omitted. The indexer selects the latest block once, skipping date lookups. For proxies the scan starts at proxy deployment. Public servers allow full streams for event signatures declared in the app catalog and use a single request for the entire range. Schedule, Schedule batch and Cancel operation prepare intents for review.

## Wallet signing

An **intent** is a transaction or group of transactions prepared for review. A CLI process can request a signature from a browser wallet without storing the wallet’s private key in 0xweb.

Register the wallet address once. Replace `<wallet-address>` with your own address.

```sh
0xweb accounts add --name browser --type intent --address "<wallet-address>"
```

Install WETH and try a transfer with `c read`. Replace `<recipient-address>` with the destination. The `--wad` amount is 0.001 WETH in base units. This dry run uses the registered wallet as the caller and sends no transaction.

```sh
0xweb i 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 --name weth --chain eth
0xweb c read weth transfer --dst "<recipient-address>" --wad 1000000000000000 --account browser
```

To request a **real WETH transfer on Ethereum mainnet**, use `c write` with the same arguments. Verify the recipient and amount before signing.

```sh
0xweb c write weth transfer --dst "<recipient-address>" --wad 1000000000000000 --account browser
```

0xweb starts or reuses the server and opens `/intent/<key>`. Keep the CLI running while you review the request. The transaction hash lets the waiting process start receipt polling. The mined receipt completes the transaction lifecycle.

| Location | Persistence |
| --- | --- |
| Browser | The [address book](http://127.0.0.1:3000/address-book) and intents created in the UI use local storage for that browser origin. |
| Server | CLI-created requests and their results use dequanto’s `.dequanto/tx-intents.json` and `.dequanto/tx-receipts.json` under the application-data directory by default. |

To inspect server-side requests from another terminal, run `0xweb intents list --json` or `0xweb intent "<key>" view --json`.

The Intents page combines both sources and saves edits back to the original store. Use the same hostname and port each time. `localhost` and `127.0.0.1` have separate browser storage.

An EOA submits pending calls one at a time. A group of EOA transactions can partially complete. For Safe and Timelock workflows, configure the account and its operator in the address book. Review the proposed Safe transaction or scheduled operation separately from its eventual execution.

## HTTP API

Use `http://127.0.0.1:3000/api` as the base URL. The server generates an [OpenAPI 3.1.1 document](http://127.0.0.1:3000/api/discovery) from the registered HTTP commands. It describes path parameters, query options, request bodies, defaults, and allowed values. Response schemas are open. Check `/api/version` for the package version.

### Read a contract

With [WETH installed as `weth`](#wallet-signing), call `decimals` by name from the browser console or a Node.js module.

```js
const api = 'http://127.0.0.1:3000/api';
const response = await fetch(`${api}/c/read/weth/decimals?chain=eth`);
if (!response.ok) {
    throw new Error(await response.text());
}
console.log(await response.json()); // 18
```

For methods with inputs, pass `arg0`, `arg1`, and so on in the query string. Use decimal strings for large integers to preserve precision. For POST requests, JSON body values take precedence over query parameters.

### Query historical events

Start with `events-summary` to count activity across a large range. For individual logs, use `events-parsed` with a page limit. This example requests up to 100 transfers or 1,000 scanned blocks, whichever comes first.

```js
const response = await fetch('http://127.0.0.1:3000/api/c/events-parsed/0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        chain: 'eth',
        from: '2025-01-01T00:00:00Z',
        to: '2025-01-01T01:00:00Z',
        event: 'Transfer(address,address,uint256)',
        max: { logs: 100, blocks: 1000 }
    })
});
if (!response.ok) {
    throw new Error(await response.text());
}
const { logs, next } = await response.json();
console.log(logs.length, next);
```

- **Next page** — send the same filters and `max` with `cursor` set to the returned `next` value. Stop when `next` is null.
- **Full range** — omit `max` and `cursor`. A busy contract can return millions of logs.
- **Progress** — set `stream: true` without pagination. Parse each line of the `application/x-ndjson` response separately.
- **Event selection** — use a canonical signature for overloaded events or `*` for all events. Supply an event ABI array in `abi` if you already have it. Use `params` for indexed argument filters.

### Common endpoints

Both `/api/c` and `/api/contract` address the contract commands.

| Method | Path relative to `/api` | Purpose |
| --- | --- | --- |
| GET | `/c/list` | List installed contracts |
| GET | `/c/info/{Address}` | Get contract metadata, proxy implementation, and verified sources |
| GET | `/abi/get?contracts={Address}&chain=eth` | Get ABIs keyed by address |
| GET | `/c/timeline/{NameOrAddress}/{MethodOrAbi}` | Sample a read over `from`, `to`, and `interval` |
| GET | `/c/vars/{NameOrAddress}` | List storage variables |
| GET | `/c/var/{NameOrAddress}/{Accessor}` | Read a storage variable |
| POST | `/hardhat/simulate` or `/hardhat/trace` | Inspect a call using `chain`, `from`, `to`, `data`, and optional `value` |
| GET | `/abi/standards` | List OpenZeppelin ABI IDs, names and descriptions |
| GET | `/abi/standard/ERC4626` | Get a standard and its full ABI by case-insensitive ID |
| GET | `/apps` | List contract apps with resolved actions and views |
| GET | `/actions` | List action groups |
| GET | `/intents/list` or `/intent/{key}/view` | Inspect server-side intents |
| POST | `/intent/{key}/submit` | Record a submission, transaction hash, or mined receipt |

## MCP

The same server exposes the **Model Context Protocol** over HTTP at `http://127.0.0.1:3000/mcp`. Start `0xweb server start` first. Choose an HTTP connection in your MCP client and enter that URL. For clients that use an `mcpServers` configuration with a `url` field, the entry looks like this.

```json
{
  "mcpServers": {
    "0xweb": {
      "url": "http://127.0.0.1:3000/mcp"
    }
  }
}
```

Try asking your client to **read WETH decimals on Ethereum using `contract_read` and report the raw result**. For a first connection, enable only the inspection tools you need. The server also exposes tools that can write contracts, sign or send transactions, and change account or intent state.

| Task | Example tool names |
| --- | --- |
| Discover contracts | `contract_list`, `contract_info`, `abi_get` |
| Inspect state | `contract_read`, `contract_timeline`, `contract_vars`, `contract_var` |
| Analyze events | `contract_events-summary`, `contract_events-parsed` |
| Inspect transactions | `tx_view`, `gas_estimate`, `hardhat_simulate`, `hardhat_trace` |
| Review requests | `apps`, `actions`, `intents_list`, `intent_view` |

To test the connection without making a blockchain request, call `actions` with an empty arguments object. It returns the action groups bundled with the server.

### MCP request and result

Use `tools/list` to discover the exact tool names, argument casing, and required fields. The MCP and HTTP command sets differ. Here is the WETH read as a JSON-RPC message after initialization.

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "contract_read",
    "arguments": {
      "chain": "eth",
      "NameOrAddress": "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
      "MethodOrAbi": "function decimals() view returns (uint8)"
    }
  }
}
```

The response includes `result.structuredContent` with `{ "result": 18 }` and a text representation in `result.content`. Objects appear directly in `structuredContent`. Scalars and arrays use the `result` wrapper. Check both JSON-RPC errors and tool results with `isError: true`.

For a custom client, POST JSON-RPC messages to `/mcp` with `Content-Type: application/json` and `Accept: application/json, text/event-stream`. Send `initialize`, then `notifications/initialized`, then `tools/list` or `tools/call`. The endpoint accepts local Host and Origin values and returns JSON for requests. Opening the endpoint in a browser sends GET and returns 405.

For agents that use shell commands, see the [portable 0xweb skill](skills/0xweb/SKILL.md) and its [task index](skills/0xweb/INDEX.md). Keep the complete skill directory together.

## CLI

Use `0xweb --help` to list commands and `0xweb contract read --help` for a specific operation. The alias `c` is short for `contract`. In scripts, use `--json` on supported commands and check the exit code before parsing stdout.

### Inspect without installing

```sh
0xweb contract info 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 --chain eth --json
0xweb contract vars 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 --chain eth --json
0xweb contract info ./Contract.sol --chain hardhat --json
```

For deployed addresses, `contract info` uses the blockchain explorer and returns metadata, ABI, and available sources without generating a wrapper. Local Solidity, ABI, and artifact inputs also return generated binding contents. Neither mode installs files or updates the package registry. Explorer caches and compiler artifacts may still be written.

### Browse standard ABIs

```sh
0xweb abi standards
0xweb abi standard ERC4626 --json
```

The list includes IDs, names and short descriptions. Look up an ID in any letter case to get its full ABI. Both commands work offline.

To refresh the bundled list, update [the descriptions](data/standards-metas.json) and run `npm run build-standard-abis`. The builder copies each ABI from `dequanto/src/prebuilt/openzeppelin` into `data/standards-abis.json` unchanged.

### Read history and export logs

```sh
0xweb contract timeline 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 "function totalSupply() view returns (uint256)" --chain eth --from 2025-01-01T00:00:00Z --to 2025-01-08T00:00:00Z --interval 6h --json
0xweb contract events-parsed 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 --chain eth --from 2025-01-01T00:00:00Z --to 2025-01-01T01:00:00Z --event "Transfer(address,address,uint256)" --output transfers.csv
```

Timelines accept block numbers or ISO dates and return up to 240 points. Use `--timestamp-sample-every 1` for exact block timestamps. Use `contract var-timeline` with a storage accessor in place of the function to sample contract storage.

The CLI exports the full requested event range. Use a `.json` output filename for JSON. For other tasks, see the [command overview](https://docs.0xweb.org/cli/commands-overview).

```sh
0xweb block get latest --chain eth
0xweb token price WETH --chain eth --json
0xweb gas price --chain eth
0xweb hardhat trace-tx "<transaction-hash>" --chain eth
```

## Contract packages

The [quick start](#quick-start) generates a typed binding for the Chainlink ETH/USD feed. Use it to read and scale the price in TypeScript. For projects that also need Hardhat, use `0xweb init --hardhat` during setup.

```ts
import { ChainlinkOracleEth } from '0xc/eth/ChainlinkOracleEth/ChainlinkOracleEth';
import { Config } from 'dequanto/config/Config';
import { $bigint } from 'dequanto/utils/$bigint';

await Config.fetch();
const oracle = new ChainlinkOracleEth();
const [answer, decimals] = await Promise.all([oracle.latestAnswer(), oracle.decimals()]);
console.log('ETH/USD', $bigint.toEther(answer, decimals));
```

### Installation options

```sh
0xweb install ./Contract.sol --name Contract --chain hardhat --save false --json
0xweb install ./artifacts/Contract.json --name Contract --chain eth --json
0xweb install 0x0000000000000000000000000000000000000001 --source ./Contract.sol --name Contract --chain hardhat --json
```

| Option | Behavior |
| --- | --- |
| `--name`, `--chain` | Supply both for unattended installation. A chain-prefixed address such as `eth:0x…` also supplies the chain. An explicit chain must match the prefix. |
| `--source`, `--contract-name` | Pair a deployed address with a local Solidity or JSON file. Select a contract explicitly when a source contains multiple contracts. |
| `--implementation` | Specify a proxy implementation when automatic resolution is insufficient. |
| `--target` | Choose `ts`, `js`, `mjs`, or `cjs`. JavaScript targets include declarations. The default comes from `settings.generate.target` and falls back to `ts`. |
| `--output`, `--global` | Change the output root or use the application-data `.dequanto` directory for both files and registry. Global installation overrides the output root. |
| `--save false` | Return generated contents without writing bindings or updating the registry. Use with `--json` for scripts. |
| `--save-abi false`, `--save-sources false` | Skip those file writes while retaining the descriptors. |
| `--include-content` | Include file contents in the result even when saving. |

Local installation writes under `./0xc/<chain>/<name>/` and updates `0xweb.json`. Colons in chain directory names become underscores. Existing generated files and matching registry entries can be overwritten without a prompt.

The JSON result includes `platform`, `address`, `name`, `main`, and `files`. File inputs have a null address. A distinct proxy implementation appears in `implementation` when resolved. File kinds include `binding`, `declaration`, `abi`, and `source`. Each descriptor’s `written` flag refers to the current invocation.

[Generated bindings](https://github.com/0xweb-org/0xweb-sample)

## Configuration

```sh
0xweb config --view
0xweb config --edit --local
0xweb config --edit --global
```

Configure HTTP RPC endpoints for reads, WebSocket endpoints for subscriptions, and explorer credentials for verified ABIs and sources. To override RPC for one command, append `--endpoint "https://your-rpc.example"`. Use `--global` when you want the server to use your global configuration.

| Symptom | What to check |
| --- | --- |
| A read works at latest but fails for an older block | Check the provider’s historical state coverage. |
| A contract has no verified code | Check the chain, explorer configuration, and implementation address. A read with a complete ABI signature can still work. |
| Live events are unavailable | Check WebSocket support, `eth_subscribe`, and the provider’s allowed browser origins. |
| Browser reads still use old settings | The UI caches configuration in local storage. Remove only `0xweb/config` for this origin and reload. Clearing all site data also removes local intents and accounts. |
| MCP returns 403 or 406 | Use the local server URL and check the Host, Origin, and Accept headers. |

## Development

The publish workflow uses Node.js 24. From a checkout with the dequanto submodule, run the development server to use the current UI sources.

```sh
git submodule update --init --recursive
npm ci
npm run server-dev
```

The development server uses `index.dev.html` and global configuration. Open [DevBook](http://127.0.0.1:3000/devbook) to inspect components, actions, trace examples, and time series.

```sh
npm run build
npm run build-web
npm test
npm run test:ui -- apps actions contract-writer
```

Run `npm run test:ui` without suite names for the full browser suite. The runner starts a test server and Chrome with a temporary profile.

## License

MIT

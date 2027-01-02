import di from 'a-di';
import { ICommand } from '../ICommand';
import { ContractService } from '@core/services/ContractService';
import { $console } from '@core/utils/$console';
import { Parameters } from '@core/utils/Parameters';
import { $require } from '@dequanto/utils/$require';
import { ExplorerContract } from '@core/services/ExplorerContract';
import { $is } from '@dequanto/utils/$is';
import { CInstall } from './CInstall';
import { ContractCreationResolver } from '@dequanto/contracts/ContractCreationResolver';
import { ContractEventsService } from '@core/services/ContractEventsService';

export function CContract() {
    const getContractInfo: ICommand['process'] = (args, params, app) => CInstall().process(args, {
        ...params,
        save: false,
        includeContent: true,
        global: false,
    }, app);

    const variableArgs: ICommand['arguments'] = [
        { name: 'NameOrAddress', description: 'Contract address or installed contract name', required: true },
        { name: 'Accessor', description: 'State variable path, e.g. users[5].balance', required: true },
    ];
    const timelineParams: ICommand['params'] = {
        '--from': { description: 'Starting block number or ISO date', required: true },
        '--to': { description: 'Ending block number, ISO date, or latest', default: 'latest' },
        '--step, --interval': { description: 'Positive interval in seconds or duration such as 2h or 1d', required: true },
        '--timestamp-sample-every': { description: 'Load a timestamp every N points; 1 loads exact timestamps', type: 'number' },
    };

    const eventParams: ICommand['params'] = {
        ...Parameters.chain(),
        '--from': { description: 'Inclusive ISO start date', required: true },
        '--to': { description: 'Inclusive ISO end date', required: true },
        '--cursor': { description: 'Opaque next cursor from a previous response' }
    };
    return <ICommand>{
        command: 'c, contract',

        description: [
            `Interact with contracts`
        ],

        subcommands: [
            {
                command: 'events',
                description: ['Load a bounded, newest-first window of raw contract events with an opaque older-events cursor'],
                api: { method: 'get' },
                arguments: [{ name: 'Address', required: true, description: 'Contract address' }],
                params: {
                    ...eventParams,
                    '--topics': { description: 'JSON array of event topics and null wildcards' }
                },
                async process(args, params, app) {
                    return di.resolve(ContractEventsService, app).load(args[0], params);
                }
            },
            {
                command: 'events-summary',
                description: ['Count contract events by signature and time interval across the requested range'],
                api: { method: 'post' },
                arguments: [{ name: 'Address', required: true, description: 'Contract address' }],
                params: {
                    ...Parameters.chain({ required: false }),
                    '--from': eventParams['--from'],
                    '--to': eventParams['--to'],
                    '--event': { description: 'Canonical event signature or *', default: '*' },
                    '--abi': { description: 'JSON array of event ABI items' },
                    '--params': { description: 'Decoded indexed argument filters' },
                    '--values': { type: 'object', description: 'Non-indexed argument filters keyed by input position' },
                    '--interval': { description: 'auto or a duration such as 10m, 1h, 1d, 1w (max 500 buckets)', default: 'auto' },
                    '--stream': { type: 'boolean', description: 'Stream cumulative counts as NDJSON' }
                },
                async process(args, params, app, command, signal) {
                    const service = di.resolve(ContractEventsService, app);
                    const stream = service.summary(args[0], params, signal);
                    if (params.stream) {
                        return stream;
                    }
                    for await (const chunk of stream) {
                        if (chunk.type === 'completed') {
                            if (app.env !== 'api' && !$console.isJsonOnly()) {
                                $console.json(chunk.summary);
                            }
                            return chunk.summary;
                        }
                    }
                }
            },
            {
                command: 'events-parsed',
                description: ['Load the entire date range of decoded events by signature or * for all events, including unknown logs'],
                api: { method: 'post' },
                arguments: [{ name: 'Address', required: true, description: 'Contract address' }],
                params: {
                    ...eventParams,
                    '--from': { required: true, description: 'Inclusive ISO start date, or a decimal start block for an open-ended stream' },
                    '--to': { description: 'Inclusive ISO end date. Omit when streaming from a block through the latest block.' },
                    ...Parameters.chain({ required: false }),
                    '--event': { description: 'Canonical event signature or *. Streams also accept an array of signatures in the POST body', default: '*' },
                    '--stream': { type: 'boolean', description: 'Stream the entire date range as NDJSON with progress (HTTP or CLI)' },
                    '--max': { type: 'object', description: 'API only. Optional page limits { blocks?: number, logs?: number }. Stop at the first limit reached, newest first.' },
                    '--json': { description: 'Print the complete result as JSON on the CLI' },
                    '-o, --output': { description: 'CLI output file (.json or .csv), or std for stdout' },
                    '--format': { description: 'CLI export format. Defaults to the output extension or JSON', oneOf: ['csv', 'json'] },
                    '--params': { description: 'JSON dictionary of decoded indexed arguments' },
                    '--abi': { description: 'JSON array of event ABI items. Defaults to the installed contract or explorer ABI.' },
                },
                async process(args, params, app, command, signal) {
                    const service = di.resolve(ContractEventsService, app);
                    const api = app.env === 'api';
                    $require.True(api || params.max == null && !params.cursor, 'max and cursor are API-only options');
                    $require.True(!api && !params.stream || params.output == null && params.format == null, 'File and format options require a non-streaming CLI command');
                    if (params.stream) {
                        return service.loadParsedStream(args[0], params, signal);
                    }
                    $require.notNull(params.to, 'Provide --to for a non-streaming event query');
                    if (api) {
                        return service.loadParsed(args[0], params, signal);
                    }
                    return service.exportParsed(args[0], params);
                }
            },
            {
                command: 'creation',
                description: ['Get the contract deployment block, timestamp in seconds and transaction hash'],
                api: { method: 'get' },
                arguments: [{ name: 'Address', required: true, description: 'Deployed contract address' }],
                params: Parameters.chain({ required: false }),
                async process(args, params, app) {
                    const address = $require.Address(args[0], 'Provide a contract address');
                    const { client, explorer } = app.chain;
                    const creation = await new ContractCreationResolver(client, explorer).getInfo(address);
                    $console.result(creation);
                    return creation;
                }
            },
            {
                command: 'info',
                api: {
                    method: 'get',
                    description: ['Get explorer metadata and verified source files for a deployed contract'],
                    arguments: [{ name: 'Address', required: true, description: 'Deployed contract address' }],
                    params: Parameters.chain({ required: false }),
                    prepare(args, params) {
                        $require.Address(args[0], 'Provide a contract address');
                        $require.True(params.source == null, 'Local sources are unavailable over HTTP');
                        params.chain ??= params.c ?? 'eth';
                    },
                    async process(args, params, app) {
                        const { abi, ...info } = await ExplorerContract.info(app.chain, args[0]);
                        return info;
                    }
                },
                description: [
                    'Return explorer metadata, ABI and sources for an address. Local inputs also include generated bindings',
                    'No files or package metadata are installed.',
                    'Example: 0xweb contract info ./Contract.sol --chain hardhat --json',
                ],
                arguments: [
                    {
                        name: 'AddressOrPath',
                        description: 'Contract address, chain:address, or local Solidity, ABI JSON, or artifact JSON file',
                        required: true,
                    }
                ],
                params: {
                    ...Parameters.chain(),
                    '-n, --name': {
                        description: 'Name for the generated binding in the result. Default: Contract',
                        default: 'Contract',
                    },
                    '--source': {
                        description: 'Local Solidity, ABI JSON, or artifact JSON file to use with a contract address',
                    },
                    '--contract-name': {
                        description: 'Contract name to extract from a Solidity source containing multiple contracts',
                    },
                    '--imp, --implementation': {
                        description: 'Implementation address. Standard proxy implementations are detected automatically',
                    },
                    '--target': {
                        description: 'Binding target: ts, js, mjs, or cjs. Default: settings.generate.target, then ts',
                        oneOf: ['ts', 'js', 'mjs', 'cjs'],
                    },
                    '--json': {
                        description: 'Print contract metadata and generated file descriptors with contents as JSON. All files have written: false',
                    },
                },
                async prepare(args, params) {
                    params.name ??= params.n ?? 'Contract';
                    await CInstall().prepare(args, params);
                },
                async process(args, params, app) {
                    let result;
                    if ($is.Address(args[0]) && !params.source) {
                        const { abi, ...info } = await ExplorerContract.info(app.chain, args[0], params.implementation);
                        const name = params.name ?? 'Contract';
                        result = {
                            ...info, name,
                            files: [...info.files, { kind: 'abi', path: name + '.json', written: false, content: JSON.stringify(abi) }]
                        };
                    } else {
                        result = await getContractInfo(args, params, app);
                    }

                    if (!$console.isJsonOnly()) {
                        $console.json(result);
                    }
                    return result;
                },
            },
            {
                command: 'list',
                description: ['List installed contracts'],
                arguments: [],
                params: {
                    ...Parameters.chain({ required: false }),
                    '--json': {
                        description: 'Print the array of installed contracts as JSON to stdout'
                    },
                },
                api: {},
                async process(args, params, app) {

                    let service = di.resolve(ContractService, app);
                    let pkgs = await service.printList(params);
                    return pkgs;
                }
            },
            {
                command: 'abi',
                description: ['List the read and write methods available on a contract'],
                arguments: [
                    {
                        name: 'NameOrAddress',
                        description: 'Name of an installed contract',
                        required: true
                    }
                ],
                params: {
                    ...Parameters.chain({ required: false }),
                    '--json': {
                        description: 'Print the ABI items as a JSON array to stdout'
                    },
                },
                api: {},
                async process(args, params, app) {
                    let [ name ] = args;

                    let service = di.resolve(ContractService, app);
                    let { abi, pkg } = await service.abi(name);

                    if (!$console.isJsonOnly()) {
                        let mix = await service.formatAbi(pkg, abi);
                        $console.result(mix);
                    }
                    return abi;
                }
            },
            {
                command: 'read',
                mcp: {
                    // Allows ABI inputs as additional properties, using parameter names or argN keys
                    additionalProperties: true
                },
                description: ['Read from a contract. Supply method arguments as CLI flags or enter them when prompted'],
                arguments: [
                    {
                        name: 'NameOrAddress',
                        description: 'Contract address or name of an installed contract',
                        required: true
                    },
                    {
                        name: 'MethodOrAbi',
                        description: 'Method name or ABI signature',
                        required: true
                    },
                ],
                params: {
                    '-c, --chain': {
                        description: `Chain to use. Default: the installed contract's chain`
                    },
                    '--json': {
                        description: 'Print the contract read result as JSON to stdout'
                    },
                    '-b, --block': {
                        description: 'Block number to read from. Historical reads require an archive node. Default: latest'
                    },
                    '--address': {
                        type: 'address',
                        description: `Override the contract address`
                    },
                    '--account': {
                        description: `Account to use as the caller`
                    },
                    '--abi': {
                        description: `ABI string to parse`
                    },
                },
                api: {},
                async process(args, params, app) {
                    let [ nameOrAddress , method] = args;
                    let service = di.resolve(ContractService, app);
                    return await service.call(nameOrAddress, method, params, 'read');
                }
            },
            {
                command: 'timeline',
                mcp: { additionalProperties: true },
                description: [
                    'Read a contract function over a historical block or date range. Historical state requires an archive RPC.',
                    'Both endpoints are included. Interval spacing uses average block time; maximum 240 points.',
                    'Timestamps are sampled/interpolated by default; use --timestamp-sample-every 1 for exact timestamps.',
                    'Supply ABI arguments by name or argN, just as for contract read.',
                ],
                example: '0xweb contract timeline USDC totalSupply --from 2026-12-01T00:00:00Z --to 2026-12-08T00:00:00Z --interval 2h --json',
                arguments: [
                    { name: 'NameOrAddress', description: 'Contract address or installed contract name', required: true },
                    { name: 'MethodOrAbi', description: 'Read function name or full ABI signature', required: true },
                ],
                params: {
                    '-c, --chain': { description: "Chain to use. Defaults to the installed contract's chain" },
                    ...timelineParams,
                    '--address': { description: 'Override the contract address', type: 'address' },
                    '--account': { description: 'Account name or address to use as the caller' },
                    '--abi': { description: 'Explicit function ABI, including read mutability and outputs' },
                    '--json': { description: 'Print timeline points as JSON' },
                },
                api: {},
                async process(args, params, app) {
                    return di.resolve(ContractService, app).timeline(args[0], args[1], params);
                }
            },
            {
                command: 'write',
                mcp: { additionalProperties: true },
                description: ['Send a contract transaction. Supply method arguments as CLI flags or enter them when prompted'],
                arguments: [
                    {
                        name: 'NameOrAddress',
                        description: 'Name of an installed contract',
                        required: true
                    },
                    {
                        name: 'MethodOrAbi',
                        description: 'Method name or ABI, e.g. "approve(address spender, uint256 amount)"',
                        required: true
                    },
                ],
                params: {
                    '-c, --chain': {
                        description: `Chain to use. Default: the installed contract's chain`
                    },
                    '--json': {
                        description: 'Print the transaction receipt as JSON to stdout'
                    },
                    ...Parameters.account(),
                    ...Parameters.pin(),
                    '--nonce': {
                        description: 'Override the transaction nonce',
                        type: 'number'
                    },
                    '--safe-transport': {
                        description: `File path for manually collected multisig signatures. Default: Gnosis Safe Service`,
                    },
                    '--abi': {
                        description: `ABI string to parse`
                    },
                },
                async process(args, params, app) {
                    let [name, method] = args;
                    let service = di.resolve(ContractService, app);
                    return await service.call(name, method, params, 'write');
                },
                api: {
                    method: 'post',
                    async process(args, params, app) {
                        let [name, method] = args;
                        let service = di.resolve(ContractService, app);
                        return await service.call(name, method, params, 'write');
                    },
                }
            },
            {
                command: 'simulate',
                mcp: { additionalProperties: true },
                description: ['Simulate a contract transaction on a local in-memory fork'],
                arguments: [
                    {
                        name: 'NameOrAddress',
                        description: 'Name of an installed contract',
                        required: true
                    },
                    {
                        name: 'MethodOrAbi',
                        description: 'Method name or ABI, e.g. "approve(address spender, uint256 amount)"',
                        required: true
                    },
                ],
                params: {
                    '-c, --chain': {
                        description: `Chain to fork`
                    },
                    '--json': {
                        description: 'Print the transaction receipt as JSON to stdout'
                    },
                    ...Parameters.account(),
                    '--abi': {
                        description: `ABI string to parse`
                    },
                },
                api: {},
                async process(args, params, app) {
                    let [name, method] = args;
                    let service = di.resolve(ContractService, app);
                    return await service.simulate(name, method, params);
                },
            },
            {
                command: 'calldata',
                mcp: { additionalProperties: true },
                description: ['Encode transaction calldata. Supply method arguments as CLI flags or enter them when prompted'],
                arguments: [
                    {
                        name: 'NameOrAddress',
                        description: 'Contract address or name of an installed contract',
                        required: true
                    },
                    {
                        name: "MethodOrAbi",
                        description: 'Method name or ABI, e.g. "approve(address spender, uint256 amount)"',
                        required: true
                    }
                ],
                params: {
                    ...Parameters.chain({ required: false }),
                    '--json': {
                        description: 'Print the transaction data object as JSON to stdout'
                    },
                    '--abi': {
                        description: 'ABI string (useful for API requests)',
                    }
                },
                api: {},
                async process(args, params, app) {
                    let [name, method] = args;
                    let service = di.resolve(ContractService, app);
                    let data = await service.calldata(name, method, params);
                    return data;
                }
            },
            {
                command: 'calldata-parse',
                description: [ 'Decode hex calldata using the contract ABI' ],
                arguments: [
                    {
                        name: 'NameOrAddress',
                        description: 'Contract address or name of an installed contract',
                        required: true
                    },
                    {
                        name: 'calldata',
                        query: true,
                        fallback: 'calldata',
                        description: 'Calldata as a hex string',
                        required: true
                    },
                ],
                params: {
                    ...Parameters.chain({ required: false }),
                    '--json': {
                        description: 'Print the decoded method and arguments as JSON to stdout'
                    },
                    '--calldata': {
                        description: 'Calldata to decode. Can also be supplied directly after the contract name'
                    }
                },
                api: {},
                async process(args, params, app) {
                    let [ name, calldata ] = args;
                    if (params.calldata) {
                        calldata = params.calldata;
                    }
                    $require.Hex(calldata, `Calldata must be a hex string`);
                    let service = di.resolve(ContractService, app);
                    let json = await service.calldataParse(name, calldata);
                    return json;
                },
            },
            {
                command: 'logs',
                mcp: { additionalProperties: true },
                api: { method: 'get' },
                description: [ 'Fetch event logs for a contract' ],
                arguments: [
                    {
                        name: 'NameOrAddress',
                        description: 'Name of an installed contract',
                        required: true
                    },
                    {
                        name: 'EventName',
                        description: 'Event name from the contract ABI',
                        required: true
                    }
                ],
                params: {
                    '-c, --chain': {
                        description: `Chain to use. Default: the installed contract's chain`
                    },
                    '--json': {
                        description: 'Print the full logs array as JSON to stdout; CSV format is returned as a JSON string'
                    },
                    '-o, --output': {
                        description: `Output file for event logs, or "std" for stdout. Default: std`
                    },
                    '--format': {
                        description: `Output format: csv or json`,
                        oneOf: [ 'csv', 'json' ]
                    },
                },
                async process(args, params, app) {
                    let [ name, eventName ] = args;
                    let service = di.resolve(ContractService, app);
                    return await service.logs(name, eventName, params);
                }
            },
            {
                command: 'dump',
                api: { method: 'get' },
                description: [ `Save contract storage as raw slot values in CSV and as a JSON model` ],
                arguments: [
                    {
                        name: 'NameOrAddress',
                        description: 'Contract address or name of an installed contract',
                        required: true
                    }
                ],
                params: {
                    ...Parameters.chain({ required: false }),
                    '--json': {
                        description: 'Print the storage model or generated file paths as JSON to stdout'
                    },
                    '--output': {
                        description: 'Output path without an extension; creates .csv and .json files. Use "std" for terminal output only'
                    },
                    '--sources': {
                        description: 'Solidity file or source directory. Defaults to installed sources or the blockchain explorer'
                    },
                    '--contract-name': {
                        description: 'Contract to select from the Solidity sources'
                    },
                    '--imp, --implementation': {
                        description: 'Implementation address',
                        type: 'address'
                    },
                    '--fields': {
                        description: 'Comma-separated state variables to include'
                    },
                },
                async process(args, params, app) {
                    let [ name ] = args;
                    let service = di.resolve(ContractService, app);
                    return await service.dump(name, params);
                }
            },
            {
                command: 'dump-restore',
                api: { method: 'post' },
                description: [ `Restore contract storage from a JSON or CSV dump on a Hardhat development network` ],
                arguments: [
                    {
                        name: 'NameOrAddress',
                        description: 'Contract address or name of an installed contract',
                        required: true
                    }
                ],
                params: {
                    ...Parameters.chain({ required: false }),
                    '--json': {
                        description: 'Print the restore success result as JSON to stdout'
                    },
                    '-f, --file': {
                        description: 'Input .csv or .json file',
                        required: true,
                        validate: value => $require.True(/\.(csv|json)$/i.test(value ?? ''), 'Provide --file with a .csv or .json extension')
                    },
                    '--sources': {
                        description: 'Solidity file or source directory. Defaults to installed sources or the blockchain explorer'
                    },
                    '--contract-name': {
                        description: 'Contract to select from the Solidity sources'
                    },
                    '--imp, --implementation': {
                        description: 'Implementation address',
                        type: 'address'
                    },
                    '--fields': {
                        description: 'Comma-separated state variables to include'
                    },
                },
                async process(args, params, app) {
                    let [ name ] = args;
                    let service = di.resolve(ContractService, app);
                    return await service.dumpRestore(name, params);
                }
            },
            {
                command: 'slot',
                description: [ `Read contract storage slots` ],
                arguments: [
                    {
                        name: 'NameOrAddress',
                        description: 'Contract address or name of an installed contract',
                        required: true
                    },
                    {
                        name: 'SlotOrRange',
                        description: 'Storage slot or range, e.g. 0-50',
                        required: true
                    }
                ],
                params: {
                    ...Parameters.chain(),
                    '--json': {
                        description: 'Print the slot value or array of slot values as JSON to stdout'
                    },
                },
                api: {},
                async process(args, params, app) {
                    let [ nameOrAddress, location ] = args;
                    let service = di.resolve(ContractService, app);
                    return await service.slot(nameOrAddress, location);
                }
            },
            {
                command: 'var',
                description: [ `Read a contract state variable` ],
                arguments: variableArgs,
                params: {
                    ...Parameters.chain({ required: false }),
                    '--json': {
                        description: 'Print the state variable value as JSON to stdout'
                    },
                    '--block': { description: 'Block number, ISO date, or latest' },
                    '--slot': {
                        description: 'Override the storage slot for this variable',
                        type: 'string'
                    },
                    '--type': {
                        description: 'Override the type of this variable',
                        type: 'string'
                    },
                },
                api: {},
                async process(args, params, app) {
                    let [ nameOrAddress, selector ] = args;
                    let service = di.resolve(ContractService, app);
                    let value = await service.varLoad(nameOrAddress, selector, {
                        block: params.block,
                        slot: params.slot,
                        type: params.type,
                        offset: params.offset,
                    });
                    return value;
                }
            },
            {
                command: 'var-timeline',
                description: ['Read a storage variable at up to 240 historical blocks using batched RPC. Historical state requires an archive RPC.'],
                example: '0xweb contract var-timeline WETH name --chain eth --from 20000000 --to 20001000 --interval 1h --json',
                arguments: variableArgs,
                params: {
                    ...Parameters.chain({ required: false }),
                    ...timelineParams,
                    '--json': { description: 'Print timeline points as JSON' },
                },
                api: {},
                async process([name, path], params, app) {
                    return di.resolve(ContractService, app).varTimeline(name, path, params);
                }
            },
            {
                command: 'var-set',
                api: { method: 'post' },
                description: [ `Set a contract state variable. Hardhat networks only` ],
                arguments: [
                    {
                        name: 'NameOrAddress',
                        description: 'Contract address or name of an installed contract',
                        required: true
                    },
                    {
                        name: 'Accessor',
                        description: 'State variable path, e.g. users[5].balance',
                        required: true
                    },
                    {
                        name: 'Value',
                        description: 'Value',
                        required: true
                    },
                ],
                params: {
                    ...Parameters.chain({ required: false }),
                    '--json': {
                        description: 'Print the updated state variable value as JSON to stdout'
                    },
                },
                async process(args, params, app) {
                    let [ nameOrAddress, selector, value ] = args;
                    let service = di.resolve(ContractService, app);
                    return await service.varSet(nameOrAddress, selector, value, {
                        type: params.type,
                    });
                }
            },
            {
                command: 'vars',
                description: [ `List contract state variables` ],
                arguments: [
                    {
                        name: 'NameOrAddress',
                        description: 'Contract address or name of an installed contract',
                        required: true
                    },
                ],
                params: {
                    ...Parameters.chain({ required: false }),
                    '--json': {
                        description: 'Print the storage variable layout as a JSON array to stdout'
                    },
                },
                api: {},
                async process(args, params, app) {
                    let [ nameOrAddress ] = args;
                    let service = di.resolve(ContractService, app);
                    return await service.varList(nameOrAddress);
                }
            },
            {
                command: 'watch',
                mcp: false,
                description: [ `Monitor contract logs` ],
                arguments: [
                    {
                        name: 'NameOrAddress',
                        description: 'Name of an installed contract',
                        required: true
                    },
                ],
                params: {
                    ...Parameters.chain(),
                    '-e, --event': {
                        description: 'Event name, or "*" for all events',
                        required: false
                    },
                    '-t, --tx': {
                        description: 'Method name, or "*" for all methods',
                    },
                },
                async process(args, params, app) {
                    let [ nameOrAddress ] = args;
                    let service = di.resolve(ContractService, app);
                    await service.watchLog(nameOrAddress, params);
                    // never exit
                    await new Promise(() => {});
                }
            },
        ],

        async process(args: string[], params: IInstallParams) {

        }
    };
}

interface IInstallParams {
    name: string
    implementation: string
    chain: string
    output: string
}

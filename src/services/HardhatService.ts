import { Directory, File } from 'atma-io';
import { PackageService } from './PackageService';
import { IPlatformTools } from '@dequanto/chains/PlatformFactory';
import { HardhatProvider } from '@dequanto/hardhat/HardhatProvider';
import { $require } from '@dequanto/utils/$require';
import { ChainAccountService } from '@dequanto/ChainAccountService';
import { Deployments } from '@dequanto/contracts/deploy/Deployments';
import { ContractBase } from '@dequanto/contracts/ContractBase';
import { TEth } from '@dequanto/models/TEth';
import { $abiInput } from '@core/utils/$abiInput';
import { $path } from '@dequanto/utils/$path';
import { App } from '@core/app/App';
import { TxDataBuilder } from '@dequanto/txs/TxDataBuilder';
import { TxWriter } from '@dequanto/txs/TxWriter';
import { TxLogParser } from '@dequanto/txs/receipt/TxLogParser';
import { $promise } from '@dequanto/utils/$promise';
import { Web3ClientFactory } from '@dequanto/clients/Web3ClientFactory';
import { $traces } from '@dequanto/utils/$traces';
import type { TClientDebugTraces } from '@dequanto/clients/debug/ClientDebugMethods';

export class HardhatService {
    // HardhatProvider uses shared in-process state. Keep resets, snapshots and execution together.
    private static simulationQueue: Promise<unknown> = Promise.resolve();

    async traceTx(hash: string, params: { chain?: string | number } = {}): Promise<$traces.TTraceResult> {
        $require.TxHash(hash, 'Invalid transaction hash');
        const client = await Web3ClientFactory.getAsync(params.chain ?? this.chain?.client.network ?? 'eth');
        return $traces.loadTransaction(client, { hash: hash as TEth.Hex, color: false, shortAddress: false });
    }

    async trace(params: {
        from: string
        to: string
        data: string
        value?: string | number | bigint
        block?: number
        chain?: string | number
    }): Promise<$traces.TTraceResult> {
        const from = $require.Address(params.from, 'Invalid sender');
        const to = $require.Address(params.to, 'Invalid target');
        $require.True(typeof params.data === 'string' && /^0x(?:[\da-f]{2})*$/i.test(params.data), 'Data must be a hex-encoded byte string');
        const data = params.data as TEth.Hex;
        const value = BigInt(params.value ?? 0);
        $require.True(value >= 0n, 'Value must be non-negative');
        if (params.block != null) {
            $require.True(Number.isSafeInteger(params.block) && params.block >= 0, 'Block must be a non-negative safe integer');
        }

        const client = await Web3ClientFactory.getAsync(params.chain ?? this.chain?.client.network ?? 'eth');
        const tx = { from, to, data, value: '0x' + value.toString(16) } as TEth.TxLike;
        const block = params.block == null ? 'latest' : '0x' + params.block.toString(16);
        let traces: TClientDebugTraces;
        try {
            if (typeof client.debug?.traceCall !== 'function') {
                throw new Error(`NoTraceCall`)
            }
            traces = await client.debug.traceCall(tx, block);
        } catch (error) {
            if (!this.isTraceUnsupported(error) && error.message !== 'NoTraceCall') {
                throw error;
            }
            const run = async () => {
                const fork = await Web3ClientFactory.getAsync(`hh:memory:${client.network}`, {
                    block: params.block,
                    url: await client.getNodeURL({ ws: false })
                });
                // The fork's latest state is the requested source block.
                return fork.debug.traceCall(tx, 'latest');
            };
            const pending = HardhatService.simulationQueue.then(run);
            HardhatService.simulationQueue = pending.catch(() => {});
            traces = await pending;
        }
        // Resolve ABIs on the source network, including for locally produced traces.
        return $traces.load(client, { tx, traces, color: false, shortAddress: false });
    }

    private isTraceUnsupported(error: { code?: number; message?: string; cause?: any; error?: any }): boolean {
        if (error == null) {
            return false;
        }
        if (error.code === -32601 || error.code === -32004) {
            return true;
        }
        const message = error.message ?? '';
        return /(?:method|debug_traceCall|traceCall|debug namespace).*(?:not found|not supported|unsupported|not available|unavailable|not enabled|disabled|not configured|does not exist)/i.test(message)
            || /(?:unsupported|disabled).*(?:method|debug|trac)/i.test(message)
            || (error.cause !== error && this.isTraceUnsupported(error.cause))
            || (error.error !== error && this.isTraceUnsupported(error.error));
    }

    async simulate(params: {
        from: string
        to: string
        data: string
        value?: string | number | bigint
        block?: number
        chain?: string | number
        raw?: boolean
    }) {
        const results = await this.simulateBatch({ ...params, calls: [params] });
        return results[0];
    }

    async simulateBatch(params: {
        from: string
        calls: { to: string, data: string, value?: string | number | bigint }[]
        block?: number
        chain?: string | number
        raw?: boolean
        trace?: boolean
    }) {
        const from = $require.Address(params.from, 'Invalid sender');
        $require.True(Array.isArray(params.calls) && params.calls.length > 0, 'Expected transactions');
        const calls = params.calls.map(call => {
            const to = $require.Address(call.to, 'Invalid target');
            $require.True(typeof call.data === 'string' && /^0x(?:[0-9a-f]{2})*$/i.test(call.data), 'Invalid calldata');
            const data = call.data as TEth.Hex;
            const value = BigInt(call.value ?? 0);
            $require.True(value >= 0n, 'Value must be non-negative');
            return { to, data, value };
        });
        if (params.block != null) {
            $require.True(Number.isSafeInteger(params.block) && params.block >= 0, 'Invalid block');
        }
        const chain = params.chain ?? 'eth';
        const run = async () => {
            const client = await Web3ClientFactory.getAsync(`hh:memory:${chain}`, { block: params.block });
            const source = params.trace ? await Web3ClientFactory.getAsync(chain) : null;
            const snapshot = await client.debug.snapshot();
            const account = { address: from, type: 'impersonated' } as TEth.IAccount;
            const results: {
                success: boolean, error?: string, tx?: TEth.TxLike, receipt?: TEth.TxReceipt,
                logs: unknown[], traces?: $traces.TTraceResult
            }[] = [];
            let traces: $traces.TTraceResult;
            try {
                // Fund the sender once so later calls see the balances left by earlier calls.
                const funding = calls.reduce((sum, call) => sum + call.value, 10n ** 18n);
                if (await client.getBalance(from) < funding) {
                    await client.debug.setBalance(from, funding);
                }
                for (const call of calls) {
                    traces = undefined;
                    const builder = new TxDataBuilder(client, account, call);
                    await builder.setNonce({ overriding: true });
                    const writer = TxWriter.create(client, builder, account);
                    writer.debugEnsureBalance = async () => {};
                    const tx = { ...call, from };
                    traces = source ? await $traces.load(source, {
                        tx, traces: await client.debug.traceCall(tx, 'latest'), color: false, shortAddress: false
                    }) : undefined;
                    writer.send({ retries: 0 });
                    const receipt = await writer.onCompleted;
                    const parsed = params.raw ? null : await $promise.caught(
                        TxLogParser.parseWithAbiLookup(receipt, { platform: client.network })
                    );
                    const success = receipt.status != null && BigInt(receipt.status) === 1n;
                    results.push({
                        success, tx: builder.getTxData(), receipt, traces,
                        logs: parsed?.result ?? receipt.logs ?? [],
                        error: success ? undefined : 'Transaction reverted'
                    });
                    if (!success) {
                        break;
                    }
                }
            } catch (error) {
                results.push({ success: false, error: error.message || String(error), traces: traces ?? error.traces, logs: [] });
            } finally {
                try {
                    await client.debug.stopImpersonatingAccount(from);
                } finally {
                    await client.debug.revert(snapshot);
                }
            }
            return results;
        };
        const pending = HardhatService.simulationQueue.then(run);
        HardhatService.simulationQueue = pending.catch(() => {});
        return pending;
    }
    public chain: IPlatformTools | undefined = this.app.chain;

    constructor (public app: App) {

    }

    async compile (mix: string, opts?: {
        install?: string
    }) {
        let source = await this.getCompilationSource(mix);
        let provider = new HardhatProvider();

        let isFile = $path.hasExt(mix);
        if (isFile) {
            let result = await provider.compileSol(source.path, {
                contractName: source.contractName,
                tsgen: true,
                install: opts?.install
            });
            return [ result ].filter(Boolean);
        }

        let result = await provider.compileSolDirectory(source.path, {
            contractName: source.contractName,
            tsgen: true,
            install: opts?.install
        });
        return result.filter(Boolean);
    }

    async deploy (mix: string, params: {
        account: string
        proxy?: boolean
        verify?: boolean
        name?: string
        [key: `arg${number}`]: any
    }): Promise<{
        contract: ContractBase,
        contractReceipt?: TEth.TxReceipt,
    }> {

        let accounts = new ChainAccountService()
        let account = await accounts.get(params.account);
        $require.notNull(account?.address, `Account ${ params.account } not resolved`);
        let withProxy = Boolean(params.proxy);


        let chain = $require.notNull(this.chain, `Chain not initialized`);
        let deployments = new Deployments(chain.client, account, {
            directory: './0xc/deployments/',
        })

        let [ compilation ] = await this.compile(mix);
        let { ContractCtor, source, abi } = compilation;
        let ctorAbi = abi.find(x => x.type === 'constructor');
        let args = ctorAbi == null
            ? []
            : await $abiInput.parseArgumentsFromCli(ctorAbi as TEth.Abi.Item, params, {
                env: this.app.config.env
            });

        let id = params.name ?? source.contractName;
        if (withProxy) {
            return await deployments.ensureWithProxy(ContractCtor, {
                id,
                initialize: args.length === 0 ? undefined : args,
                verification: params?.verify ?? true
            });
        }

        return await deployments.ensure(ContractCtor, {
            id,
            arguments: args,
            verification: params?.verify ?? true
        });
    }

    async verify (params: { id?: string, address?: TEth.Address }) {
        let chain = $require.notNull(this.chain, `Chain not initialized`);
        let deployments = new Deployments(chain.client, null);
        await deployments.verify({
            id: params.id,
            address: params.address,
        });
    }

    // private async getOpenzeppelinUpgradable (opts?: { proxy?: boolean, beacon?: boolean }) {
    //     // We can't compile OpenZeppelin's contracts directly from node_modules folder, so create the wrappers
    //     const baseSource = `./node_modules/@openzeppelin/contracts/proxy`;
    //     const baseOutput = `./contracts/oz`;
    //     const deps = {
    //         TransparentUpgradeableProxy: `@openzeppelin/contracts/proxy/transparent/TransparentUpgradeableProxy.sol`,
    //         ProxyAdmin: `@openzeppelin/contracts/proxy/transparent/ProxyAdmin.sol`,
    //         Beacon: `@openzeppelin/contracts/proxy/beacon/UpgradeableBeacon.sol`,
    //         BeaconProxy: `@openzeppelin/contracts/proxy/beacon/BeaconProxy.sol`,
    //     };
    //     const paths = {
    //         TransparentUpgradeableProxy: {
    //             source: `${baseSource}/transparent/TransparentUpgradeableProxy.sol`,
    //             output: `${baseOutput}/Proxy.sol`,
    //             template: `
    //                 import \"${deps.TransparentUpgradeableProxy}\";
    //             `,
    //             //install: `TransparentUpgradeableProxy,ProxyAdmin`,
    //             contracts: [`TransparentUpgradeableProxy`,`ProxyAdmin`]
    //         },
    //         Beacon: {
    //             source: `${baseSource}/beacon/UpgradeableBeacon.sol`,
    //             output: `${baseOutput}/Beacon.sol`,
    //             template: `
    //                 import \"${deps.Beacon}\";
    //             `,
    //             //install: `UpgradeableBeacon,BeaconProxy`,
    //             contracts: [`UpgradeableBeacon`,`BeaconProxy`],
    //         }
    //     };

    //     if (opts?.beacon === false) {
    //         delete paths.Beacon;
    //     }
    //     if (opts?.proxy === false) {
    //         delete paths.TransparentUpgradeableProxy;
    //     }

    //     function fmt (template: string) {
    //         let match = /^ +/m.exec(template);
    //         return template.trim().replace(new RegExp(`^${match[0]}`, 'gm'), '');
    //     }

    //     let provider = new HardhatProvider();
    //     let contracts = await alot.fromObject(paths).mapMany(async entry => {
    //         let info = entry.value;
    //         let code = fmt(info.template);

    //         if (await File.existsAsync(info.output) === false) {
    //             await File.writeAsync(info.output, code);
    //         }
    //         await this.compile(info.output);

    //         return await alot(info.contracts)
    //             .mapAsync(async key => {
    //                 let compilation = await provider.getContractFromSolPath(deps[key]);
    //                 return {
    //                     key: key,
    //                     Ctor: compilation.ContractCtor
    //                 };
    //             })
    //             .toArrayAsync();
    //     }).toArrayAsync({ threads: 1 });

    //     return alot(contracts).toDictionary(x => x.key, x => x.Ctor) as {
    //         [K in keyof typeof deps]: Constructor<IContractWrapped>
    //     };
    // }

    private async ensureSolidityVersion (solPath: string) {

    }

    /**
     * @param mix *.sol file, .../ directory or packageName
     */
    private async getCompilationSource (mix: string): Promise<{
        path: string
        contractName?: string
    }> {
        let isName = /^[\w_]+$/.test(mix);
        if (isName) {
            let pkgService = new PackageService();
            let pkg = await pkgService.getPackage(mix);
            $require.notNull(pkg, `Package "${mix}" not installed`);
            let tsMain = pkg.main;
            let $base = tsMain.replace(/[^\\/]+$/g, '');
            let files = await Directory.readFiles($base, '*.sol');
            if (files.length === 1) {
                return {
                    path: files[0].uri.toString(),
                    contractName: undefined
                }
            }
        }
        if ($path.hasExt(mix)) {
            let file = new File(mix);
            let path = file.uri.toString();
            if (await file.existsAsync() === false) {
                throw new Error(`File ${path} not found`);
            }
            return {
                path,
                contractName: undefined
            };
        }
        let dir = new Directory(mix);
        if (await dir.existsAsync() === false) {
            throw new Error(`Directory ${mix} not found`);
        }
        return {
            path: dir.uri.toString(),
            contractName: undefined
        };
    }

}

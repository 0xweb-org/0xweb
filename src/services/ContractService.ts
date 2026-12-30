import di from 'a-di';
import alot from 'alot';
import { Directory, File, env } from 'atma-io';
import { PackageService } from './PackageService';
import { GeneratorFromAbi } from '@dequanto/gen/GeneratorFromAbi';
import { IPackageItem } from '@core/models/IPackageJson';
import { ContractReader, type ContractTimelinePoint } from '@dequanto/contracts/ContractReader';
import { TxTopicInMemoryProvider } from '@dequanto/txs/receipt/TxTopicInMemoryProvider';
import { ContractWriter } from '@dequanto/contracts/ContractWriter';
import { AccountsService } from './AccountsService';
import { TPlatform } from '@dequanto/models/TPlatform';
import { App } from '@core/app/App';
import { ITxWriterOptions } from '@dequanto/txs/TxWriter';
import { TAddress } from '@dequanto/models/TAddress';
import { PlatformFactory } from '@dequanto/chains/PlatformFactory';
import { $require } from '@dequanto/utils/$require';
import { FileServiceTransport } from '@dequanto/safe/transport/FileServiceTransport';
import { $account } from '@dequanto/utils/$account';
import { EoAccount } from '@dequanto/models/TAccount';
import { $is } from '@dequanto/utils/$is';
import { ITxLogItem } from '@dequanto/txs/receipt/ITxLogItem';
import { BlockDateResolver } from '@dequanto/blocks/BlockDateResolver';
import { Web3Client } from '@dequanto/clients/Web3Client';
import { $abiParser } from '@dequanto/utils/$abiParser';
import { StorageTimeline } from './StorageTimeline';
import { ExplorerContract } from './ExplorerContract';
import { SourceCodeProvider } from '@dequanto/solidity/SourceCodeProvider';
import { SlotsParser } from '@dequanto/solidity/SlotsParser';
import { SlotsStorage } from '@dequanto/solidity/SlotsStorage';
import { ISlotVarDefinition } from '@dequanto/solidity/SlotsParser/models';
import { ContractDumpService } from './ContractDumpService';
import { ContractStream } from '@dequanto/contracts/ContractStream';
import { $logger, l } from '@dequanto/utils/$logger';
import { $abiValues } from '@core/utils/$abiValues';
import { ContractClassFactory } from '@dequanto/contracts/ContractClassFactory';
import { TAbiInput, TAbiItem } from '@dequanto/types/TAbi';
import { TEth } from '@dequanto/models/TEth';
import { $abiUtils } from '@dequanto/utils/$abiUtils';
import { ITxBuilderOptions } from '@dequanto/txs/ITxBuilderOptions';
import { ContractFactory } from '@core/factories/ContractFactory';
import { $abiInput } from '@core/utils/$abiInput';
import { BaseService } from './BaseService';
import { $cli } from '@core/utils/$cli';
import { HardhatService } from './HardhatService';
import { $promise } from '@dequanto/utils/$promise';


interface ICallParams {
    value?: string | number | bigint
    block?: string | number
    account?: TAddress
    chain?: TPlatform
    nonce?: number
    address?: TAddress
    safeTransport?: string
    abi?: string
}

interface ITimelineParams extends ICallParams {
    from: string | number;
    to?: string | number;
    interval: string | number;
    timestampSampleEvery?: number;
}


export class ContractService extends BaseService {


    async printList(options?: { chain?: TPlatform }) {
        let packageService = di.resolve(PackageService);
        let pkgs = await packageService.getLocalPackages();
        if (options?.chain != null) {
            pkgs = pkgs.filter(pkg => pkg.platform === options.chain);
        }

        pkgs = alot(pkgs)
            .sortBy(x => x.platform)
            .thenBy(x => x.name)
            .toArray();

        let rows = pkgs.map(x => [
            x.name, x.address, x.platform, x.id ?? ''
        ]);
        this.printLogTable([
            ['Name', 'Address', 'Platform (default)', 'ID'],
            ...rows
        ]);
        return pkgs;
    }

    async formatAbi(pkg: IPackageItem, abi: TAbiItem[]): Promise<string> {
        let methods = await abi.filter(x => x.type === 'function');
        let reads = methods.filter(x => $abiUtils.isReadMethod(x));
        let writes = methods.filter(x => $abiUtils.isReadMethod(x) === false);

        let lines = [
            `bold<cyan<${pkg.main}>>`
        ];

        lines.push(`bold<Read>`);
        lines.push(...reads.map(this.stringifyAbi));

        lines.push('');
        lines.push(`bold<Write>`)
        lines.push(...writes.map(this.stringifyAbi));

        return lines.join('\n');
    }

    async abi(name: string): Promise<{ pkg: IPackageItem, abi: TAbiItem[] }> {
        let pkg = await this.getPackage(name);
        let abi = await this.getAbi(pkg);
        return { pkg, abi };
    }

    private async getAbiItem(method: string, pkg: IPackageItem, params?: ICallParams) {
        if (method?.includes(`(`)) {
            return $abiParser.parseMethod(method);
        }
        if (params?.abi) {
            return $abiParser.parseMethod(params.abi);
        }
        let abi = await this.getAbi(pkg);
        let abiItem = abi.find(x => x.name === method && x.type === 'function');
        return $require.notNull(abiItem,
            `Function "${method}" is not present in the ABI for contract "${pkg.name ?? pkg.address}". `
            + `Run "0xweb c abi ${pkg.name ?? pkg.address}" to list available functions, or supply an explicit function ABI.`);
    }

    async call(nameOrAddress: string, method: string, params: ICallParams, action: 'read' | 'write') {
        if ($is.Address(nameOrAddress)) {
            $require.notNull(params.chain ?? this.app.chain?.client.platform, 'Provide --chain when using a contract address');
        }
        let pkg = $is.Address(nameOrAddress)
            ? { address: nameOrAddress } as IPackageItem
            : await this.getPackage(nameOrAddress);
        let abiItem = await this.getAbiItem(method, pkg, params);

        let methodSignature = this.stringifyAbi(abiItem);
        let isRead = typeof action === 'string'
            ? action === 'read'
            : $abiUtils.isReadMethod(abiItem);

        let platform = params.chain ?? pkg.platform ?? this.app.chain?.client.platform;
        if (platform !== this.app?.chain?.client.platform) {
            this.app.chain = await di
                .resolve(PlatformFactory)
                .get(platform as any);
        }

        this.printLog('')
        this.printLogTable([
            ['Contract', params.address ?? pkg.address],
            ['Platform', platform],
            ['Action', isRead ? 'READ' : 'WRITE'],
            ['Method', methodSignature.trim()],
        ]);
        this.printLog('')

        if (isRead) {
            return await this.$read(pkg, abiItem, params);
        }
        return await this.$write(pkg, abiItem, params);
    }
    async timeline(nameOrAddress: string, method: string, params: ITimelineParams) {
        const from = this.parseTimelineBound(params.from, 'from');
        const to: { block?: number; timestamp?: number } = params.to == null || params.to === 'latest'
            ? {} : this.parseTimelineBound(params.to, 'to');
        $require.notNull(params.interval, 'Provide --interval for timeline reads');
        if ($is.Address(nameOrAddress)) {
            $require.notNull(params.chain ?? this.app.chain?.client.platform, 'Provide --chain when using a contract address');
        }
        const pkg = $is.Address(nameOrAddress)
            ? { address: nameOrAddress } as IPackageItem
            : await this.getPackage(nameOrAddress);
        const abi = await this.getAbiItem(method, pkg, params);
        $require.True(abi.type === 'function' && $abiUtils.isReadMethod(abi), 'Timeline requires a view or pure function ABI');
        const platform = params.chain ?? pkg.platform ?? this.app.chain?.client.platform;
        if (platform !== this.app.chain?.client.platform) {
            this.app.chain = await di.resolve(PlatformFactory).get(platform as any);
        }
        const address = params.address ?? pkg.address;
        $require.Address(address, 'Contract address invalid');
        let account = params.account;
        if (account != null && !$is.Address(account)) {
            account = (await di.resolve(AccountsService, this.app.config, {}).get(account)).address;
        }
        const args = await this.getArguments(abi, params);
        const interval = typeof params.interval === 'string' && /^\d+(?:\.\d+)?$/.test(params.interval)
            ? Number(params.interval) : params.interval;
        const reader = di.resolve(ContractReader, this.chain.client);
        const points = await reader.readTimelineAsync({
            address, from: account, methodAbi: abi, params: args,
            filter: {
                fromBlock: from.block, fromTimestamp: from.timestamp,
                toBlock: to.block, toTimestamp: to.timestamp,
                interval, timestampSampleEvery: params.timestampSampleEvery
            }
        });
        return this.printTimeline(points);
    }

    private printTimeline(points: ContractTimelinePoint[]) {
        this.printLogTable([
            ['Block', 'Timestamp (Unix seconds)', 'Value', 'Error'],
            ...points.map(point => [
                point.block.number ?? '', point.block.timestamp ?? '',
                JSON.stringify(point.value, (_key, value) => typeof value === 'bigint' ? value.toString() : value),
                point.error?.message ?? ''
            ])
        ]);
        return points;
    }

    private parseTimelineBound(value: string | number, name: string): { block?: number; timestamp?: number } {
        if (typeof value === 'number' || typeof value === 'string' && /^\d+$/.test(value)) {
            const block = Number(value);
            $require.True(Number.isSafeInteger(block) && block >= 0, `Invalid --${name} block number`);
            return { block };
        }
        if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}(?:T|$)/.test(value)) {
            const timestamp = Date.parse(value) / 1_000;
            $require.True(Number.isFinite(timestamp) && timestamp >= 0, `Invalid --${name} date`);
            return { timestamp };
        }
        throw new Error(`Provide --${name} as a non-negative block number or ISO date`);
    }

    async simulate(nameOrAddress: string, method: string, params: ICallParams) {
        if ($is.Address(nameOrAddress)) {
            $require.notNull(params.chain ?? this.app.chain?.client.platform, 'Provide --chain when using a contract address');
        }
        let pkg = $is.Address(nameOrAddress)
            ? { address: nameOrAddress } as IPackageItem
            : await this.getPackage(nameOrAddress);
        let abiItem = await this.getAbiItem(method, pkg, params);

        let methodSignature = this.stringifyAbi(abiItem);

        let platform = params.chain ?? pkg.platform ?? this.app.chain?.client.platform;
        if (platform !== this.app.chain?.client.network) {
            this.app.chain = await di.resolve(PlatformFactory).get(platform);
        }

        this.printLog('')
        this.printLogTable([
            ['Contract', params.address ?? pkg.address],
            ['Platform', platform],
            ['Action', 'Simulate' ],
            ['Method', methodSignature.trim()],
        ]);
        this.printLog('')

        let args = await this.getArguments(abiItem, params);

        let accounts = di.resolve(AccountsService, this.app.config, params);
        let fromAddress = $is.Address(params.account!)
            ? params.account
            : (await accounts.get(params.account!)).address;

        const result = await new HardhatService(this.app).simulate({
            from: fromAddress,
            to: params.address ?? pkg.address,
            data: $abiUtils.serializeMethodCallData(abiItem, args),
            value: params.value,
            block: params.block == null ? undefined : Number(params.block)
        });
        this.printLog(result.success ? 'green<bold<OK>>' : 'red<bold<Failed>>');
        return result;
    }
    async calldata(nameOrAddress: string, method: string, params: ICallParams) {
        let { pkg, abi, abiItem, contract, args } = await this.getContractInstance(nameOrAddress, method, params);

        let arr = [...args];
        let isRead = $abiUtils.isReadMethod($require.notNull(abiItem, `Method ${method} not found`));
        if (isRead === false) {
            arr.unshift({});
        }

        let $data = await contract.$data()[method](...arr);
        this.printLog($data);
        return $data;
    }
    async calldataParse(nameOrAddress: string, hex: TEth.Hex, params?: ICallParams) {
        let { pkg, abi, abiItem, contract, args } = await this.getContractInstance(nameOrAddress, null, params);
        let $data = await contract.$parseInputData(hex);
        this.printLog($data);
        return $data;
    }

    async getContractInstance(nameOrAddress: string, method: string | null, params?: { chain?: TPlatform, abi?: string }) {
        if ($is.Address(nameOrAddress)) {
            $require.notNull(params?.chain ?? this.app.chain?.client.platform, 'Provide --chain when using a contract address');
        }
        let pkg = $is.Address(nameOrAddress)
            ? { address: nameOrAddress } as IPackageItem
            : await this.getPackage(nameOrAddress);

        let abi: TAbiItem[] | undefined;
        let abiItem: TAbiItem | undefined;
        if (pkg != null) {
            abi = await this.getAbi(pkg);
        }

        if (method != null) {
            abiItem = await this.getAbiItem(method, pkg, params);

            if (abi == null) {
                abi = [abiItem];
            }
        }

        let platform = params?.chain ?? pkg.platform ?? this.app.chain?.client.platform;
        if (platform !== this.app?.chain?.client.platform) {
            this.app.chain = await di
                .resolve(PlatformFactory)
                .get(platform as any);
        }

        abi = $require.notNull(abi, `ABI not resolved`);

        let factory = new ContractFactory(this.chain.client);
        let contract = await factory.create({
            pkg, abi
        });
        let args = abiItem == null
            ? []
            : await this.getArguments(abiItem, params ?? {});

        return {
            pkg,
            abi,
            abiItem,
            args,
            contract,
        };
    }

    async logs(name: string, eventName: string, params: {
        output?: string | 'std',
        format?: 'csv' | 'json', [key: string]: unknown
    }) {
        let pkg = await this.getPackage(name);
        let abi = await this.getAbi(pkg);
        let event = $require.notNull(
            abi.find(x => x.name === eventName && x.type === 'event'),
            `"${eventName}" is not a valid Event in Contract "${name}". Use "0xweb c ${name} abi" to view the contracts ABI`
        );

        await this.app.ensureChain(pkg.platform);

        let inputs = $require.notNull(event.inputs, `Event ${eventName} has no inputs definition`);
        let args = alot(inputs)
            .mapMany(input => input.name == null ? [] : [[input.name, params[input.name]] as const])
            .filter(tuple => tuple[1] != null)
            .toDictionary(x => x[0], x => x[1]);

        let reader = await this.getContractReader({});
        let logs = await reader.getLogsParsed(event, {
            address: pkg.address,
            // Local Hardhat contracts have no explorer deployment metadata.
            fromBlock: this.chain.client.platform === 'hardhat' ? 0 : 'deployment',
            params: args,
        });
        this.printLog(`Loaded bold<${logs.length}> ${eventName} Events`);

        let blockDates = await BlockDateLoader.load(this.chain.client, logs);

        function formatFromOutput(path?: string): string | null {
            if (path == null || path === 'std') {
                return null;
            }
            return /\.(?<ext>\w+)$/.exec(path)?.groups?.ext ?? null;
        }

        let format = params.format ?? formatFromOutput(params.output) ?? 'json';
        $require.oneOf(format, ['csv', 'json']);

        let str: string = '';
        if (format === 'json') {
            let json = logs.map(log => ({
                block: {
                    number: log.blockNumber,
                    date: blockDates[log.blockNumber]
                },
                transactionHash: log.transactionHash,
                event: log.event,
                params: log.params
            }));
            str = JSON.stringify(json, null, '  ');
        }
        if (format === 'csv') {
            let headers = ['Block', 'Date', 'Tx', 'Event', ...inputs.map(x => x.name)].join(', ');
            let rows = logs.map(log => {
                let row = [
                    log.blockNumber,
                    blockDates[log.blockNumber]?.toISOString() ?? '',
                    log.transactionHash,
                    log.event,
                    ...log.arguments.map(arg => arg.value)
                ];
                return row.join(', ');
            });
            str = `${headers}\n${rows.join('\n')}`;
        }

        this.printLog(`Loaded bold<green<${logs.length}>> Logs`);

        let output = params.output ?? 'std';
        if (output !== 'std') {
            let file = new File(output);
            await file.writeAsync(str, { skipHooks: true });
            this.printLog(`File cyan<${file.uri.toString()}>`);
        } else {
            this.printLog(str);
        }
        return format === 'json' ? JSON.parse(str) : str;
    }
    async dump(nameOrAddress: string | TAddress, params: {
        output?: string
        implementation?: TAddress
        fields?: string
        sources?: string
        contractName?: string
    }) {
        let dumpService = new ContractDumpService(this.app)
        let { files, json } = await dumpService.dump(nameOrAddress, params);
        if (files != null) {
            this.printLogTable([
                ['Slots', files.csv],
                ['JSON', files.json],
            ]);
            return { files };
        }

        this.printLog(json);
        return json;
    }

    async dumpRestore(nameOrAddress: string | TAddress, params: {
        file: string
    }) {
        $require.True(/\.(csv|json)$/i.test(params.file ?? ''), 'Provide --file with a .csv or .json extension');
        $require.True(await File.existsAsync(params.file), `${params.file} does not exist`);

        let dumpService = new ContractDumpService(this.app)
        await dumpService.dumpRestore(nameOrAddress, params);
        return { success: true };
    }

    async slot(nameOrAddress: string | TAddress, slotOrRange: string) {
        let match = /^(0x[\da-f]+|\d+)(?:-(0x[\da-f]+|\d+))?$/i.exec(slotOrRange);
        $require.notNull(match, 'Provide a nonnegative storage slot or an ascending range, e.g. 0-50');
        let start = BigInt(match![1]);
        let end = match![2] == null ? start : BigInt(match![2]);
        $require.True(end >= start, 'Storage range must be ascending');
        $require.True(end < (1n << 256n), 'Storage slots must fit in 256 bits');
        let address = await this.getAddress(nameOrAddress);
        if (match![2] != null) {
            let slots: TEth.Hex[] = [];
            for (let slot = start; slot <= end; slot++) {
                slots.push(`0x${slot.toString(16)}`);
            }
            let values: TEth.Hex[] = await this.chain.client.getStorageAtBatched(address, slots);
            values.forEach((value, index) => {
                this.printLogTable([
                    [slots[index], value],
                ]);
            });
            return values;
        }
        let slot = `0x${start.toString(16)}` as TEth.Hex;
        let slotValue = await this.chain.client.getStorageAt(address, slot);
        this.printLog(slotValue);
        return slotValue;
    }

    async varList(nameOrAddress: string | TAddress) {
        let pkg = await this.getPackage(nameOrAddress);
        let slots = await this.getSlots(pkg);

        let rows = slots
            // SlotsParser adds `$` at the end of the name when a property was overridden in inheritance
            .filter(slot => /\$$/.test(slot.name) === false)
            .map(slot => {
                return [slot.slot, slot.position, slot.name, slot.type?.replace(/=>/g, '→')]
            });
        this.printLogTable([
            ['Slot', 'Offset', 'Variable', 'Type'],
            ...rows
        ]);
        return slots;
    }

    async varTimeline(nameOrAddress: string, path: string, params: ITimelineParams) {
        const from = this.parseTimelineBound(params.from, 'from');
        const to = params.to == null || params.to === 'latest' ? null : this.parseTimelineBound(params.to, 'to');
        const pkg = await this.getPackage(nameOrAddress);
        const slots = await this.getSlots(pkg);
        const points = await StorageTimeline.load(this.chain.client, pkg.address, slots, path, {
            from, to, interval: params.interval, timestampSampleEvery: params.timestampSampleEvery
        });
        return this.printTimeline(points);
    }

    async varLoad(nameOrAddress: string | TAddress, path: string, info?: {
        block?: number | string
        slot?: number | string
        type?: string
        offset?: string
    }) {
        $require.True(info?.offset == null, '--offset is not supported');
        $require.True((info?.slot != null) === (info?.type != null), 'Provide --slot and --type together');
        const bound = info?.block == null || info.block === 'latest' ? null : this.parseTimelineBound(info.block, 'block');
        let address: TAddress;
        let slots: ISlotVarDefinition[];
        if (info?.slot != null && info?.type != null) {
            $require.True(/^(0x[\da-f]+|\d+)$/i.test(String(info.slot)), '--slot must be a nonnegative integer');
            let slot = BigInt(info.slot);
            $require.True(slot < (1n << 256n), 'Storage slots must fit in 256 bits');
            address = await this.getAddress(nameOrAddress);
            let name = $require.notNull(/^[\w_]+/.exec(path), `Invalid storage path: ${path}`)[0];
            slots = [
                { name, type: info.type, slot, position: 0, size: null },
            ];
        } else {
            const pkg = await this.getPackage(nameOrAddress);
            address = pkg.address;
            slots = await this.getSlots(pkg);
        }
        const blockNumber = bound?.timestamp != null
            ? await new BlockDateResolver(this.chain.client).getBlockNumberFor(new Date(bound.timestamp * 1_000))
            : bound?.block;
        const storage = SlotsStorage.createWithClient(this.chain.client, address, slots, { blockNumber });
        this.printLogToast(`Loading storage of "${path}"`);
        let result = await storage.get(path);
        if (result != null && typeof result === 'object') {
            this.printLog(JSON.stringify(result, (_, v) => typeof v === 'bigint' ? String(v) : v, '  '));
        } else {
            this.printLog(result);
        }
        return result;
    }

    async varSet(name: string, path: string, value: string, info?: {
        type?: string
    }) {
        $require.True(info?.type == null, '--type is not supported for var-set; the installed storage layout determines the type');
        let pkg = await this.getPackage(name);
        let slots = await this.getSlots(pkg);
        let storage = SlotsStorage.createWithClient(this.chain.client, pkg.address, slots);

        this.printLogToast(`Writing storage of "${path}"`);
        await storage.set(path, value);

        this.printLogToast(`Loading storage of "${path}"`);
        let result = await storage.get(path);
        if (result != null && typeof result === 'object') {
            this.printLog(JSON.stringify(result, null, '  '));
        } else {
            this.printLog(result);
        }
        return result;
    }

    async watchLog(nameOrAddress: string | TAddress, params: { event?: string, tx?: string, filters?: Record<string, unknown> }) {
        let pkg = await this.getPackage(nameOrAddress);
        let abi = await this.getAbi(pkg);

        if (params.event) {
            let streamHandler = new ContractStream(pkg.address, abi, this.chain.client);
            let stream = streamHandler.on(params.event);

            stream.onConnected(() => this.printLogToast(`green<WebSocket Connected>`));
            stream.onData(event => {
                this.printLog($abiValues.serializeLog(event));
            });
        }
        if (params.tx) {
            let { contract } = ContractClassFactory.fromAbi(pkg.address, abi, this.chain.client, this.chain.explorer);
            let stream = contract.$onTransaction({ filter: { method: '*' } });

            stream.subscribe(info => {
                this.printLog($abiValues.serializeCalldata(info.calldata, abi));
            });
        }
    }

    private async $read(pkg: IPackageItem, abi: TAbiItem, params: ICallParams) {
        let address = params.address ?? pkg.address;
        $require.Address(address, 'Contracts address invalid');

        let args = await this.getArguments(abi, params);
        if (params.account != null && $is.Address(params.account) === false) {
            let accounts = di.resolve(AccountsService, this.app.config, params);
            let account = await accounts.get(params.account);
            params.account = account?.address ?? void 0;
        }

        let reader = await this.getContractReader(params);
        let result;
        try {
            result = await reader.readAsync(address, abi, ...args);
        } catch (error) {
            if (params.block == null && error.message?.includes('Function call returned undefined')) {
                const { result: code, error: codeError } = await $promise.caught(this.chain.client.getCode(address));
                if (codeError == null && (code == null || code === '0x')) {
                    throw new Error(`No contract bytecode found at ${address} on ${this.chain.client.platform}. `
                        + `Cannot read "${abi.name}". Check the contract address and chain; the saved deployment may be stale after a local chain reset.`);
                }
            }
            throw error;
        }

        let output = result != null && typeof result === 'object'
            ? JSON.stringify(result, null, '  ')
            : result;
        this.printLog(output);

        return result;
    }
    private get chain() {
        return $require.notNull(this.app.chain, 'Provide --chain when the contract chain cannot be inferred');
    }

    private async getContractReader(params: Pick<ICallParams, 'block' | 'account'>) {
        let reader = di.resolve(ContractReader, this.chain.client);
        if (params.block) {
            let block: number | Date;
            if (/^\d+$/.test(params.block as string)) {
                block = Number(params.block)
            } else {
                block = new Date(params.block);
                if (isNaN(block.valueOf())) {
                    throw new Error(`Date format is invalid ${params.block}`);
                }
            }
            reader.forBlock(block);
        }
        if (params.account) {
            reader.withAddress(params.account);
        }
        return reader;
    }
    private async $write(pkg: IPackageItem, abi: TAbiItem, params: ICallParams) {
        let args = await this.getArguments(abi, params);
        let writer = await this.getContractWriter(pkg, abi, params);

        let accounts = di.resolve(AccountsService, this.app.config, params);
        let account = await accounts.get(params.account!);
        let writerConfig = <ITxWriterOptions>{

        };
        if ($account.isSafe(account) && params.safeTransport) {
            let sender: EoAccount = $account.getSender(account);
            if (sender.key == null) {
                sender = await accounts.get(sender.address ?? sender.name!) as EoAccount;
            }
            writerConfig.safeTransport = new FileServiceTransport(this.chain.client, sender, params.safeTransport);
        }

        let tx = await writer.writeAsync(account, abi, args, {
            builderConfig: <ITxBuilderOptions>{
                nonce: params.nonce
            },
            writerConfig,
        });
        if (this.app.config.env === 'api') {
            let hash = await tx.onSent;
            return { hash };
        }
        // In CLI wait for the Transaction to be mined
        let receipt = await tx.onCompleted;
        this.printLog(!receipt.status ? `red<bold<Failed>>` : `green<bold<OK>> ${receipt.transactionHash}`);
        return receipt;
    }
    private async getContractWriter(pkg: IPackageItem, abi: TAbiItem, params: ICallParams, client?: Web3Client) {

        let logParser = di.resolve(TxTopicInMemoryProvider);
        logParser.register(abi);

        let writer = di.resolve(ContractWriter, params.address ?? pkg.address, client ?? this.chain.client);
        return writer;
    }
    private async getArguments(abi: TAbiItem, params: Record<string, any>) {
        return $abiInput.parseArgumentsFromCli(abi as TEth.Abi.Item, params, {
            env: this.app.config.env
        });
    }
    private async getAddress(nameOrAddress: string): Promise<TAddress> {
        if ($is.Address(nameOrAddress)) {
            $require.notNull(this.app.chain, 'Provide --chain when using a contract address');
            return nameOrAddress;
        }
        let pkg = await this.getPackage(nameOrAddress);
        return pkg.address;
    }
    private async getPackage(name: string) {
        if ($is.Address(name)) {
            $require.notNull(this.app.chain, 'Provide --chain when using a contract address');
        }
        let packageService = di.resolve(PackageService, this.app.chain);
        let pkg = await packageService.getPackage(name);
        if (pkg == null) {
            throw new Error(`Package ${name} not found. gray<0xweb c list> to view all installed contracts`);
        }
        if (this.app.chain == null) {
            this.app.chain = packageService.chain;
        }
        return pkg;
    }
    private async getAbi(pkg: IPackageItem) {
        if (pkg.abi != null && Array.isArray(pkg.abi)) {
            return pkg.abi;
        }
        $require.notNull(pkg.main, `Main file not defined for the package: ${pkg.name}`);
        let paths = [
            pkg.main.replace(/\.[a-z]+$/, '.json'),
            pkg.main.replace(/\.[a-z]+$/, 'Abi.json'),
        ];
        let path = await alot(paths).firstAsync(async path => await File.existsAsync(path));
        if (path == null) {
            throw new Error(`ABI file not found for ${pkg.main}`);
        }
        let mix = await File.readAsync<IJsonArtifact | TAbiItem[]>(path);
        if (Array.isArray(mix) === false && mix.abi != null) {
            mix = mix.abi;
        }
        $require.Array(mix, `"${path}" should contain an array of ABI items or artifacts JSON format.`);
        return mix as TAbiItem[];
    }
    private async getSlots(pkg: IPackageItem): Promise<ISlotVarDefinition[]> {
        if (!pkg.main && pkg.address) {
            const { client, explorer } = this.chain;
            const source = await ExplorerContract.source(explorer, pkg.implementation ?? pkg.address);
            $require.notEmpty(Object.keys(source.sources), 'No verified source available for storage layout');
            const { main, files } = await new SourceCodeProvider(client, explorer).getSourceCode(source);
            return SlotsParser.slots({ path: main.path, code: main.content }, main.contractName, { files });
        }
        const code = await File.readAsync<string>(pkg.main, { skipHooks: true });
        $require.notNull(code, 'No storage layout available for this contract');
        // parse from ts-generated code (consider to output slots in extra file like abi json)
        let rgxStart = /^\s*\$slots\s*=\s*\[/mg;
        let rgxStartMatch = rgxStart.exec(code);
        if (rgxStartMatch == null) {
            throw new Error(`${pkg.main ?? pkg.name} has no generated $slots field`);
        }
        if (/^\s*\]/.test(code.slice(rgxStart.lastIndex))) {
            return [];
        }
        let rgxEnd = /^\s*\]/mg;
        rgxEnd.lastIndex = rgxStartMatch.index;
        let rgxEndMatch = rgxEnd.exec(code);
        if (rgxEndMatch == null) {
            throw new Error(`${pkg.main}: End not found of the $slots value`);
        }
        let json = code.substring(rgxStartMatch.index + rgxStartMatch[0].length - 1, rgxEndMatch.index + 1);
        try {
            return JSON.parse(json);
        } catch (error) {
            this.printLog(json);
            throw error;
        }
    }
    private stringifyAbi(abi: TAbiItem) {
        let str = GeneratorFromAbi.Gen.serializeMethodAbi(abi, true);
        let line = '  ' + str.replace('function', '').trim();

        line = line.replace('returns', 'gray<returns>');
        line = line.replace(/(address|string|u?int\d+|bytes)/g, 'bold<blue<$1>>');
        line = line.replace(/([()])/g, 'green<$1>');
        return line;
    }

}


namespace BlockDateLoader {
    export async function load(client: Web3Client, logs: ITxLogItem[]) {
        const dates: Record<number, Date> = {};
        const missing = new Set<number>();
        for (const log of logs) {
            if (dates[log.blockNumber] != null) {
                continue;
            }
            if (log.blockTimestamp == null) {
                missing.add(log.blockNumber);
            } else {
                dates[log.blockNumber] = new Date(log.blockTimestamp * 1_000);
                missing.delete(log.blockNumber);
            }
        }
        if (missing.size > 0) {
            const resolver = new BlockDateResolver(client);
            const blocks = await resolver.getTimestamps([...missing], { sampleEvery: 20 });
            for (const block of blocks) {
                dates[block.number] = new Date(block.timestamp * 1_000);
            }
        }
        return dates;
    }
}

interface IJsonArtifact {
    abi: TAbiItem[]
    bytecode: TEth.Hex
    contractName: string
    linkReferences: Record<string /* path */, Record<string /* name */, any>>
}

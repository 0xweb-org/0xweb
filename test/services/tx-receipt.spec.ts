import { TEth } from '@dequanto/models/TEth';
import { UTest } from 'atma-utest';
import { TxReceiptData } from '../../src/www/compos/TxReceipt/TxReceiptData';
import { $abiUtils } from '@dequanto/utils/$abiUtils';
import { $abiCoder } from '@dequanto/abi/$abiCoder';
import { AbiService } from '@core/services/AbiService';
import { $contract } from '@dequanto/utils/$contract';
import { BlockchainExplorerFactory } from '@dequanto/explorer/BlockchainExplorerFactory';

const address = '0x' + '1'.repeat(40);
const receiver = '0x' + '2'.repeat(40);
const unknown = '0x' + '3'.repeat(40);
const method = $abiUtils.parseAbi('function transfer(address to, uint256 value)');
const event = $abiUtils.parseAbi('event Transfer(address indexed from, address indexed to, uint256 value)');
const tagged = $abiUtils.parseAbi('event Tagged(string indexed tag, bool active)');
const amount = 900719925474099312345n;
const tx = { chainId: 1, from: address, to: address, data: $abiUtils.serializeMethodCallData(method, [receiver, amount]) };
const log = { address, topics: [$abiUtils.getSignature(event), $abiCoder.encode(['address'], [address]), $abiCoder.encode(['address'], [receiver])], data: $abiCoder.encode(['uint256'], [amount]) };

UTest.create({
    async 'decodes calldata and events, retains raw failures and indexed hashes'() {
        const requests: string[] = [];
        const client = { async get(contracts: string) {
            requests.push(contracts);
            return { [address]: [method, event, tagged] };
        } } as any;
        const tagHash = '0x' + 'a'.repeat(64);
        const result = await TxReceiptData.decodeReceipt(tx as TEth.Tx, { logs: [
            log,
            { ...log, address: unknown },
            { address, topics: [$abiUtils.getSignature(tagged), tagHash], data: $abiCoder.encode(['bool'], [true]) },
            { ...log, topics: log.topics.slice(0, 2) }
        ] } as TEth.TxReceipt, client);
        eq_(requests.length, 1);
        has_(requests[0], ';' + unknown + ':');
        has_(requests[0], $abiUtils.getSignature(method));
        has_(requests[0], $abiUtils.getSignature(event));
        eq_(result.calldata.args[1].value, amount);
        eq_(typeof result.calldata.args[1].value, 'bigint');
        eq_(result.calldata.abi.name, method.name);
        eq_(result.logs[0].abi.name, event.name);
        eq_(String(result.logs[0].args[1].value).toLowerCase(), receiver);
        eq_(result.logs[0].args[2].value, amount);
        eq_(result.logs[1].abi.name, event.name);
        eq_(result.logs[1].log.address, unknown);
        eq_(result.logs[1].log.data, log.data);
        eq_(result.logs[2].args[0].abi.indexed, true);
        eq_(result.logs[2].args[0].value, tagHash);
        eq_(typeof result.logs[2].args[1].value, 'boolean');
        eq_(result.logs[2].args[1].value, true);
        eq_(result.logs[3].abi, null);
        has_(TxReceiptData.receiptJson({ amount }), String(amount));
        const empty = await TxReceiptData.decodeReceipt({ chainId: 1, data: '0x' } as TEth.Tx, {} as TEth.TxReceipt, client);
        eq_(empty.calldata.abi, null);
        eq_(empty.logs.length, 0);
        eq_(requests.length, 1);
    },
    async 'nested ABI variants decode calldata and select the event layout'() {
        const nft = $abiUtils.parseAbi('event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)');
        const result = await TxReceiptData.decodeReceipt(tx as TEth.Tx, { logs: [log] } as TEth.TxReceipt, {
            get: async () => ({ [address]: [[method], [nft, event]] })
        } as any);
        eq_(result.calldata.abi.name, 'transfer');
        eq_(result.calldata.args[1].value, amount);
        eq_(result.logs[0].abi, event);
        eq_(result.logs[0].args[2].value, amount);
        eq_(result.logs[0].args[2].abi.indexed, false);

        const fallback = await TxReceiptData.decodeReceipt(tx as TEth.Tx, { logs: [log] } as TEth.TxReceipt, {
            get: async () => ({ [address]: [method, nft] })
        } as any);
        eq_(fallback.logs[0].args[2].value, amount);
        eq_(fallback.logs[0].args[2].abi.indexed, false);
        eq_(nft.inputs[2].indexed, true);
    },
    async 'store ABI variants are flattened in the API result'() {
        const lookup = $contract.store.getAbiItem;
        const getExplorer = BlockchainExplorerFactory.getAsync;
        $contract.store.getAbiItem = selector => selector === $abiUtils.getSignature(method) ? [method] : [event];
        BlockchainExplorerFactory.getAsync = async () => { throw new Error('Unexpected explorer request'); };
        try {
            const result = await AbiService.get(address + ':' + $abiUtils.getSignature(method) + ',' + $abiUtils.getSignature(event));
            deepEq_(result[address], [method, event]);
        } finally {
            $contract.store.getAbiItem = lookup;
            BlockchainExplorerFactory.getAsync = getExplorer;
        }
    },
    async 'API failures preserve raw entries and expose the error'() {
        const result = await TxReceiptData.decodeReceipt(tx as TEth.Tx, { logs: [log] } as TEth.TxReceipt, {
            get: async () => { throw new Error('ABI lookup failed'); }
        } as any);
        has_(result.error, 'ABI lookup failed');
        eq_(result.calldata.abi, null);
        eq_(result.logs[0].abi, null);
        eq_(result.logs[0].log, log);
    },
    async 'event hash resolves through explorer fallback'() {
        const getExplorer = BlockchainExplorerFactory.getAsync;
        const lookup = $contract.store.getAbiItem;
        const register = $contract.store.register;
        BlockchainExplorerFactory.getAsync = async () => ({ getContractAbi: async () => ({ abi: JSON.stringify([event]) }) }) as any;
        $contract.store.getAbiItem = () => null;
        $contract.store.register = () => {};
        try {
            const result = await AbiService.get(address + ':' + $abiUtils.getSignature(event));
            eq_(result[address][0].name, 'Transfer');
        } finally {
            BlockchainExplorerFactory.getAsync = getExplorer;
            $contract.store.getAbiItem = lookup;
            $contract.store.register = register;
        }
    }
});

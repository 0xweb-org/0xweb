import { $path as $appPath } from '@core/utils/$path';
import alot from 'alot';
import memd from 'memd';
import { File } from 'atma-io';
import { $abi } from '@dequanto/abi/$abi';
import { $abiParser } from '@dequanto/utils/$abiParser';
import { $abiUtils } from '@dequanto/utils/$abiUtils';
import { $require } from '@dequanto/utils/$require';
import { $is } from '@dequanto/utils/$is';
import { $address } from '@dequanto/utils/$address';
import { ExplorerContract } from './ExplorerContract';
import type { IBlockchainExplorer } from '@dequanto/explorer/IBlockchainExplorer';
import { BlockchainExplorerFactory } from '@dequanto/explorer/BlockchainExplorerFactory';
import { TAbiItem } from '@dequanto/types/TAbi';
import { $validate } from '@core/utils/$validate';
import { Fragment, EventFragment } from '@dequanto/abi/fragments';
import { $contract } from '@dequanto/utils/$contract';
import { TEth } from '@dequanto/models/TEth';
import { TPlatform } from '@dequanto/models/TPlatform';
import { $path } from '@dequanto/utils/$path';

export type TAbiRequest = { contract: TEth.Address; selectors: TEth.Hex[] };

export interface IStandardAbi {
    id: string;
    name: string;
    description: string;
    abi: TAbiItem[];
}

export class AbiService {

    @memd.deco.memoize()
    private static async loadStandards() {
        return File.readAsync<IStandardAbi[]>($appPath.resolve('/data/standards-abis.json'));
    }

    static async standards() {
        const standards = await this.loadStandards();
        return standards.map(({ id, name, description }) => ({ id, name, description }));
    }

    static async standard(id: string) {
        const key = id.trim().toLowerCase();
        const item = (await this.loadStandards()).find(x => x.id.toLowerCase() === key);
        if (!item) {
            throw new Error('Unknown ABI standard "' + id + '". Run 0xweb abi standards to list available IDs.');
        }
        return item;
    }


    static async get(contracts: string, chain: TPlatform = 'eth', explorer?: IBlockchainExplorer): Promise<Record<string, TAbiItem[]>> {

        // register once
        await Prebuilt.register();

        const requests = LineParser.parse(contracts);
        const results = await alot(requests).mapAsync(async ({ contract, selectors }) => {
            if (selectors.length > 0) {
                const known = selectors.map(selector => $contract.store.getAbiItem(selector));
                if (known.every(items => items?.length > 0)) {
                    return { contract, abis: known.flat() };
                }
            }
            const { abi: abis } = await ExplorerContract.abi(explorer ?? await BlockchainExplorerFactory.getAsync(chain), contract);
            $contract.store.register({ address: contract, abi: abis });
            if (selectors.length === 0) {
                return { contract, abis };
            }
            const selected = selectors.map(selector => {
                const item = abis.find(item => $abiUtils.getSignature(item).toLowerCase() === selector);
                return $require.notNull(item, `Selector ${selector} not found in ABI for ${contract}`);
            });
            return { contract, abis: selected };
        }).toArrayAsync({ threads: 3 });
        return Object.fromEntries(results.map(result => [result.contract, result.abis]));
    }

    static async load(params, optional = false): Promise<TAbiItem[]> {
        if (optional && params.abi == null) {
            return [];
        }
        $require.True(typeof params.abi === 'string', 'Provide --abi with an address, file path, signature, or JSON string');

        let input = params.abi.trim();
        $require.notEmpty(input, 'Provide a non-empty ABI source');

        let abi;
        if ($is.Address(input)) {
            let address = $address.toChecksum($require.Address(input, 'Provide a contract address'));
            $require.notEmpty(params.chain, 'Provide --chain when using a contract address as the ABI source');
            $validate.platform(params.chain);
            $validate.config.blockchainExplorer(params.chain);

            let explorer = BlockchainExplorerFactory.get(params.chain);
            let result = await explorer.getContractAbi(address);
            abi = JSON.parse(result.abi);
        } else if (/^[\[{]/.test(input)) {
            abi = JSON.parse(input);
        } else if (/^(?:(?:function|event|error)\s+)?[\w$]+\s*\(/.test(input)) {
            abi = this.parseSignature(input);
        } else {
            $require.True(input.endsWith('.json'), 'ABI files must have a .json extension');
            $require.True(await File.existsAsync(input), `ABI file not found: ${input}`);
            abi = await File.readAsync<TAbiItem[] | { abi: TAbiItem[] }>(input);
            abi = abi?.abi ?? abi;
            $require.True(Array.isArray(abi), 'ABI file must contain an ABI array or an artifact with an abi array');
        }

        let items = (Array.isArray(abi) ? abi : [abi]).map(item => {
            return typeof item === 'string' ? this.parseSignature(item) : item;
        });
        $require.True(items.every(item => item != null && typeof item === 'object' && typeof item.type === 'string'), 'Invalid ABI items');
        return items;
    }

    static hex(data: string, selector = false): string {
        $require.True(typeof data === 'string' && /^0x(?:[\da-f]{2})*$/i.test(data), 'Provide hex data containing complete bytes');
        $require.True(!selector || data.length >= 10, 'Data must include a four-byte selector');
        return data.toLowerCase();
    }

    static decodeError(data: string, items: TAbiItem[]) {
        data = this.hex(data, true);
        let errors = items.filter(item => item.type === 'error');
        for (let signature of ['error Error(string message)', 'error Panic(uint256 code)']) {
            let builtin = this.parseSignature(signature);
            if (!errors.some(item => $abiUtils.getMethodSignature(item) === $abiUtils.getMethodSignature(builtin))) {
                errors.push(builtin);
            }
        }

        let selector = data.slice(0, 10);
        let matches = errors.filter(item => $abiUtils.getMethodSignature(item).toLowerCase() === selector);
        $require.True(matches.length === 1, `Expected one error matching selector ${selector}; found ${matches.length}`);

        let item = matches[0];
        return { name: item.name, ...$abiUtils.decode(item.inputs ?? [], `0x${data.slice(10)}`) };
    }

    static decodeResult(data: string, items: TAbiItem[], method?: string) {
        data = this.hex(data);
        let item = this.select(items.filter(item => item.type === 'function'), method, '--method');
        // Decode the exact declared outputs; do not pad missing return values.
        return { name: item.name, ...$abiUtils.decode(item.outputs ?? [], data) };
    }

    static decodeLog(data: string, topicsInput: string | string[], items: TAbiItem[], event?: string) {
        data = this.hex(data);
        let topics = typeof topicsInput === 'string' ? JSON.parse(topicsInput) : topicsInput;
        $require.True(Array.isArray(topics) && topics.length <= 4 && topics.every(topic => typeof topic === 'string' && /^0x[\da-f]{64}$/i.test(topic)), 'Provide --topics as a JSON array of up to four 32-byte hex topics (including topic0 for non-anonymous events)');
        topics = topics.map(topic => topic.toLowerCase());

        let events = items.filter(item => item.type === 'event');
        let candidates = event == null
            ? events.filter(item => item.anonymous || $abiUtils.getTopicSignature(item).toLowerCase() === topics[0])
            : events;
        let item = this.select(candidates, event, '--event');
        let offset = item.anonymous ? 0 : 1;
        $require.True(item.anonymous || $abiUtils.getTopicSignature(item).toLowerCase() === topics[0], 'Event signature does not match topic0');

        let inputs = item.inputs ?? [];
        let indexed = inputs.filter(input => input.indexed);
        $require.True(topics.length === indexed.length + offset, `Expected ${indexed.length + offset} topics for ${item.name}`);

        let values = $abi.decode(inputs.filter(input => !input.indexed), data);
        let topicIndex = offset;
        let valueIndex = 0;
        let args = inputs.map(input => {
            if (!input.indexed) {
                return values[valueIndex++];
            }
            let topic = topics[topicIndex++];
            // Solidity hashes every indexed array/tuple, even when statically sized.
            let hashed = input.type === 'string' || input.type === 'bytes' || input.type.includes('[') || input.type.startsWith('tuple');
            return hashed ? topic : $abi.decode([input], topic)[0];
        });
        let params = Object.fromEntries(inputs.flatMap((input, index) => input.name ? [[input.name, args[index]]] : []));
        return { name: item.name, args, params };
    }

    private static select(items: TAbiItem[], name: string | undefined, flag: string) {
        let matches = items;
        if (name != null) {
            matches = name.includes('(')
                ? items.filter(item => $abiUtils.getMethodSignature(item) === $abiUtils.getMethodSignature(this.parseSignature(name)))
                : items.filter(item => item.name === name);
        }
        $require.True(matches.length === 1, `Expected one ABI item; found ${matches.length}. Use ${flag} with an unambiguous name or full signature`);
        return matches[0];
    }

    private static parseSignature(signature: string): TAbiItem {
        if (!/^(event|error)\s/.test(signature.trim())) {
            return $abiParser.parseMethod(signature);
        }
        let fragment = Fragment.from(signature.trim());
        let item: TAbiItem = JSON.parse(fragment.format('json'));
        if (fragment.type === 'event') {
            // Array formatting can omit the top-level indexed flag.
            item.inputs.forEach((input, index) => {
                input.indexed = (fragment as EventFragment).inputs[index].indexed === true;
            });
        }
        return item;
    }
}


namespace LineParser {
    export function parse(contracts: string): TAbiRequest[] {
        const str = $require.notEmpty(contracts?.trim(), 'Provide --contracts with semicolon-separated addresses and optional selectors');
        return alot(str.split(';')).map(x => {
            let parts = x.trim().split(':');
            let contract = parts[0].trim().toLowerCase() as TEth.Address;
            if ($is.empty(contract)) {
                return null;
            }
            $require.Address(contract);
            if (parts.length === 1) {
                return {
                    contract,
                    selectors: []
                };
            }
            $require.eq(parts.length, 2, `0xContract:0xSelector,0xSelector expected, multiple ":" found`);

            let selectors = parts[1].split(',').map(str => {
                let selector = $require.Hex(str.trim().toLowerCase());
                if (selector.length !== 10 && selector.length !== 66) {
                    throw new Error(`Invalid function or event selector: ${selector}`);
                }
                return selector;
            });
            return {
                contract, selectors
            };
        })
        .filter(x => x != null)
        .groupBy(x => x!.contract)
        .map(group => {
            return {
                contract: group.key,
                selectors: group.values.some(request => request!.selectors.length === 0)
                    ? []
                    : [...new Set(group.values.flatMap(request => request!.selectors))]
            };
        })
        .toArray();
    }
}

class Prebuilt {
    @memd.deco.memoize()
    static async register () {
        const path = await $path.resolve('/data/abis.json');
        if (await File.existsAsync(path) === false) {
            return;
        }
        const abisDict = await File.readAsync<Record<string, TEth.Abi.Item>>(path);
        $contract.store.registerABIs(abisDict)
    }
}

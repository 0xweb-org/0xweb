import { UTest } from 'atma-utest';
import { IntentPlan } from '@core/www/pages/intent/IntentPlan';
import { HttpClient } from '@core/www/clients/HttpClient';
import { $abiUtils } from '@dequanto/utils/$abiUtils';
import { config } from '@dequanto/config/Config';
import { TEth } from '@dequanto/models/TEth';

const wallet = '0x1111111111111111111111111111111111111111';
const safe = { type: 'safe', address: '0x2222222222222222222222222222222222222222' } as const;
const timelock = { type: 'timelock', address: '0x3333333333333333333333333333333333333333' } as const;
const calls = [1, 2].map(n => ({ to: wallet as TEth.Address, data: '0x' as const, value: String(n) }));
const hash = ('0x' + '11'.repeat(32)) as TEth.Hex;
const sig = '0x' + '12'.repeat(65);
const selector = $abiUtils.getMethodSignature;

UTest.create({
    async 'prepares Safe and timelock batches without broadcasting'() {
        const post = HttpClient.prototype.post;
        const previous = config.safe;
        config.safe = { contracts: { eth: { MultiSendCallOnly: wallet } } } as any;
        const requests = [];
        const provider = {
            async request({ method, params }) {
                if (method === 'eth_signTypedData_v4') {
                    const typed = JSON.parse(params[1]);
                    eq_(typed.message.operation, 1);
                    eq_(typed.message.data.slice(0, 10), selector('multiSend(bytes)'));
                    eq_(typed.domain.verifyingContract, safe.address);
                    return sig;
                }
                eq_(method, 'eth_call');
                const id = params[0].data.slice(0, 10);
                if (id === selector('getMinDelay()')) {
                    return $abiUtils.encode(['uint256'], [3600]);
                }
                if (id === selector('getTransactionHash(address,uint256,bytes,uint8,uint256,uint256,uint256,address,address,uint256)')) {
                    return hash;
                }
                return $abiUtils.encode(['uint256'], [1]);
            }
        };
        HttpClient.prototype.post = async function({ body }: any): Promise<any> {
            requests.push(body.request);
            return { nonce: 3, confirmations: [{ owner: wallet, signature: sig }] };
        };
        try {
            const schedule = await IntentPlan.prepare(provider, 'eth', 1, wallet, timelock, calls);
            eq_(schedule.state.delay, 3600);
            eq_(schedule.tx.data.slice(0, 10), selector('scheduleBatch(address[],uint256[],bytes[],bytes32,bytes32,uint256)'));
            const delayed = await IntentPlan.prepare(provider, 'eth', 1, wallet, timelock, calls, {
                ...schedule.state, status: 'scheduled', scheduleTransactionHash: hash
            });
            eq_(delayed.tx.data.slice(0, 10), selector('executeBatch(address[],uint256[],bytes[],bytes32,bytes32)'));
            const proposal = await IntentPlan.prepare(provider, 'eth', 1, wallet, safe, calls);
            await proposal.sign();
            eq_(requests.at(-1).action, 'propose');
            const execution = await IntentPlan.prepare(provider, 'eth', 1, wallet, safe, calls, proposal.state);
            eq_(execution.tx.to, safe.address);
            eq_(execution.state.action, 'safe-execute');
            const nested = await IntentPlan.prepare(provider, 'eth', 1, wallet, { ...timelock, operator: safe }, calls);
            eq_(nested.state.action, 'safe-propose');
            notEq_(nested.state.operationId, null);
        } finally {
            HttpClient.prototype.post = post;
            config.safe = previous;
        }
    }
});
